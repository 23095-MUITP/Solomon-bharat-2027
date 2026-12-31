import Link from 'next/link';
import { cn } from '@/lib/utils';
import { cloneElement, isValidElement, useId } from 'react';
import type { ReactElement, ReactNode } from 'react';

export function PageHeader({ title, sub, eyebrow, actions }: { title: string; sub?: string; eyebrow?: string; actions?: ReactNode }) {
  return (<div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>{eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}<h1 className="text-3xl md:text-4xl">{title}</h1>{sub && <p className="mt-1.5 max-w-2xl text-sm text-muted">{sub}</p>}</div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}</div>);
}
export function Card({ children, className = '', title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (<section className={cn('card-pad', className)}>{(title || action) && <div className="mb-4 flex items-center justify-between gap-2">{title && <h2 className="text-lg">{title}</h2>}{action}</div>}{children}</section>);
}
export function Stat({ label, value, sub, tone = 'clay', spark }: { label: string; value: string; sub?: string; tone?: 'clay' | 'sage' | 'indigo' | 'turmeric'; spark?: number[] }) {
  const col = { clay: '#B5543A', sage: '#6B7A4F', indigo: '#2F3E5C', turmeric: '#D79B2B' }[tone];
  return (<div className="card stitch p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
    <p className="mt-1 font-display text-[28px] leading-tight">{value}</p>
    <div className="mt-1 flex items-end justify-between gap-2">{sub && <p className="text-xs text-muted">{sub}</p>}{spark && spark.length > 1 && <Spark data={spark} color={col} />}</div></div>);
}
export function Spark({ data, color = '#B5543A', w = 88, h = 26 }: { data: number[]; color?: string; w?: number; h?: number }) {
  const max = Math.max(...data, 1), min = Math.min(...data, 0); const r = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / r) * (h - 3) - 1.5}`).join(' ');
  return <svg width={w} height={h} className="shrink-0"><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export function Bars({ rows, color = '#B5543A', fmt = (n: number) => String(n) }: { rows: { label: string; value: number; sub?: string }[]; color?: string; fmt?: (n: number) => string }) {
  const max = Math.max(...rows.map(r => r.value), 1);
  if (!rows.length) return <Empty text="No data yet" />;
  return (<ul className="space-y-2.5">{rows.map(r => (<li key={r.label}><div className="mb-1 flex justify-between text-xs"><span className="truncate pr-2 font-medium">{r.label}{r.sub && <span className="ml-1.5 text-muted">{r.sub}</span>}</span><span className="tabular-nums text-muted">{fmt(r.value)}</span></div>
    <div className="h-2 rounded-full bg-sand/70"><div className="h-2 rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: color }} /></div></li>))}</ul>);
}
export function Columns({ data, labels, color = '#2F3E5C', height = 120 }: { data: number[]; labels: string[]; color?: string; height?: number }) {
  const max = Math.max(...data, 1);
  return (<div><div className="flex items-end gap-1" style={{ height }}>{data.map((v, i) => <div key={i} title={`${labels[i]}: ${v}`} className="flex-1 rounded-t-md" style={{ height: Math.max(3, (v / max) * height), background: color, opacity: .35 + .65 * (v / max) }} />)}</div>
    <div className="mt-1 flex gap-1 text-[9px] text-muted">{labels.map((l, i) => <span key={i} className="flex-1 truncate text-center">{i % Math.ceil(labels.length / 8) === 0 ? l : ''}</span>)}</div></div>);
}
export function Empty({ text, cta }: { text: string; cta?: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-sand bg-paper/60 px-4 py-8 text-center text-sm text-muted">{text}{cta && <div className="mt-3">{cta}</div>}</div>;
}
const tone: Record<string, string> = {
  LIVE: 'badge-sage', APPROVED: 'badge-sage', DELIVERED: 'badge-sage', PAID: 'badge-sage', WON: 'badge-sage', ACTIVE: 'badge-sage', SENT: 'badge-sage',
  PENDING_REVIEW: 'badge-turmeric', APPLIED: 'badge-turmeric', PLACED: 'badge-turmeric', NEW: 'badge-turmeric', MORE_INFO: 'badge-turmeric', PENDING: 'badge-turmeric', UNPAID: 'badge-turmeric', LOGGED: 'badge-muted',
  SHIPPED: 'badge-indigo', QC_PASSED: 'badge-indigo', AT_HUB: 'badge-indigo', WITH_SELLER: 'badge-indigo', CONFIRMED: 'badge-indigo', SOURCING: 'badge-indigo', QUOTED: 'badge-indigo',
  REJECTED: 'badge-clay', CANCELLED: 'badge-clay', SUSPENDED: 'badge-clay', FAILED: 'badge-clay', LOST: 'badge-clay', DRAFT: 'badge-muted', ARCHIVED: 'badge-muted', CLOSED: 'badge-muted',
};
export function Status({ s }: { s: string }) { return <span className={tone[s] ?? 'badge-muted'}>{s.replace(/_/g, ' ')}</span>; }
export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  const id = useId();
  // Link the label to its control (screen readers, autofill, click-to-focus).
  const direct = isValidElement(children) && typeof (children as any).type === 'string' && ['input', 'select', 'textarea'].includes((children as any).type);
  const control = direct ? cloneElement(children as ReactElement<any>, { id: (children as any).props.id ?? id }) : children;
  const forId = direct ? (children as any).props.id ?? id : undefined;
  return <div className={className} role={direct ? undefined : 'group'} aria-labelledby={direct ? undefined : id + '-l'}><label id={id + '-l'} htmlFor={forId} className="label">{label}</label>{control}{hint && <p className="hint">{hint}</p>}</div>;
}
export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error' | 'ok'; children: ReactNode }) {
  const c = { info: 'border-indigo/30 bg-indigo/8 text-indigo', error: 'border-clay/40 bg-clay/10 text-clay-dark', ok: 'border-sage/40 bg-sage/12 text-[#46532f]' }[kind];
  return <div className={cn('mb-4 rounded-xl border px-4 py-3 text-sm', c)}>{children}</div>;
}
export function Tabs({ tabs, current, base }: { tabs: { key: string; label: string }[]; current: string; base: string }) {
  return (<div className="mb-5 flex flex-wrap gap-1.5 rounded-full border border-sand bg-paper p-1 w-fit">{tabs.map(t => <Link key={t.key} href={`${base}?tab=${t.key}`} className={cn('rounded-full px-4 py-1.5 text-sm font-medium transition', current === t.key ? 'bg-ink text-paper' : 'text-muted hover:text-ink')}>{t.label}</Link>)}</div>);
}
export function Motif() { return <div className="motif w-full" aria-hidden />; }
