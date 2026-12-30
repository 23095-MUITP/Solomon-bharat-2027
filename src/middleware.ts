import { NextResponse, type NextRequest } from 'next/server';
// Light gate: portals need a session cookie (role checks happen server-side in each layout).
export function middleware(req: NextRequest) {
  if (!req.cookies.get('sb_token')) { const u = new URL('/login', req.url); u.searchParams.set('next', req.nextUrl.pathname); return NextResponse.redirect(u); }
  return NextResponse.next();
}
export const config = { matcher: ['/admin/:path*', '/seller/:path*', '/agent/:path*', '/account/:path*', '/cart', '/checkout/:path*'] };
