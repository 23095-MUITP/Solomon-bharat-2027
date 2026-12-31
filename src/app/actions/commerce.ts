'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { unitPriceFor, agentPrice, basePrice } from '@/lib/pricing';
import { computeCommission } from '@/lib/commission';
import { str, numOr, orderNumber, lines, rand, phoneOk, PHONE_MSG } from '@/lib/utils';
import { notifyAdmins, notifyUser, audit } from '@/lib/notify';
import { track } from '@/lib/track';
import { priceCart, markPaid } from '@/lib/orders';
import type { Prisma } from '@prisma/client';

async function needUser(next: string) { const u = await getUser(); if (!u) redirect(`/login?next=${encodeURIComponent(next)}`); return u!; }

export async function addToCart(f: FormData) {
  const productId = str(f, 'productId'), slug = str(f, 'slug');
  const u = await needUser(`/product/${slug}`);
  if (!['BUYER', 'AGENT'].includes(u.role)) redirect(`/product/${slug}?error=${encodeURIComponent('Only buyer and agent accounts can place orders.')}`);
  const p = await db.product.findUnique({ where: { id: productId } });
  if (!p || p.status !== 'LIVE') redirect('/shop');
  const sample = str(f, 'mode') === 'sample';
  const qty = sample ? 1 : Math.ceil(Math.max(p.moq, numOr(f, 'qty', p.moq)) / (p.caseSize || 1)) * (p.caseSize || 1);
  const variantLabel = str(f, 'variant') || null, note = str(f, 'note') || null;
  const existing = await db.cartItem.findFirst({ where: { userId: u.id, productId, variantLabel, sample } });
  if (existing) await db.cartItem.update({ where: { id: existing.id }, data: { qty: sample ? 1 : existing.qty + qty, note: note ?? existing.note } });
  else await db.cartItem.create({ data: { userId: u.id, productId, qty, variantLabel, note, sample } });
  await track('add_to_cart', u.id, { name: p.name, qty, sample });
  redirect('/cart');
}
export async function updateCartQty(f: FormData) {
  const u = await needUser('/cart'); const id = str(f, 'id'); const item = await db.cartItem.findFirst({ where: { id, userId: u.id }, include: { product: true } });
  if (!item) return; const q = item.sample ? Math.max(1, numOr(f, 'qty', item.qty)) : Math.ceil(Math.max(item.product.moq, numOr(f, 'qty', item.qty)) / (item.product.caseSize || 1)) * (item.product.caseSize || 1);
  await db.cartItem.update({ where: { id }, data: { qty: item.sample ? 1 : q } }); revalidatePath('/cart');
}
export async function removeCartItem(f: FormData) { const u = await needUser('/cart'); await db.cartItem.deleteMany({ where: { id: str(f, 'id'), userId: u.id } }); revalidatePath('/cart'); }
export async function toggleWishlist(f: FormData) {
  const u = await needUser(`/product/${str(f, 'slug')}`); const productId = str(f, 'productId');
  const ex = await db.wishlist.findUnique({ where: { userId_productId: { userId: u.id, productId } } });
  if (ex) await db.wishlist.delete({ where: { id: ex.id } }); else await db.wishlist.create({ data: { userId: u.id, productId } });
  revalidatePath(`/product/${str(f, 'slug')}`);
}

export async function placeOrder(f: FormData) {
  const u = await needUser('/checkout');
  const shipTo = { name: str(f, 'name'), company: str(f, 'company'), line1: str(f, 'line1'), line2: str(f, 'line2'), city: str(f, 'city'), state: str(f, 'stateRegion'), postal: str(f, 'postal'), country: str(f, 'country'), phone: str(f, 'phone'), taxId: str(f, 'taxId') };
  if (!shipTo.name || !shipTo.line1 || !shipTo.city || !shipTo.postal || !shipTo.country || !shipTo.phone) redirect(`/checkout?error=${encodeURIComponent('Please complete the delivery address (name, address, city, postcode, country, phone).')}`);
  { const { emailEnabled, isEmailVerified } = await import('@/lib/tokens'); if (emailEnabled() && !(await isEmailVerified(u.id))) redirect(`/checkout?error=${encodeURIComponent('Please confirm your email first — we sent you a link. Use “Resend” in your account if you can’t find it.')}`); }
  const priced = await priceCart(u.id, u.role === 'AGENT' && u.agent?.status === 'APPROVED' ? 'AGENT' : u.role);
  if (!priced.groups.length) redirect('/cart');
  const checkoutId = 'CH-' + rand(8);
  await track('checkout_start', u.id, { total: priced.total });
  for (const g of priced.groups) {
    const cogs = g.sellerId ? 0 : g.lines.reduce((a, l) => a + (l.product.costPrice ?? l.unit * 0.55) * l.item.qty, 0);
    await db.order.create({ data: {
      number: orderNumber(), checkoutId, buyerId: u.id, sellerId: g.sellerId, type: g.sample ? 'SAMPLE' : 'BULK', subtotal: g.subtotal, shipping: g.shipping, total: g.total, shipTo: shipTo as Prisma.InputJsonValue,
      buyerNote: str(f, 'buyerNote') || null, costOfGoods: Math.round(cogs * 100) / 100,
      items: { create: g.lines.map(l => ({ productId: l.product.id, name: l.product.name, qty: l.item.qty, unitPrice: l.unit, lineTotal: l.total, variantLabel: l.item.variantLabel, note: l.item.note })) },
      timeline: { create: { status: 'PLACED', note: 'Order placed, awaiting payment', actor: u.name } } } });
  }
  if (u.buyer && !u.buyer.address) await db.buyerProfile.update({ where: { userId: u.id }, data: { address: shipTo as Prisma.InputJsonValue } });
  redirect(`/checkout/pay/${checkoutId}`);
}

