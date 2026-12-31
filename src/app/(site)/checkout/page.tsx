import { VerifyBanner } from '@/components/VerifyBanner';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { placeOrder } from '@/app/actions/commerce';
import { priceCart } from '@/lib/orders';
import { Field, Notice } from '@/components/ui';
import { COUNTRIES, usd } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Checkout' };
export default async function Checkout({ searchParams }: { searchParams: { error?: string } }) {
  const u = await getUser(); if (!u) redirect('/login?next=/checkout');
  const c = await priceCart(u.id, u.role === 'AGENT' && u.agent?.status === 'APPROVED' ? 'AGENT' : u.role); if (!c.groups.length) redirect('/cart');
  const a: any = u.buyer?.address ?? {};
  return (<div className="container-x py-10"><h1 className="text-4xl">Checkout</h1><div className="mt-4"><VerifyBanner /></div>{searchParams.error && <div className="mt-4"><Notice kind="error">{searchParams.error}</Notice></div>}
    <form action={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]"><div className="card stitch grid gap-4 p-6 sm:grid-cols-2 md:p-8"><h3 className="text-xl sm:col-span-2">Delivery address</h3>
      <Field label="Full name"><input name="name" required defaultValue={u.name} className="input" /></Field><Field label="Company"><input name="company" defaultValue={u.buyer?.companyName ?? u.agent?.companyName ?? ''} className="input" /></Field>
      <Field label="Address line 1" className="sm:col-span-2"><input name="line1" required defaultValue={a.line1} className="input" /></Field><Field label="Address line 2" className="sm:col-span-2"><input name="line2" defaultValue={a.line2} className="input" /></Field>
      <Field label="City"><input name="city" required defaultValue={a.city} className="input" /></Field><Field label="State / region"><input name="stateRegion" defaultValue={a.state} className="input" /></Field>
      <Field label="Postcode"><input name="postal" required defaultValue={a.postal} className="input" /></Field><Field label="Country"><select name="country" className="input" defaultValue={a.country ?? u.country ?? 'United States'}>{COUNTRIES.filter(x => x !== 'India').map(x => <option key={x}>{x}</option>)}</select></Field>
      <Field label="Phone (for the courier)"><input name="phone" required defaultValue={u.phone ?? ''} className="input" /></Field><Field label="VAT / tax ID (optional)"><input name="taxId" className="input" /></Field>
      <Field label="Note to us (optional)" className="sm:col-span-2"><textarea name="buyerNote" className="input" /></Field></div>
      <aside className="card stitch h-fit p-6"><h3 className="text-xl">Order summary</h3><ul className="mt-4 space-y-3 text-sm">{c.groups.map((g, i) => <li key={i} className="flex justify-between gap-3"><span><b>{g.sample ? 'Samples · ' : ''}{g.sellerName}</b><br /><span className="text-xs text-muted">{g.lines.length} item(s) · shipping {g.shipping ? usd(g.shipping) : 'free'}</span></span><span>{usd(g.total)}</span></li>)}</ul>
        <div className="mt-4 flex justify-between border-t border-dashed border-sand pt-4"><span className="font-semibold">Total (DDP)</span><span className="font-display text-2xl">{usd(c.total)}</span></div><button className="btn-primary mt-5 w-full">Continue to payment</button><p className="mt-3 text-xs text-muted">All duties &amp; taxes included. Prices in USD.</p></aside></form></div>);
}
