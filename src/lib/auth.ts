import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { db } from './db';
import type { Role } from '@prisma/client';

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret');
export const COOKIE = 'sb_token';
export const hash = (p: string) => bcrypt.hash(p, 10);
export const verify = (p: string, h: string) => bcrypt.compare(p, h);

export async function signIn(userId: string, role: Role) {
  const token = await new SignJWT({ uid: userId, role }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(secret());
  cookies().set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
}
export function signOut() { cookies().delete(COOKIE); }

export async function getUser() {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    const user = await db.user.findUnique({ where: { id: String(payload.uid) }, include: { buyer: true, seller: true, agent: true } });
    if (!user || user.status === 'SUSPENDED') return null;
    return user;
  } catch { return null; }
}
export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

export async function requireRole(...roles: Role[]) {
  const u = await getUser();
  if (!u) redirect(`/login?next=${encodeURIComponent('/' + (roles[0] ?? 'BUYER').toLowerCase())}`);
  if (!roles.includes(u.role)) redirect('/');
  return u;
}
export const homeFor = (r: Role) => r === 'ADMIN' ? '/admin' : r === 'SELLER' ? '/seller' : r === 'AGENT' ? '/agent' : '/account';