export async function payTestMode(f: FormData) {
  const u = await needUser('/account'); const id = str(f, 'checkoutId');
  const owns = await db.order.count({ where: { checkoutId: id, buyerId: u.id } }); if (!owns) redirect('/account');
  if (process.env.RAZORPAY_KEY_ID || (process.env.NODE_ENV === 'production' && process.env.ALLOW_TEST_PAYMENTS !== '1')) redirect('/account');   // test payments are never allowed on a live site
  await markPaid(id, 'TEST_MODE', 'test-' + rand(8));
  redirect(`/account/orders?paid=${id}`);
}

export async function submitRfq(f: FormData) {
  const u = await needUser('/rfq/new');
  if (u.role !== 'BUYER' && u.role !== 'AGENT') redirect('/');
  const title = str(f, 'title'), description = str(f, 'description');
  if (!title || !description || !str(f, 'destination')) redirect(`/rfq/new?error=${encodeURIComponent('Please tell us what you need, the quantity and where to ship.')}`);
  const r = await db.rfq.create({ data: { number: 'RFQ-' + rand(6), buyerId: u.id, title, description, categoryName: str(f, 'category') || null, quantity: Math.max(1, numOr(f, 'quantity', 1)), targetPrice: numOr(f, 'targetPrice', 0) || null,
    destination: str(f, 'destination'), neededBy: str(f, 'neededBy') ? new Date(str(f, 'neededBy')) : null, referenceUrls: lines(str(f, 'refs')), customization: str(f, 'customization') === 'on' } });
  await track('rfq_submitted', u.id, { number: r.number });
  await notifyAdmins('New RFQ ' + r.number, `${u.name}: ${title} (qty ${r.quantity}) → ${r.destination}`);
  await notifyUser(u, `We received your request ${r.number}`, 'Our sourcing team is matching you with makers. Expect quotes within 2–3 working days.');
  redirect(`/account/rfqs?submitted=${r.number}`);
}
export async function acceptQuote(f: FormData) {
  const u = await needUser('/account/rfqs'); const id = str(f, 'quoteId');
  const q = await db.rfqQuote.findUnique({ where: { id }, include: { rfq: true } }); if (!q || q.rfq.buyerId !== u.id) return;
  await db.rfqQuote.update({ where: { id }, data: { accepted: true } }); await db.rfq.update({ where: { id: q.rfqId }, data: { status: 'WON' } });
  await notifyAdmins('RFQ quote accepted', `${u.name} accepted the quote on ${q.rfq.number}. Create the order and send a payment link.`);
  await audit(u.id, 'rfq.accept', 'Rfq', q.rfqId); revalidatePath('/account/rfqs');
}
export async function addReview(f: FormData) {
  const u = await needUser('/account/orders'); const productId = str(f, 'productId'); const slug = str(f, 'slug');
  const bought = await db.orderItem.findFirst({ where: { productId, order: { buyerId: u.id, status: 'DELIVERED' } } });
  if (!bought) redirect(`/product/${slug}?error=${encodeURIComponent('You can review a product after it has been delivered.')}`);
  await db.review.create({ data: { productId, userId: u.id, orderItemId: bought!.id, rating: Math.min(5, Math.max(1, numOr(f, 'rating', 5))), body: str(f, 'body') } });
  revalidatePath(`/product/${slug}`);
}
export async function contactUs(f: FormData) {
  if (!phoneOk(str(f, 'phone'))) redirect(`/contact?error=${encodeURIComponent(PHONE_MSG)}`);
  const msg = `${str(f, 'message')}\n\nMobile: ${str(f, 'phone')}`;
  await db.contactMessage.create({ data: { name: str(f, 'name'), email: str(f, 'email'), message: msg } });
  await notifyAdmins('Contact form', `${str(f, 'name')} <${str(f, 'email')}> ${str(f, 'phone')}: ${str(f, 'message')}`);
  redirect('/contact?sent=1');
}
