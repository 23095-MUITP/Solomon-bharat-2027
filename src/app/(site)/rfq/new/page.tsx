import Link from 'next/link';
import { submitRfq } from '@/app/actions/commerce';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Field, Notice } from '@/components/ui';
import { COUNTRIES } from '@/lib/utils';
export const metadata = { title: 'Request a product (RFQ)' };
export default async function NewRfq({ searchParams }: { searchParams: { error?: string; product?: string } }) {
  const user = await getUser(); const cats = await db.category.findMany({ orderBy: { sort: 'asc' } });
  return (<div className="container-x max-w-3xl py-12"><p className="eyebrow">Request for quotation</p><h1 className="text-4xl md:text-5xl">Tell us what you need</h1>
    <p className="mt-3 text-muted">Didn’t find it in the catalogue? Describe the product — we’ll match you with the right artisans and come back with prices, usually within 2–3 working days.</p>
    {searchParams.error && <div className="mt-6"><Notice kind="error">{searchParams.error}</Notice></div>}
    {!user && <div className="mt-6"><Notice>Please <Link href="/login?next=/rfq/new" className="link font-semibold">sign in</Link> or <Link href="/register" className="link font-semibold">create a free account</Link> to submit a request.</Notice></div>}
    <form action={submitRfq} className="card stitch mt-8 grid gap-4 p-6 sm:grid-cols-2 md:p-8">
      <Field label="What do you need?" className="sm:col-span-2"><input name="title" required defaultValue={searchParams.product ?? ''} className="input" placeholder="e.g. Hand-painted wooden Christmas ornaments" /></Field>
      <Field label="Describe it" className="sm:col-span-2" hint="Size, colours, materials, style, packaging, certifications…"><textarea name="description" required className="input" /></Field>
      <Field label="Category"><select name="category" className="input"><option value="">Not sure</option>{cats.map(c => <option key={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Quantity (units)"><input name="quantity" type="number" min={1} defaultValue={100} className="input" /></Field>
      <Field label="Target price per unit (USD)"><input name="targetPrice" type="number" step="0.01" className="input" placeholder="optional" /></Field>
      <Field label="Ship to"><select name="destination" className="input">{COUNTRIES.filter(c => c !== 'India').map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Needed by"><input name="neededBy" type="date" className="input" /></Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm"><input name="customization" type="checkbox" className="accent-[#B5543A]" /> Needs customisation / private label</label>
      <Field label="Reference photos or links" className="sm:col-span-2" hint="One link per line (Pinterest, Instagram, Drive)."><textarea name="refs" className="input" /></Field>
      <div className="sm:col-span-2 flex justify-end"><button className="btn-primary" disabled={!user}>Submit request</button></div></form></div>);
}
