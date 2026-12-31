'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getUser, hash } from '@/lib/auth';
import { str } from '@/lib/utils';
import { sendEmail, notifyAdmins, audit } from '@/lib/notify';
import { signToken, readToken, origin } from '@/lib/tokens';

export async function sendVerification(user: { id: string; email: string; name: string }) {
  const t = await signToken({ typ: 'verify', uid: user.id, em: user.email }, '7d');
  await sendEmail(user.email, 'Confirm your email — Solomon Bharat', `Hi ${user.name},\n\nPlease confirm your email address:\n${origin()}/verify/${t}\n\nThe link works for 7 days.`);
}
export async function resendVerification() {
  const u = await getUser(); if (!u) redirect('/login');
  await sendVerification(u); redirect('/account?verifysent=1');
}
export async function requestReset(f: FormData) {
  const email = str(f, 'email').toLowerCase(); const u = email ? await db.user.findUnique({ where: { email } }) : null;
  if (u) { const t = await signToken({ typ: 'reset', uid: u.id, fp: u.passwordHash.slice(-12) }, '1h'); await sendEmail(u.email, 'Reset your password — Solomon Bharat', `Hi ${u.name},\n\nUse this link to choose a new password (valid for 1 hour):\n${origin()}/reset/${t}\n\nIf you didn't ask for this, ignore this email.`); }
  redirect('/forgot?sent=1'); // same answer whether or not the account exists
}
export async function doReset(f: FormData) {
  const token = str(f, 'token'), pw = str(f, 'password');
  const back = (m: string): never => redirect(`/reset/${token}?error=${encodeURIComponent(m)}`);
  if (pw.length < 8) back('Use at least 8 characters.'); if (pw !== str(f, 'confirm')) back('The two passwords do not match.');
  const p = await readToken(token); if (!p || p.typ !== 'reset') back('This link has expired. Please request a new one.');
  const u = await db.user.findUnique({ where: { id: String(p!.uid) } }); if (!u || u.passwordHash.slice(-12) !== p!.fp) back('This link has already been used. Please request a new one.');
  await db.user.update({ where: { id: u!.id }, data: { passwordHash: await hash(pw) } }); await audit(u!.id, 'password.reset');
  redirect('/login?reset=1');
}
export async function requestCancel(f: FormData) {
  const u = await getUser(); if (!u) redirect('/login'); const id = str(f, 'id');
  const o = await db.order.findFirst({ where: { id, buyerId: u.id } }); if (!o || ['SHIPPED', 'DELIVERED', 'CANCELLED'].includes(o.status)) redirect('/account/orders');
  await db.order.update({ where: { id }, data: { timeline: { create: { status: o.status, note: `Buyer asked to cancel / refund: ${str(f, 'reason') || 'no reason given'}`, actor: u.name } } } });
  await notifyAdmins(`Cancellation request — ${o.number}`, `${u.name} (${u.email}) asked to cancel ${o.number}. Reason: ${str(f, 'reason') || '—'}`);
  redirect(`/account/orders/${id}?cancelreq=1`);
}
export async function replyApplication(f: FormData) {
  const u = await getUser(); if (!u) redirect('/login'); const msg = str(f, 'reply'); if (!msg) return;
  const stamp = `\n— Reply from applicant: ${msg}`;
  if (u.role === 'SELLER' && u.seller) await db.sellerProfile.update({ where: { id: u.seller.id }, data: { status: 'APPLIED', adminNotes: (u.seller.adminNotes ?? '') + stamp } });
  else if (u.role === 'AGENT' && u.agent) await db.agentProfile.update({ where: { id: u.agent.id }, data: { status: 'APPLIED', adminNotes: (u.agent.adminNotes ?? '') + stamp } });
  else return;
  await notifyAdmins('Applicant replied', `${u.name} (${u.email}): ${msg}`); revalidatePath('/seller'); revalidatePath('/agent');
}
