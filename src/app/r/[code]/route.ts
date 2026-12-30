import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
// Brand referral link: /r/<code>. Buyers who sign up after clicking it are tied to the brand → 0% commission on that brand, forever.
export async function GET(req: Request, { params }: { params: { code: string } }) {
  const s = await db.sellerProfile.findUnique({ where: { referralCode: params.code } });
  const res = NextResponse.redirect(new URL(s ? `/brand/${s.slug}?ref=${s.slug}` : '/', req.url));
  if (s) res.cookies.set('sb_ref', params.code, { path: '/', maxAge: 60 * 60 * 24 * 90, sameSite: 'lax' });
  return res;
}
