import { notFound } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { requestCancel } from '@/app/actions/account';
import { Card, Notice, PageHeader, Status } from '@/components/ui';
import { OrderTimeline } from '@/components/OrderTimeline';
import { usd, dateTimeFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function OrderDetail({ params, searchParams }: { params: { id: string }; searchParams: { cancelreq?: string } }) {
  const u = (await getUser())!; const o = await db.order.findFirst({ where: { id: params.id, buyerId: u.id }, include: { items: true, seller: true, timeline: { orderBy: { createdAt: 'asc' } } } }); if (!o) notFound();
  const a: any = o.shipTo;
  return (<><PageHeader eyebrow={o.type === 'SAMPLE' ? 'Sample order' : 'Order'} title={o.number} sub={`From ${o.seller?.brandName ?? 'Solomon Bharat (curated)'}`} actions={<Status s={o.status} />} />
    {searchParams.cancelreq && <div className="mb-4"><Notice kind="ok">Thanks — we’ve received your request and will reply by email within one working day.</Notice></div>}
    <Card className="mb-6"><OrderTimeline status={o.status} /></Card>
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]"><Card title="Items"><table className="table-x"><tbody>{o.items.map(i => <tr key={i.id}><td>{i.name}{i.variantLabel && <span className="text-muted"> · {i.variantLabel}</span>}{i.note && <p className="text-xs italic text-muted">“{i.note}”</p>}</td><td>{i.qty} × {usd(i.unitPrice)}</td><td className="text-right">{usd(i.lineTotal)}</td></tr>)}<tr><td colSpan={2} className="text-right text-muted">Shipping (DDP)</td><td className="text-right">{usd(o.shipping)}</td></tr><tr><td colSpan={2} className="text-right font-semibold">Total</td><td className="text-right font-display text-lg">{usd(o.total)}</td></tr></tbody></table></Card>
      <div className="space-y-6"><Card title="Delivery"><p className="text-sm leading-relaxed">{a.name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city} {a.postal}<br />{a.country}</p>{o.tracking && <p className="mt-3 text-sm"><b>{o.carrier}</b> tracking: <span className="font-mono">{o.tracking}</span></p>}</Card>
        <Card title="History"><ul className="space-y-2 text-sm">{o.timeline.map(t => <li key={t.id} className="flex justify-between gap-3"><span><b>{t.status.replace(/_/g, ' ')}</b>{t.note && <span className="text-muted"> — {t.note}</span>}</span><span className="text-xs text-muted">{dateTimeFmt(t.createdAt)}</span></li>)}</ul></Card></div></div>{!['SHIPPED', 'DELIVERED', 'CANCELLED'].includes(o.status) && o.paymentStatus === 'PAID' && <Card title="Need to cancel or change something?" className="mt-6"><form action={requestCancel} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={o.id} /><input name="reason" className="input flex-1" placeholder="Tell us what you need (cancel, change quantity, refund…)" /><button className="btn-outline">Send request</button></form><p className="mt-2 text-xs text-muted">Orders already shipped can’t be cancelled — see our returns policy.</p></Card>}</>);
}
