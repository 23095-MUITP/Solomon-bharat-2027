import { applySeller } from '@/app/actions/auth';
import { db } from '@/lib/db';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Apply to sell on Solomon Bharat' };
export default async function ApplySeller({ searchParams }: { searchParams: { error?: string } }) {
  const states = await db.state.findMany({ orderBy: { name: 'asc' } });
  return (<div className="container-x max-w-3xl py-12"><p className="eyebrow">For brands &amp; makers</p><h1 className="text-4xl md:text-5xl">Apply to sell</h1>
    <p className="mt-3 text-muted">We onboard trustworthy brands with great products and strong content — exporting already or ready to. It’s free to list. We earn 25% of the first order from a new buyer and 15% on repeat orders; <b className="text-ink">buyers you bring yourself are 0% commission, forever.</b></p>
    {searchParams.error && <div className="mt-6"><Notice kind="error">{searchParams.error}</Notice></div>}
    <form action={applySeller} className="card stitch mt-8 grid gap-4 p-6 sm:grid-cols-2 md:p-8">
      <h2 className="sm:col-span-2 text-xl">Your account</h2>
      <Field label="Your name"><input name="name" required className="input" /></Field><Field label="Email"><input name="email" type="email" required className="input" /></Field>
      <Field label="Password" hint="8+ characters"><input name="password" type="password" minLength={8} required className="input" /></Field><Field label="Mobile / WhatsApp number" hint="Include the country code"><input name="phone" type="tel" required className="input" placeholder="+91 98765 43210" autoComplete="tel" /></Field>
      <h2 className="sm:col-span-2 mt-4 text-xl">Your brand</h2>
      <Field label="Brand name"><input name="brandName" required className="input" /></Field><Field label="Website"><input name="website" className="input" placeholder="https://" /></Field>
      <Field label="Instagram"><input name="instagram" className="input" placeholder="@yourbrand" /></Field>
      <Field label="State"><select name="state" className="input">{states.map(s => <option key={s.id} value={s.slug}>{s.name}</option>)}</select></Field><Field label="City"><input name="city" className="input" /></Field>
      <Field label="What do you make?" className="sm:col-span-2"><textarea name="makes" required className="input" placeholder="Products, materials and craft techniques" /></Field>
      <Field label="What makes your brand stand out?" className="sm:col-span-2"><textarea name="standsOutFor" required className="input" /></Field>
      <Field label="Your story (optional)" className="sm:col-span-2"><textarea name="story" className="input" /></Field>
      <h2 className="sm:col-span-2 mt-4 text-xl">Export readiness</h2>
      <Field label="Are you exporting today?"><select name="isExporting" className="input"><option value="no">Not yet</option><option value="yes">Yes</option></select></Field><Field label="Countries you export to"><input name="exportsTo" className="input" placeholder="USA, UK, UAE…" /></Field>
      <Field label="Monthly sales volume"><select name="monthlyVolume" className="input">{['Under ₹50K', '₹50K–1L', '₹1L–5L', '₹5L–10L', '₹10L–25L', '₹25L+'].map(v => <option key={v}>{v}</option>)}</select></Field><Field label="IEC (Import-Export Code)"><input name="iec" className="input" /></Field>
      <Field label="GSTIN / Udyam number" hint="Required"><input name="gst" required className="input" /></Field><Field label="PAN"><input name="pan" className="input" /></Field>
      <Field label="Link to a verification document" className="sm:col-span-2" hint="Required. GST certificate or Udyam registration — a shareable link (Google Drive, Dropbox) is fine."><input name="vDoc" type="url" required className="input" placeholder="https://" /></Field>
      <Field label="Links to product photos &amp; samples" className="sm:col-span-2" hint="One link per line — Google Drive, Instagram posts, website pages."><textarea name="photos" className="input" /></Field>
      <div className="sm:col-span-2 flex justify-end pt-2"><button className="btn-primary">Submit application</button></div></form></div>);
}
