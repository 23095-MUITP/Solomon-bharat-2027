import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { PageHeader, Status, Notice, Empty } from '@/components/ui';
import { usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Orders({ searchParams }: { searchParams: { paid?: string } }) {
  const u = (await getUser())!; const orders = await db.order.findMany({ where: { buyerId: u.id }, include: { items: true, seller: true }, orderBy: { placedAt: 'desc' } });
  return (<><PageHeader title="Your orders" />{searchParams.paid && <Notice kind="ok">Thank you — payment received. We’ll email you at every step.</Notice>}
    {orders.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Order</th><th>Date</th><th>From</th><th>Items</th><th>Status</th><th>Payment</th><th className="text-right">Total</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td><Link className="font-semibold hover:underline" href={`/account/orders/${o.id}`}>{o.number}</Link>{o.type === 'SAMPLE' && <span className="badge-muted ml-2">Sample</span>}</td><td>{dateFmt(o.placedAt)}</td><td>{o.seller?.brandName ?? 'Solomon Bharat'}</td><td>{o.items.reduce((a, i) => a + i.qty, 0)} pcs</td><td><Status s={o.status} /></td><td><Status s={o.paymentStatus} /></td><td className="text-right">{usd(o.total)}</td></tr>)}</tbody></table></div> : <Empty text="No orders yet." cta={<Link href="/shop" className="btn-primary btn-sm">Start shopping</Link>} />}</>);
}
