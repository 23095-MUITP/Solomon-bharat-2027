import { db } from '@/lib/db';
import { markPayoutPaid } from '@/app/actions/admin';
import { PageHeader, Status, Tabs, Empty } from '@/components/ui';
import { usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Payouts({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status ?? 'ELIGIBLE';
  const payouts = await db.payout.findMany({ where: status === 'ALL' ? {} : { status }, include: { seller: true, order: true }, orderBy: { createdAt: 'desc' }, take: 200 });
  const due = payouts.filter(p => p.status === 'ELIGIBLE').reduce((a, p) => a + p.amount, 0);
  return (<><PageHeader title="Brand payouts" sub="Brands become payable once we have received and quality-checked the goods. Pay by bank transfer, then record the reference here." />
    <Tabs tabs={[{ key: 'ELIGIBLE', label: 'Ready to pay' }, { key: 'PENDING', label: 'Waiting for QC' }, { key: 'PAID', label: 'Paid' }, { key: 'ALL', label: 'All' }]} current={status} base="/admin/payouts" />
    {status === 'ELIGIBLE' && <p className="mb-3 text-sm text-muted">Total ready to pay: <b className="text-ink">{usd(due)}</b></p>}
    {payouts.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Order</th><th>Brand</th><th>Order value</th><th>Commission</th><th className="text-right">Payout</th><th>Status</th><th /></tr></thead><tbody>{payouts.map(p => <tr key={p.id}><td>{p.order.number}<br /><span className="text-xs text-muted">{dateFmt(p.order.placedAt)}</span></td><td>{p.seller.brandName}</td><td>{usd(p.order.subtotal)}</td><td>{p.order.commissionRate}% · {usd(p.order.commissionAmount)}</td><td className="text-right font-semibold">{usd(p.amount)}</td><td><Status s={p.status} />{p.reference && <span className="ml-1 text-xs text-muted">{p.reference}</span>}</td>
      <td>{p.status === 'ELIGIBLE' && <form action={markPayoutPaid} className="flex gap-1"><input type="hidden" name="id" value={p.id} /><input name="reference" placeholder="Bank ref" className="input !w-32 !py-1" /><button className="btn-primary btn-sm">Mark paid</button></form>}</td></tr>)}</tbody></table></div> : <Empty text="Nothing here." />}</>);
}
