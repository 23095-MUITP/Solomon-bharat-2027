import { cookies, headers } from 'next/headers';
import { db } from './db';
// Server-side event (signup, order, rfq...). Joined to the visitor's browser session via the sb_sid cookie.
export async function track(name: string, userId: string | null, props?: Record<string, unknown>) {
  try {
    const c = cookies(); const sid = c.get('sb_sid')?.value ?? `srv-${Date.now()}`;
    const utm = c.get('sb_utm')?.value ? JSON.parse(decodeURIComponent(c.get('sb_utm')!.value)) : {};
    const h = headers();
    await db.event.create({ data: { sessionId: sid, userId, name, props: props as any, source: utm.s, medium: utm.m, campaign: utm.c, referrer: utm.r, country: h.get('x-vercel-ip-country') ?? h.get('cf-ipcountry') ?? null } });
  } catch { /* analytics must never break a user action */ }
}
