import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { PageHeader, Status, Stat, Empty } from '@/components/ui';
import { usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function SellerPayouts() {
  const u = await requireRole('SELLER'); const p = await db.payout.findMany({ where: { sellerId: u.seller!.id }, include: { order: true }, orderBy: { createdAt: 'desc' } });
  const sum = (s: string[]) => p.filter(x => s.includes(x.status)).reduce((a, x) => a + x.amount, 0);
  return (<><PageHeader title="Payouts" sub="You’re paid by bank transfer after we receive and quality-check each order." /><div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label="Waiting for QC" value={usd(sum(['PENDING']), 0)} tone="turmeric" /><Stat label="Ready — being paid" value={usd(sum(['ELIGIBLE']), 0)} tone="indigo" /><Stat label="Paid to you" value={usd(sum(['PAID']), 0)} tone="sage" /></div>
    {p.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Order</th><th>Date</th><th>Order value</th><th>Fee</th><th className="text-right">Payout</th><th>Status</th></tr></thead><tbody>{p.map(x => <tr key={x.id}><td>{x.order.number}</td><td>{dateFmt(x.order.placedAt)}</td><td>{usd(x.order.subtotal)}</td><td>{x.order.commissionRate}% · {usd(x.order.commissionAmount)}</td><td className="text-right font-semibold">{usd(x.amount)}</td><td><Status s={x.status} />{x.reference && <span className="ml-1 text-xs text-muted">{x.reference}</span>}</td></tr>)}</tbody></table></div> : <Empty text="No payouts yet." />}</>);
}
