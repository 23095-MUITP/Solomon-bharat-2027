import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { acceptQuote } from '@/app/actions/commerce';
import { PageHeader, Status, Notice, Empty, Card } from '@/components/ui';
import { usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function MyRfqs({ searchParams }: { searchParams: { submitted?: string } }) {
  const u = (await getUser())!; const rfqs = await db.rfq.findMany({ where: { buyerId: u.id }, include: { quotes: { where: { sentToBuyer: true } } }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="My product requests" actions={<Link href="/rfq/new" className="btn-primary">New request</Link>} />{searchParams.submitted && <Notice kind="ok">Request {searchParams.submitted} received. Our sourcing team will come back with quotes shortly.</Notice>}
    {rfqs.length ? <div className="space-y-4">{rfqs.map(r => <Card key={r.id}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs text-muted">{r.number} · {dateFmt(r.createdAt)} · {r.quantity} units → {r.destination}</p><h3 className="text-xl">{r.title}</h3></div><Status s={r.status} /></div>
      {r.quotes.map(q => <div key={q.id} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage/40 bg-sage/10 p-4 text-sm"><div><b>Quote: {usd(q.unitPrice)} / unit</b> · MOQ {q.moq} · {q.leadTimeDays} days lead time{q.note && <p className="mt-1 text-muted">{q.note}</p>}</div>{q.accepted ? <span className="badge-sage">Accepted</span> : <form action={acceptQuote}><input type="hidden" name="quoteId" value={q.id} /><button className="btn-primary btn-sm">Accept quote</button></form>}</div>)}</Card>)}</div> : <Empty text="You haven’t requested any products yet." />}</>);
}
