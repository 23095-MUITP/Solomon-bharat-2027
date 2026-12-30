import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { respondRfq } from '@/app/actions/portal';
import { PageHeader, Card, Field, Empty } from '@/components/ui';
import { dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function SellerRfqs() {
  const u = await requireRole('SELLER'); const a = await db.rfqAssignment.findMany({ where: { sellerId: u.seller!.id }, include: { rfq: { include: { quotes: { where: { sellerId: u.seller!.id } } } } }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="Sourcing requests" sub="Buyers asking for products you might make. Send your best wholesale price — our team passes it on." />
    {a.length ? <div className="space-y-4">{a.map(({ rfq: r }) => <Card key={r.id}><p className="text-xs text-muted">{r.number} · {dateFmt(r.createdAt)} · needs {r.quantity} units{r.neededBy ? ` by ${dateFmt(r.neededBy)}` : ''}{r.customization ? ' · customisation' : ''}</p><h3 className="text-xl">{r.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-ink/80">{r.description}</p>
      {r.quotes.length ? <p className="mt-3 text-sm text-sage">✓ You quoted ${r.quotes[0].unitPrice.toFixed(2)} / unit · MOQ {r.quotes[0].moq}</p> : <form action={respondRfq} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"><input type="hidden" name="rfqId" value={r.id} /><Field label="Price / unit (USD)"><input name="unitPrice" type="number" step="0.01" required className="input" /></Field><Field label="MOQ"><input name="moq" type="number" defaultValue={50} className="input" /></Field><Field label="Lead time (days)"><input name="leadTimeDays" type="number" defaultValue={28} className="input" /></Field><Field label="Note"><input name="note" className="input" /></Field><button className="btn-primary btn-sm col-span-2 w-fit sm:col-span-4">Send quote</button></form>}</Card>)}</div> : <Empty text="No requests forwarded to you yet." />}</>);
}
