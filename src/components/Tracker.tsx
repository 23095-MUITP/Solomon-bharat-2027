'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const getCookie = (n: string) => document.cookie.split('; ').find(r => r.startsWith(n + '='))?.split('=')[1];
const setCookie = (n: string, v: string, days: number) => { document.cookie = `${n}=${v}; path=/; max-age=${days * 86400}; samesite=lax`; };

export function trackEvent(name: string, props?: Record<string, unknown>) {
  if (getCookie('sb_consent') !== 'yes') return;
  const sid = getCookie('sb_sid'); if (!sid) return;
  let utm: any = {}; try { utm = JSON.parse(decodeURIComponent(getCookie('sb_utm') ?? '{}')); } catch {}
  fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ sid, name, path: location.pathname, props, utm, referrer: document.referrer }) }).catch(() => {});
}

export function Tracker() {
  const path = usePathname();
  const [consent, setConsent] = useState<string | null | undefined>(undefined);
  useEffect(() => { setConsent(getCookie('sb_consent') ?? null); }, []);
  useEffect(() => {
    if (consent !== 'yes') return;
    if (!getCookie('sb_sid')) setCookie('sb_sid', crypto.randomUUID(), 30);
    const q = new URLSearchParams(location.search);
    if (q.get('utm_source') || q.get('ref')) setCookie('sb_utm', encodeURIComponent(JSON.stringify({ s: q.get('utm_source') || q.get('ref'), m: q.get('utm_medium'), c: q.get('utm_campaign'), r: document.referrer ? new URL(document.referrer).hostname : '' })), 30);
    trackEvent('page_view');
  }, [path, consent]);
  if (consent !== null) return null;
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-sand bg-paper p-4 shadow-lift md:left-6 md:right-auto">
      <p className="text-sm text-ink/80">We use a small cookie to understand how people use the site (pages visited, where you came from). No ads, nothing sold.</p>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary btn-sm" onClick={() => { setCookie('sb_consent', 'yes', 365); setConsent('yes'); }}>Accept</button>
        <button className="btn-outline btn-sm" onClick={() => { setCookie('sb_consent', 'no', 365); setConsent('no'); }}>Decline</button>
      </div>
    </div>
  );
}
