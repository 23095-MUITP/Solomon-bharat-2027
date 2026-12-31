'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { hash, verify, signIn, signOut, homeFor } from '@/lib/auth';
import { str, slugify, rand, lines, phoneOk, urlOk, PHONE_MSG } from '@/lib/utils';
import { notifyAdmins, notifyUser, audit } from '@/lib/notify';
import { track } from '@/lib/track';

const back = (path: string, error: string): never => redirect(`${path}?error=${encodeURIComponent(error)}`);
const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export async function login(f: FormData) {
  const email = str(f, 'email').toLowerCase(), password = str(f, 'password'), next = str(f, 'next');
  const u = await db.user.findUnique({ where: { email } });
  if (!u || !(await verify(password, u.passwordHash))) return back('/login', 'Wrong email or password.');
  if (u.status === 'SUSPENDED') return back('/login', 'This account is suspended. Please contact us.');
  await signIn(u.id, u.role);
  await track('login', u.id);
  redirect(next && next.startsWith('/') ? next : homeFor(u.role));
}
export async function logout() { signOut(); redirect('/'); }

function utmData() { try { const c = cookies().get('sb_utm')?.value; return c ? JSON.parse(decodeURIComponent(c)) : null; } catch { return null; } }

export async function registerBuyer(f: FormData) {
  const email = str(f, 'email').toLowerCase(), password = str(f, 'password'), name = str(f, 'name');
  if (!emailOk(email)) return back('/register', 'Please enter a valid email.');
  if (password.length < 8) return back('/register', 'Password must be at least 8 characters.');
  if (!name || !str(f, 'country')) return back('/register', 'Name and country are required.');
  if (!phoneOk(str(f, 'phone'))) return back('/register', PHONE_MSG);
  if (await db.user.findUnique({ where: { email } })) return back('/register', 'An account with this email already exists. Try signing in.');
  const isNew = str(f, 'businessStage') === 'new';
  if (!isNew && !str(f, 'vId')) return back('/register', 'Your business registration / tax number is required so we can verify you.');
  if (!isNew && !urlOk(str(f, 'vDoc'))) return back('/register', 'Please add a link (https://…) to a verification document, such as a business licence or tax certificate.');
  const refCode = cookies().get('sb_ref')?.value;
  const refSeller = refCode ? await db.sellerProfile.findUnique({ where: { referralCode: refCode } }) : null;
  const utm = utmData();
  const u = await db.user.create({ data: {
    email, passwordHash: await hash(password), name, phone: str(f, 'phone'), country: str(f, 'country'), role: 'BUYER',
    signupSource: refSeller ? `brand:${refSeller.slug}` : (utm?.s ?? null), utm: utm ?? undefined, referredBySellerId: refSeller?.id,
    buyer: { create: { companyName: str(f, 'company') || (isNew ? str(f, 'plannedName') : '') || name, website: str(f, 'website') || null, isNewBusiness: isNew, plannedBusinessName: isNew ? str(f, 'plannedName') || null : null,
      businessType: str(f, 'businessType') || null, verificationCountry: isNew ? null : str(f, 'vCountry') || str(f, 'country'), verificationLabel: str(f, 'vLabel') || null, verificationId: isNew ? null : str(f, 'vId') || null, verificationDocUrl: str(f, 'vDoc') || null } },
  } });
  await signIn(u.id, 'BUYER');
  await track('signup', u.id, { role: 'BUYER', country: u.country, referral: !!refSeller });
  await notifyUser(u, 'Welcome to Solomon Bharat', `Hi ${name}, your wholesale account is ready. Browse handmade products from every state of India, delivered duty-paid.`);
  const { sendVerification } = await import('./account'); await sendVerification(u).catch(() => {});
  await notifyAdmins('New buyer signup', `${name} (${email}) from ${u.country}${isNew ? ' — new business' : ''}${refSeller ? ` — referred by ${refSeller.brandName}` : ''}`);
  redirect('/shop?welcome=1');
}

