import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { updateOrder } from '@/app/actions/admin';
import { Card, PageHeader, Status } from '@/components/ui';
import { OrderTimeline } from '@/components/OrderTimeline';
import { usd, dateTimeFmt, ORDER_FLOW, ORDER_LABEL } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function AdminOrder({ params }: { params: { id: string } }) {
  const o = await db.order.findUnique({ where: { id: params.id }, include: { items: true, buyer: { include: { buyer: true } }, seller: { include: { user: true } }, timeline: { orderBy: { createdAt: 'asc' } }, payout: true } }); if (!o) notFound();
  const a: any = o.shipTo; const next = ORDER_FLOW[ORDER_FLOW.indexOf(o.status as any) + 1];
  return (<><PageHeader eyebrow={o.type === 'SAMPLE' ? 'Sample order' : 'Order'} title={o.number} sub={`${o.buyer.name} · ${o.buyer.buyer?.companyName ?? ''} · ${o.checkoutId}`} actions={<Status s={o.status} />} />
    <Card className="mb-6"><OrderTimeline status={o.status} /></Card>
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]"><div className="space-y-6">
      <Card title="Items"><table className="table-x"><tbody>{o.items.map(i => <tr key={i.id}><td>{i.name}{i.variantLabel && <span className="text-muted"> · {i.variantLabel}</span>}{i.note && <p className="text-xs italic text-muted">“{i.note}”</p>}</td><td>{i.qty} × {usd(i.unitPrice)}</td><td className="text-right">{usd(i.lineTotal)}</td></tr>)}<tr><td colSpan={2} className="text-right text-muted">Shipping</td><td className="text-right">{usd(o.shipping)}</td></tr><tr><td colSpan={2} className="text-right font-semibold">Total</td><td className="text-right font-display text-lg">{usd(o.total)}</td></tr></tbody></table></Card>
      <Card title="Money"><dl className="grid grid-cols-2 gap-y-1.5 text-sm"><dt className="text-muted">Brand</dt><dd>{o.seller?.brandName ?? 'Solomon curated'}</dd>
        {o.sellerId ? <><dt className="text-muted">Commission</dt><dd>{o.commissionRate}% = {usd(o.commissionAmount)} {o.isReferral ? '(brand-referred buyer)' : o.isFirstWithSeller ? '(first order)' : '(repeat order)'}</dd><dt className="text-muted">Payout to brand</dt><dd>{usd(o.sellerNet)} · {o.payout ? <Status s={o.payout.status} /> : '—'}</dd></> : <><dt className="text-muted">Cost of goods</dt><dd>{usd(o.costOfGoods)}</dd><dt className="text-muted">Gross margin</dt><dd>{usd(o.subtotal - o.costOfGoods)}</dd></>}
        <dt className="text-muted">Payment</dt><dd>{o.paymentStatus} {o.paymentProvider && `via ${o.paymentProvider}`} {o.paymentRef}</dd></dl></Card>
      <Card title="History"><ul className="space-y-2 text-sm">{o.timeline.map(t => <li key={t.id} className="flex justify-between gap-3"><span><b>{ORDER_LABEL[t.status] ?? t.status}</b>{t.note && <span className="text-muted"> — {t.note}</span>}<span className="text-xs text-muted"> · {t.actor}</span></span><span className="text-xs text-muted">{dateTimeFmt(t.createdAt)}</span></li>)}</ul></Card></div>
      <div className="space-y-6">
        {o.paymentStatus === 'PAID' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && <Card title="Move order forward"><form action={updateOrder} className="grid gap-3"><input type="hidden" name="id" value={o.id} />
          <select name="status" defaultValue={next} className="input">{ORDER_FLOW.filter(s => s !== 'PLACED').map(s => <option key={s} value={s}>{ORDER_LABEL[s]}</option>)}<option value="CANCELLED">Cancel order</option></select>
          <div className="grid grid-cols-2 gap-2"><input name="carrier" placeholder="Carrier (when shipping)" defaultValue={o.carrier ?? ''} className="input" /><input name="tracking" placeholder="Tracking no." defaultValue={o.tracking ?? ''} className="input" /></div><input name="note" placeholder="Note (shared in history)" className="input" /><button className="btn-primary">Update status &amp; notify buyer</button></form></Card>}
        <Card title="Ship to"><p className="text-sm leading-relaxed">{a.name}{a.company && `, ${a.company}`}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} {a.postal}<br />{a.country}<br />☎ {a.phone}{a.taxId && <><br />Tax ID: {a.taxId}</>}</p>{o.buyerNote && <p className="mt-3 rounded-lg bg-sand/50 p-3 text-sm italic">“{o.buyerNote}”</p>}</Card>
        {o.seller && <Card title="Brand contact"><p className="text-sm">{o.seller.brandName}<br />{o.seller.user.email}<br />{o.seller.user.phone}</p>{o.sellerTracking && <p className="mt-2 text-sm">Dispatch to hub: <span className="font-mono">{o.sellerTracking}</span></p>}</Card>}
        <Link href="/admin/orders" className="link text-sm">← All orders</Link></div></div></>);
}
