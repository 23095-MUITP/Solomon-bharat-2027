import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { sellerOrderAction } from '@/app/actions/portal';
import { PageHeader, Card, Status, Empty } from '@/components/ui';
import { usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function SellerOrders() {
  const u = await requireRole('SELLER'); const orders = await db.order.findMany({ where: { sellerId: u.seller!.id, paymentStatus: 'PAID' }, include: { items: true }, orderBy: { placedAt: 'desc' } });
  return (<><PageHeader title="Orders" sub="Accept, make, and send each order to our hub in India. We handle everything from there — buyer details stay private." />
    {orders.length ? <div className="space-y-4">{orders.map(o => <Card key={o.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-muted">{dateFmt(o.placedAt)} · {o.type === 'SAMPLE' ? 'Sample order' : 'Bulk order'}</p><h3 className="text-xl">{o.number}</h3></div><Status s={o.status} /></div>
      <table className="table-x mt-3"><tbody>{o.items.map(i => <tr key={i.id}><td>{i.name}{i.variantLabel && <span className="text-muted"> · {i.variantLabel}</span>}{i.note && <p className="text-xs italic text-muted">Customisation: “{i.note}”</p>}</td><td>{i.qty} pcs</td><td className="text-right">{usd(i.lineTotal)}</td></tr>)}</tbody></table>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm"><p className="text-muted">Order value {usd(o.subtotal)} · fee {o.commissionRate}% ({usd(o.commissionAmount)}){o.isReferral && ' · your referred buyer'} · <b className="text-ink">you receive {usd(o.sellerNet)}</b></p>
        {o.status === 'PAID' && <form action={sellerOrderAction}><input type="hidden" name="id" value={o.id} /><button name="act" value="accept" className="btn-primary btn-sm">Accept order</button></form>}
        {o.status === 'CONFIRMED' && <form action={sellerOrderAction} className="flex gap-2"><input type="hidden" name="id" value={o.id} /><input name="tracking" placeholder="Courier tracking (optional)" className="input !w-52 !py-1.5" /><button name="act" value="dispatch" className="btn-indigo btn-sm">Mark dispatched to hub</button></form>}
        {o.sellerTracking && <span className="text-xs text-muted">Hub tracking: {o.sellerTracking}</span>}</div></Card>)}</div> : <Empty text="No orders yet — they’ll appear here as soon as a buyer pays." />}</>);
}
