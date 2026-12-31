import { ImageInput } from './ImageInput';
import { db } from '@/lib/db';
import { Field } from './ui';
import type { Product, PriceTier, Variant } from '@prisma/client';

export async function ProductForm({ action, product, admin = false, sellerId, error }: { action: (f: FormData) => Promise<void>; product?: (Product & { tiers: PriceTier[]; variants: Variant[] }) | null; admin?: boolean; sellerId?: string; error?: string }) {
  const [cats, states, arts, sellers] = await Promise.all([db.category.findMany({ orderBy: { sort: 'asc' } }), db.state.findMany({ orderBy: { name: 'asc' } }), db.artForm.findMany({ orderBy: { name: 'asc' } }), admin ? db.sellerProfile.findMany({ where: { status: 'APPROVED' }, orderBy: { brandName: 'asc' } }) : []]);
  const p = product; const tiers = p?.tiers.sort((a, b) => a.minQty - b.minQty).map(t => `${t.minQty}:${t.unitPrice}`).join('\n') ?? '';
  const variants = p ? Object.entries(p.variants.reduce((m, v) => ({ ...m, [v.kind]: [...(m[v.kind] ?? []), v.label] }), {} as Record<string, string[]>)).map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n') : '';
  return (
    <form action={action} className="card stitch grid gap-4 p-6 sm:grid-cols-2 md:p-8">
      {p && <input type="hidden" name="id" value={p.id} />}{sellerId && <input type="hidden" name="sellerId" value={sellerId} />}
      {error && <p className="sm:col-span-2 rounded-xl border border-clay/40 bg-clay/10 px-4 py-3 text-sm text-clay-dark">{error}</p>}
      <Field label="Product name" className="sm:col-span-2"><input name="name" required defaultValue={p?.name} className="input" /></Field>
      <Field label="Description" className="sm:col-span-2"><textarea name="description" required defaultValue={p?.description} className="input" /></Field>
      <Field label="Category"><select name="categoryId" required defaultValue={p?.categoryId} className="input">{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="State of origin"><select name="stateId" defaultValue={p?.stateId ?? ''} className="input"><option value="">—</option>{states.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Art form"><select name="artFormId" defaultValue={p?.artFormId ?? ''} className="input"><option value="">—</option>{arts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Materials"><input name="materials" defaultValue={p?.materials ?? ''} className="input" placeholder="Cotton, natural dyes…" /></Field>
      <Field label="Wholesale price tiers" className="sm:col-span-2" hint="One per line as quantity:price in USD per unit, e.g.  12:6.20 / 48:5.70 / 144:5.20. The first line sets the MOQ price."><textarea name="tiers" required defaultValue={tiers} className="input font-mono" placeholder={'12:6.20\n48:5.70'} /></Field>
      <Field label="MOQ"><input name="moq" type="number" min={1} defaultValue={p?.moq ?? 6} className="input" /></Field>
      <Field label="Suggested retail price (USD)"><input name="srp" type="number" step="0.01" defaultValue={p?.srp ?? ''} className="input" /></Field>
      <Field label="Lead time (days)"><input name="leadTimeDays" type="number" defaultValue={p?.leadTimeDays ?? 21} className="input" /></Field><Field label="Weight per unit (grams)"><input name="weightGrams" type="number" defaultValue={p?.weightGrams ?? ''} className="input" /></Field>
      <Field label="Variants" className="sm:col-span-2" hint="One group per line, e.g.  Colour: Indigo, Ochre, Terracotta"><textarea name="variants" defaultValue={variants} className="input" /></Field>
      <Field label="Photo links" className="sm:col-span-2" hint="One image URL per line (first is the cover). Leave blank to show a placeholder pattern."><ImageInput name="images" multiple defaultValue={p?.images.join('\n') ?? ''} /></Field>
      <Field label="Tags (comma separated)"><input name="tags" defaultValue={p?.tags.join(', ')} className="input" /></Field><Field label="Sample price (USD)"><input name="samplePrice" type="number" step="0.01" defaultValue={p?.samplePrice ?? ''} className="input" /></Field>
      <div className="flex flex-wrap gap-5 text-sm sm:col-span-2"><label className="flex items-center gap-2"><input type="checkbox" name="customizable" defaultChecked={p?.customizable} className="accent-[#B5543A]" /> Customisable</label><label className="flex items-center gap-2"><input type="checkbox" name="sampleAvailable" defaultChecked={p?.sampleAvailable ?? true} className="accent-[#B5543A]" /> Samples available</label>{admin && <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="accent-[#B5543A]" /> Featured on home</label>}</div>
      {admin && <>
        <Field label="Our cost price (USD) — curated only" hint="Used to compute your margin."><input name="costPrice" type="number" step="0.01" defaultValue={p?.costPrice ?? ''} className="input" /></Field>
        <Field label="Agent discount % (blank = default)"><input name="agentDiscount" type="number" step="0.5" defaultValue={p?.agentDiscount ?? ''} className="input" /></Field>
        <Field label="Belongs to"><select name="sellerId" defaultValue={p?.sellerId ?? ''} className="input"><option value="">Solomon Bharat (curated)</option>{sellers.map(s => <option key={s.id} value={s.id}>{s.brandName}</option>)}</select></Field>
        <Field label="Status"><select name="status" defaultValue={p?.status ?? 'LIVE'} className="input">{['LIVE', 'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'ARCHIVED'].map(s => <option key={s}>{s}</option>)}</select></Field></>}
      <div className="flex justify-end gap-2 pt-2 sm:col-span-2"><button className="btn-primary">{p ? 'Save changes' : 'Create product'}</button></div>
    </form>);
}
