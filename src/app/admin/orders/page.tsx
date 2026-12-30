import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader, Status, Tabs } from '@/components/ui';
import { usd, dateFmt, ORDER_LABEL } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function AdminOrders({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status ?? 'ALL';
  const orders = await db.order.findMany({ where: status === 'ALL' ? {} : status === 'ACTIVE' ? { status: { notIn: ['DELIVERED', 'CANCELLED'] }, paymentStatus: 'PAID' } : { status: status as any }, include: { buyer: true, seller: true, items: true }, orderBy: { placedAt: 'desc' }, take: 200 });
  return (<><PageHeader title="Orders" sub="Track every order from payment to delivery." />
    <Tabs tabs={[{ key: 'ALL', label: 'All' }, { key: 'ACTIVE', label: 'In progress' }, ...['PAID', 'CONFIRMED', 'WITH_SELLER', 'AT_HUB', 'QC_PASSED', 'SHIPPED', 'DELIVERED'].map(k => ({ key: k, label: ORDER_LABEL[k] }))]} current={status} base="/admin/orders" />
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Order</th><th>Placed</th><th>Buyer</th><th>Brand</th><th>Items</th><th>Status</th><th>Payment</th><th className="text-right">Total</th><th className="text-right">Our take</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td><Link href={`/admin/orders/${o.id}`} className="font-semibold hover:underline">{o.number}</Link>{o.type === 'SAMPLE' && <span className="badge-muted ml-1.5">Sample</span>}</td><td>{dateFmt(o.placedAt)}</td><td>{o.buyer.name}<br /><span className="text-xs text-muted">{(o.shipTo as any)?.country}</span></td><td>{o.seller?.brandName ?? 'Curated'}{o.isReferral && <span className="badge-turmeric ml-1.5">0% ref</span>}</td><td>{o.items.reduce((a, i) => a + i.qty, 0)}</td><td><Status s={o.status} /></td><td><Status s={o.paymentStatus} /></td><td className="text-right">{usd(o.total)}</td><td className="text-right">{o.sellerId ? usd(o.commissionAmount) : usd(o.subtotal - o.costOfGoods)}</td></tr>)}</tbody></table></div></>);
}
