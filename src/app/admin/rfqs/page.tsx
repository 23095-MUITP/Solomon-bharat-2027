import Link from 'next/link';
import { db } from '@/lib/db';
import { PageHeader, Status, Tabs, Empty } from '@/components/ui';
import { dateFmt, usd } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function AdminRfqs({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status ?? 'OPEN';
  const rfqs = await db.rfq.findMany({ where: status === 'ALL' ? {} : status === 'OPEN' ? { status: { in: ['NEW', 'SOURCING', 'QUOTED'] } } : { status: status as any }, include: { buyer: true, _count: { select: { assignments: true, quotes: true } } }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="Product requests (RFQs)" sub="Buyers asking for products that aren’t in the catalogue. Forward to brands, collect quotes, send the buyer a price." />
    <Tabs tabs={[{ key: 'OPEN', label: 'Open' }, { key: 'WON', label: 'Won' }, { key: 'LOST', label: 'Lost' }, { key: 'CLOSED', label: 'Closed' }, { key: 'ALL', label: 'All' }]} current={status} base="/admin/rfqs" />
    {rfqs.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>RFQ</th><th>Request</th><th>Buyer</th><th>Qty</th><th>Target</th><th>Ship to</th><th>Sent to</th><th>Status</th><th>Received</th></tr></thead><tbody>{rfqs.map(r => <tr key={r.id}><td><Link href={`/admin/rfqs/${r.id}`} className="link font-semibold">{r.number}</Link></td><td className="max-w-xs">{r.title}</td><td>{r.buyer.name}</td><td>{r.quantity}</td><td>{r.targetPrice ? usd(r.targetPrice) : '—'}</td><td>{r.destination}</td><td>{r._count.assignments} brands · {r._count.quotes} quotes</td><td><Status s={r.status} /></td><td>{dateFmt(r.createdAt)}</td></tr>)}</tbody></table></div> : <Empty text="No requests here." />}</>);
}
