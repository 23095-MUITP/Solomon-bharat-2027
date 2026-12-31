import Link from 'next/link';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { updateProfile } from '@/app/actions/auth';
import { Card, Field, Notice, PageHeader, Stat, Status } from '@/components/ui';
import { COUNTRIES, usd, dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'My account' };
export default async function Account({ searchParams }: { searchParams: { saved?: string; error?: string } }) {
  const u = (await getUser())!; const b = u.buyer!; const a: any = b.address ?? {};
  const [orders, rfqs, spend] = await Promise.all([db.order.findMany({ where: { buyerId: u.id, paymentStatus: 'PAID' }, orderBy: { placedAt: 'desc' }, take: 5 }), db.rfq.count({ where: { buyerId: u.id } }), db.order.aggregate({ where: { buyerId: u.id, paymentStatus: 'PAID' }, _sum: { total: true }, _count: true })]);
  return (<><PageHeader eyebrow="Wholesale account" title={`Hello, ${u.name.split(' ')[0]}`} sub={b.verified ? 'Your business is verified.' : 'We’re verifying your business details — you can already browse and order.'} actions={<Link href="/shop" className="btn-primary">Browse products</Link>} />
    {searchParams.error && <Notice kind="error">{searchParams.error}</Notice>}
    {searchParams.saved && <Notice kind="ok">Profile saved.</Notice>}
    <div className="grid gap-4 sm:grid-cols-3"><Stat label="Orders" value={String(spend._count)} /><Stat label="Total spend" value={usd(spend._sum.total ?? 0, 0)} tone="sage" /><Stat label="Requests (RFQ)" value={String(rfqs)} tone="indigo" /></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><Card title="Recent orders" action={<Link href="/account/orders" className="link text-sm">All orders</Link>}>{orders.length ? <ul className="divide-y divide-sand">{orders.map(o => <li key={o.id} className="flex items-center justify-between py-3 text-sm"><Link href={`/account/orders/${o.id}`} className="font-semibold hover:underline">{o.number}</Link><span className="text-muted">{dateFmt(o.placedAt)}</span><Status s={o.status} /><span>{usd(o.total)}</span></li>)}</ul> : <p className="text-sm text-muted">No orders yet.</p>}</Card>
      <Card title="Business &amp; delivery details"><form action={updateProfile} className="grid gap-3 sm:grid-cols-2"><Field label="Name"><input name="name" defaultValue={u.name} className="input" /></Field><Field label="Mobile / WhatsApp number" hint="Include the country code"><input name="phone" type="tel" required defaultValue={u.phone ?? ''} className="input" /></Field><Field label="Company"><input name="company" defaultValue={b.companyName} className="input" /></Field><Field label="Website"><input name="website" defaultValue={b.website ?? ''} className="input" /></Field>
        <Field label="Address" className="sm:col-span-2"><input name="line1" defaultValue={a.line1} className="input" /></Field><Field label="Address 2" className="sm:col-span-2"><input name="line2" defaultValue={a.line2} className="input" /></Field><Field label="City"><input name="city" defaultValue={a.city} className="input" /></Field><Field label="State / region"><input name="stateRegion" defaultValue={a.state} className="input" /></Field><Field label="Postcode"><input name="postal" defaultValue={a.postal} className="input" /></Field><Field label="Country"><select name="addrCountry" defaultValue={a.country ?? u.country ?? ''} className="input">{COUNTRIES.map(c => <option key={c}>{c}</option>)}</select></Field><button className="btn-primary w-fit">Save</button></form></Card></div></>);
}