export async function applySeller(f: FormData) {
  const email = str(f, 'email').toLowerCase(), password = str(f, 'password'), brandName = str(f, 'brandName');
  if (!emailOk(email) || password.length < 8) return back('/apply/seller', 'Enter a valid email and a password of 8+ characters.');
  if (!brandName || !str(f, 'makes') || !str(f, 'standsOutFor')) return back('/apply/seller', 'Brand name, what you make, and what makes you stand out are required.');
  if (!phoneOk(str(f, 'phone'))) return back('/apply/seller', PHONE_MSG);
  if (!str(f, 'gst')) return back('/apply/seller', 'Your GSTIN or Udyam number is required.');
  if (!urlOk(str(f, 'vDoc'))) return back('/apply/seller', 'Please add a link (https://…) to a verification document, such as your GST certificate or Udyam registration.');
  if (await db.user.findUnique({ where: { email } })) return back('/apply/seller', 'An account with this email already exists.');
  let slug = slugify(brandName); if (await db.sellerProfile.findUnique({ where: { slug } })) slug += '-' + rand(3).toLowerCase();
  const state = await db.state.findUnique({ where: { slug: str(f, 'state') } });
  const u = await db.user.create({ data: { email, passwordHash: await hash(password), name: str(f, 'name') || brandName, phone: str(f, 'phone'), country: 'India', role: 'SELLER', status: 'PENDING', signupSource: 'seller-application',
    seller: { create: { brandName, slug, website: str(f, 'website') || null, instagram: str(f, 'instagram') || null, iec: str(f, 'iec') || null, gst: str(f, 'gst'), verificationDocUrl: str(f, 'vDoc'), pan: str(f, 'pan') || null, stateId: state?.id, city: str(f, 'city') || null,
      makes: str(f, 'makes'), standsOutFor: str(f, 'standsOutFor'), exportsTo: str(f, 'exportsTo') || null, isExporting: str(f, 'isExporting') === 'yes', monthlyVolume: str(f, 'monthlyVolume') || null, story: str(f, 'story') || null,
      samplePhotos: lines(str(f, 'photos')), referralCode: slug.slice(0, 14) + '-' + rand(4).toLowerCase() } } } });
  await signIn(u.id, 'SELLER');
  await track('seller_applied', u.id, { brand: brandName });
  await notifyAdmins('New brand application', `${brandName} (${email}) applied to sell. Review in Admin → Applications.`);
  await notifyUser(u, 'We received your application', `Thanks ${u.name}! We review every brand personally and will reply within 3 working days.`);
  redirect('/seller');
}

export async function applyAgent(f: FormData) {
  const email = str(f, 'email').toLowerCase(), password = str(f, 'password');
  if (!emailOk(email) || password.length < 8) return back('/apply/agent', 'Enter a valid email and a password of 8+ characters.');
  if (!str(f, 'company') || !str(f, 'basedIn') || !str(f, 'whyInterested') || !str(f, 'connections')) return back('/apply/agent', 'Please answer all the required questions.');
  if (!phoneOk(str(f, 'phone'))) return back('/apply/agent', PHONE_MSG);
  if (await db.user.findUnique({ where: { email } })) return back('/apply/agent', 'An account with this email already exists.');
  const u = await db.user.create({ data: { email, passwordHash: await hash(password), name: str(f, 'name'), phone: str(f, 'phone'), country: str(f, 'basedIn'), role: 'AGENT', status: 'PENDING', signupSource: 'agent-application',
    agent: { create: { companyName: str(f, 'company'), basedIn: str(f, 'basedIn'), website: str(f, 'website') || null, whyInterested: str(f, 'whyInterested'), connections: str(f, 'connections'), clientTypes: str(f, 'clientTypes') || null } } } });
  await signIn(u.id, 'AGENT');
  await track('agent_applied', u.id);
  await notifyAdmins('New agent application', `${u.name} (${email}) from ${u.country} applied to become an agent.`);
  redirect('/agent');
}

export async function updateProfile(f: FormData) {
  const { getUser } = await import('@/lib/auth'); const u = await getUser(); if (!u) redirect('/login');
  if (!phoneOk(str(f, 'phone'))) redirect(`/account?error=${encodeURIComponent(PHONE_MSG)}`);
  await db.user.update({ where: { id: u.id }, data: { name: str(f, 'name') || u.name, phone: str(f, 'phone') } });
  if (u.buyer) await db.buyerProfile.update({ where: { userId: u.id }, data: { companyName: str(f, 'company') || u.buyer.companyName, website: str(f, 'website') || null,
    address: { line1: str(f, 'line1'), line2: str(f, 'line2'), city: str(f, 'city'), state: str(f, 'stateRegion'), postal: str(f, 'postal'), country: str(f, 'addrCountry') || u.country, phone: str(f, 'phone') } } });
  await audit(u.id, 'profile.update');
  redirect('/account?saved=1');
}
