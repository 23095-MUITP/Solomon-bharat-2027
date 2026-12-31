import { SignJWT, jwtVerify } from 'jose';
import { headers } from 'next/headers';
import { db } from './db';
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret');
export const signToken = (payload: Record<string, unknown>, ttl: string) => new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setExpirationTime(ttl).sign(secret());
export async function readToken(t: string): Promise<Record<string, any> | null> { try { return (await jwtVerify(t, secret())).payload as any; } catch { return null; } }
// Public base URL: APP_URL if set, otherwise the address the visitor is using.
export function origin() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  try { const h = headers(); const host = h.get('x-forwarded-host') || h.get('host'); const proto = h.get('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https'); return `${proto}://${host}`; } catch { return ''; }
}
// Email verification flag is stored as a Setting row (no database change needed).
export async function isEmailVerified(userId: string) { return !!(await db.setting.findUnique({ where: { key: `ev:${userId}` } })); }
export async function markEmailVerified(userId: string) { await db.setting.upsert({ where: { key: `ev:${userId}` }, update: { value: true }, create: { key: `ev:${userId}`, value: true } }); }
export const emailEnabled = () => !!process.env.RESEND_API_KEY;
