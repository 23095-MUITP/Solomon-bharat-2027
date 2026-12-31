import { NextResponse } from 'next/server';
import { readToken, markEmailVerified } from '@/lib/tokens';
export const dynamic = 'force-dynamic';
export async function GET(req: Request, { params }: { params: { token: string } }) {
  const p = await readToken(params.token);
  if (p?.typ === 'verify' && p.uid) { await markEmailVerified(String(p.uid)); return NextResponse.redirect(new URL('/account?verified=1', req.url)); }
  return NextResponse.redirect(new URL('/login?error=' + encodeURIComponent('That verification link has expired. Sign in and request a new one.'), req.url));
}
