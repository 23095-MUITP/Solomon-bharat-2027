import { db } from './db';
// Email via Resend if RESEND_API_KEY is set, WhatsApp via Meta Cloud API if configured.
// Without keys, messages are saved to the Outbox (visible in Admin > Outbox) so nothing is lost.
export async function sendEmail(to: string, subject: string, body: string) {
  let status = 'LOGGED';
  if (process.env.RESEND_API_KEY) {
    try {
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Solomon Bharat <onboarding@resend.dev>', to, subject, html: body.replace(/\n/g, '<br/>') }) });
      status = r.ok ? 'SENT' : 'FAILED';
    } catch { status = 'FAILED'; }
  }
  await db.outbox.create({ data: { channel: 'EMAIL', toAddress: to, subject, body, status } }).catch(() => {});
}
export async function sendWhatsApp(to: string | null | undefined, body: string) {
  if (!to) return;
  let status = 'LOGGED';
  if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID) {
    try {
      const r = await fetch(`https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_ID}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', to: to.replace(/[^\d]/g, ''), type: 'text', text: { body } }) });
      status = r.ok ? 'SENT' : 'FAILED';
    } catch { status = 'FAILED'; }
  }
  await db.outbox.create({ data: { channel: 'WHATSAPP', toAddress: to, body, status } }).catch(() => {});
}
export async function notifyUser(user: { email: string; phone?: string | null }, subject: string, body: string) {
  await Promise.all([sendEmail(user.email, subject, body), sendWhatsApp(user.phone, `${subject}\n${body}`)]);
}
export async function notifyAdmins(subject: string, body: string) {
  const admins = await db.user.findMany({ where: { role: 'ADMIN' } });
  await Promise.all(admins.map(a => notifyUser(a, subject, body)));
}
export async function audit(actorId: string | null, action: string, entity?: string, entityId?: string, detail?: unknown) {
  await db.auditLog.create({ data: { actorId, action, entity, entityId, detail: detail as any } }).catch(() => {});
}
