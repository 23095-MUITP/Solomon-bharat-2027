import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!b.sid || !b.name) return NextResponse.json({ ok: false });
    const u = await getUser();
    const ua = req.headers.get('user-agent') ?? '';
    const device = /mobile|android|iphone/i.test(ua) ? 'mobile' : /ipad|tablet/i.test(ua) ? 'tablet' : 'desktop';
    let ref = ''; try { ref = b.referrer ? new URL(b.referrer).hostname.replace(/^www\./, '') : ''; } catch {}
    await db.event.create({ data: { sessionId: String(b.sid).slice(0, 60), userId: u?.id, name: String(b.name).slice(0, 40), path: String(b.path ?? '').slice(0, 200), props: b.props ?? undefined,
      source: b.utm?.s || null, medium: b.utm?.m || null, campaign: b.utm?.c || null, referrer: ref || null, device,
      country: req.headers.get('x-vercel-ip-country') ?? req.headers.get('cf-ipcountry') ?? null } });
    if (u) db.user.update({ where: { id: u.id }, data: { lastSeenAt: new Date() } }).catch(() => {});
  } catch {}
  return NextResponse.json({ ok: true });
}
