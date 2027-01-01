'use client';
import { useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Circle, Plus, Trash2, X } from 'lucide-react';
import { Field } from './ui';
import { uploadImage } from '@/lib/uploadClient';

type Opt = { id: string; name: string };
type P = {
  id?: string; name: string; description: string; categoryId: string; stateId: string; artFormId: string; images: string[]; materials: string; tags: string[];
  srp: number | null; costPrice: number | null; agentDiscount: number | null; weightGrams: number | null; leadTimeDays: number; customizable: boolean; sampleAvailable: boolean; samplePrice: number | null;
  sku: string; caseSize: number; madeToOrder: boolean; details: Record<string, string>; status: string; featured: boolean; sellerId: string;
  tiers: { minQty: number; unitPrice: number }[]; variants: { kind: string; label: string }[];
};
type Props = { action: (f: FormData) => Promise<void>; product: P; error?: string; admin: boolean; sellerId?: string; cats: Opt[]; states: Opt[]; arts: Opt[]; sellers: Opt[]; commission: { first: number; repeat: number } | null; canDraft: boolean; saved?: boolean };

const usd = (n: number) => '$' + (Number.isFinite(n) ? n : 0).toFixed(2);
const num = (v: string) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const rnd = (n: number) => Math.round(n * 100) / 100;

function Sec({ id, n, title, sub, ok, children }: { id: string; n: number; title: string; sub: string; ok?: boolean; children: React.ReactNode }) {
  return (<section id={id} className="card-pad scroll-mt-24"><div className="mb-5 flex items-start gap-3"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${ok ? 'bg-sage text-paper' : 'bg-sand text-ink'}`}>{ok ? <Check size={16} /> : n}</span><div><h2 className="text-xl">{title}</h2><p className="text-sm text-muted">{sub}</p></div></div>{children}</section>);
}
function Chips({ items, onRemove }: { items: string[]; onRemove: (i: number) => void }) {
  return <>{items.map((t, i) => <span key={t + i} className="badge-muted !py-1 !text-xs">{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => onRemove(i)} className="ml-1.5 text-muted hover:text-clay-dark"><X size={12} /></button></span>)}</>;
}
function ChipInput({ items, setItems, placeholder, max, suggestions = [] }: { items: string[]; setItems: (v: string[]) => void; placeholder: string; max: number; suggestions?: string[] }) {
  const [t, setT] = useState('');
  const add = (v: string) => { const x = v.trim().replace(/,$/, ''); if (x && !items.includes(x) && items.length < max) setItems([...items, x]); setT(''); };
  return (<div><div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-sand bg-[#FFFDF8] p-2"><Chips items={items} onRemove={i => setItems(items.filter((_, j) => j !== i))} />
    <input value={t} onChange={e => setT(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(t); } }} onBlur={() => add(t)} placeholder={items.length >= max ? `Maximum ${max}` : placeholder} disabled={items.length >= max} className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-sm outline-none" /></div>
    {suggestions.filter(s => s && !items.includes(s)).length > 0 && items.length < max && <div className="mt-2 flex flex-wrap gap-1.5 text-xs"><span className="text-muted">Quick add:</span>{suggestions.filter(s => s && !items.includes(s)).slice(0, 6).map(s => <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-sand px-2.5 py-0.5 hover:border-clay hover:text-clay-dark">+ {s}</button>)}</div>}</div>);
}

export function ProductFormClient({ action, product, error, admin, sellerId, cats, states, arts, sellers, commission, canDraft, saved }: Props) {
  const p = product; const d = p.details ?? {};
  const [name, setName] = useState(p.name); const [desc, setDesc] = useState(p.description); const [categoryId, setCategoryId] = useState(p.categoryId || '');
  const [stateId, setStateId] = useState(p.stateId); const [artFormId, setArtFormId] = useState(p.artFormId); const [tags, setTags] = useState<string[]>(p.tags);
  const [images, setImages] = useState<string[]>(p.images); const [link, setLink] = useState(''); const [busy, setBusy] = useState(false); const [upErr, setUpErr] = useState(''); const fileRef = useRef<HTMLInputElement>(null);
  const [tiers, setTiers] = useState<{ qty: string; price: string }[]>(p.tiers.length ? p.tiers.map(t => ({ qty: String(t.minQty), price: String(t.unitPrice) })) : [{ qty: '12', price: '' }]);
  const [caseSize, setCaseSize] = useState(String(p.caseSize || 1)); const [srp, setSrp] = useState(p.srp ? String(p.srp) : '');
  const [sampleOn, setSampleOn] = useState(p.sampleAvailable); const [samplePrice, setSamplePrice] = useState(p.samplePrice ? String(p.samplePrice) : '');
  const groups0 = Object.entries(p.variants.reduce((m, v) => ({ ...m, [v.kind]: [...(m[v.kind] ?? []), v.label] }), {} as Record<string, string[]>)).map(([name, values]) => ({ name, values }));
  const [groups, setGroups] = useState<{ name: string; values: string[] }[]>(groups0);
  const [custom, setCustom] = useState(p.customizable); const [customNotes, setCustomNotes] = useState(d.customNotes ?? '');
  const [materials, setMaterials] = useState(p.materials ?? ''); const [len, setLen] = useState(d.lengthCm ?? ''); const [wid, setWid] = useState(d.widthCm ?? ''); const [hei, setHei] = useState(d.heightCm ?? ''); const [weight, setWeight] = useState(p.weightGrams ? String(p.weightGrams) : '');
  const [pl, setPl] = useState(d.packLengthCm ?? ''); const [pw, setPw] = useState(d.packWidthCm ?? ''); const [ph, setPh] = useState(d.packHeightCm ?? ''); const [pwt, setPwt] = useState(d.packWeightG ?? '');
  const sizeOk = num(len) > 0 && num(wid) > 0 && num(hei) > 0 && num(weight) > 0;
  const [care, setCare] = useState(d.care ?? ''); const [process, setProcess] = useState(d.process ?? ''); const [packaging, setPackaging] = useState(d.packaging ?? '');
  const [mto, setMto] = useState(p.madeToOrder); const [lead, setLead] = useState(String(p.leadTimeDays)); const [hs, setHs] = useState(d.hsCode ?? ''); const [sku, setSku] = useState(p.sku ?? '');

  const cs = Math.max(1, Math.round(num(caseSize)) || 1);
  const t0 = tiers[0]; const base = num(t0?.price ?? ''); const moq = Math.max(1, Math.round(num(t0?.qty ?? '')) || 1);
  const retail = num(srp); const mult = base > 0 && retail > 0 ? retail / base : 0;
  const tiersOk = tiers.every((t, i) => num(t.qty) > 0 && num(t.price) > 0 && (i === 0 || (num(t.qty) > num(tiers[i - 1].qty) && num(t.price) <= num(tiers[i - 1].price))));
  const problems: string[] = [];
  if (name.trim().length < 5) problems.push('a product name'); if (desc.trim().length < 60) problems.push('a description (60+ characters)'); if (!categoryId) problems.push('a category');
  if (images.length < 3) problems.push(`${3 - images.length} more photo${3 - images.length === 1 ? '' : 's'}`);
  if (!sizeOk) problems.push('size (L × B × H) and weight');
  if (!(base > 0)) problems.push('your wholesale price'); else if (!tiersOk) problems.push('valid price tiers'); else if (retail > 0 && base > retail * 0.8) problems.push('a wholesale price of at most 80% of retail');
  const stateName = states.find(s => s.id === stateId)?.name ?? '', artName = arts.find(a => a.id === artFormId)?.name ?? '', catName = cats.find(c => c.id === categoryId)?.name ?? '';
  const checks: [string, boolean, string][] = [
    ['basics', name.trim().length >= 5 && desc.trim().length >= 60 && !!categoryId, 'Basics'], ['photos', images.length >= 3, 'Photos'], ['pricing', base > 0 && tiersOk && !(retail > 0 && base > retail * 0.8), 'Pricing'],
    ['options', groups.length > 0 || custom, 'Options (optional)'], ['details', !!materials.trim() && sizeOk, 'Product details'], ['shipping', !!lead, 'Timing & shipping'],
  ];
  const score = Math.round((checks.filter(c => c[1]).length / checks.length) * 100);

  function setTier(i: number, k: 'qty' | 'price', v: string) { setTiers(tiers.map((t, j) => (j === i ? { ...t, [k]: v } : t))); }
  function suggest() {
    if (!(base > 0)) return; const q = moq; const up = (n: number) => String(Math.ceil(n / cs) * cs);
    setTiers([{ qty: up(q), price: String(rnd(base)) }, { qty: up(q * 3), price: String(rnd(base * 0.95)) }, { qty: up(q * 6), price: String(rnd(base * 0.9)) }]);
  }
  async function upload(files: FileList | null) {
    if (!files?.length) return; setBusy(true); setUpErr(''); const out = [...images];
    for (const f of Array.from(files)) { if (out.length >= 10) { setUpErr('Maximum 10 photos.'); break; } try { out.push(await uploadImage(f)); } catch (e: any) { setUpErr(e.message); } }
    setImages(out); setBusy(false); if (fileRef.current) fileRef.current.value = '';
  }
  const move = (i: number) => { if (i < 1) return; const a = [...images]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setImages(a); };
  const net = (c: number) => rnd(base * (1 - c / 100));

  return (
    <form action={action} onKeyDown={e => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault(); }} className="grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)_300px]">
      {p.id && <input type="hidden" name="id" value={p.id} />}{sellerId && <input type="hidden" name="sellerId" value={sellerId} />}
      <input type="hidden" name="tiers" value={tiers.filter(t => num(t.qty) > 0 && num(t.price) > 0).map(t => `${Math.round(num(t.qty))}:${num(t.price)}`).join('\n')} />
      <input type="hidden" name="images" value={images.join('\n')} /><input type="hidden" name="tags" value={tags.join(', ')} />
      <input type="hidden" name="variants" value={groups.filter(g => g.name.trim() && g.values.length).map(g => `${g.name.trim()}: ${g.values.join(', ')}`).join('\n')} />

      <nav aria-label="Listing steps" className="hidden lg:block"><ol className="sticky top-24 space-y-1 text-sm">{checks.map(([id, ok, label], i) => <li key={id}><a href={`#${id}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-sand/50">{ok ? <Check size={15} className="text-sage" /> : <Circle size={15} className="text-muted/60" />}<span className={ok ? 'text-muted' : ''}>{i + 1}. {label}</span></a></li>)}<li><a href="#review" className="flex items-center gap-2 rounded-lg px-2 py-1.5 font-semibold hover:bg-sand/50"><Circle size={15} className="text-muted/60" />7. Review &amp; submit</a></li></ol></nav>

      <div className="min-w-0 space-y-6">
        {saved && <p className="rounded-xl border border-sage/40 bg-sage/12 px-4 py-3 text-sm text-[#46532f]">Draft saved. You can keep editing, or submit it for review when it is ready.</p>}
        {error && <p className="rounded-xl border border-clay/40 bg-clay/10 px-4 py-3 text-sm text-clay-dark">{error}</p>}

        <Sec id="basics" n={1} title="The basics" sub="What it is, in words a shop owner would search for." ok={checks[0][1]}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" className="sm:col-span-2" hint={`${name.length}/140. Say what it is first, then the style: “Hand block printed cushion cover, indigo lotus”.`}><input name="name" value={name} maxLength={140} onChange={e => setName(e.target.value)} className="input" /></Field>
            <Field label="Category"><select name="categoryId" value={categoryId} onChange={e => setCategoryId(e.target.value)} className="input"><option value="">Choose…</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="State of origin"><select name="stateId" value={stateId} onChange={e => setStateId(e.target.value)} className="input"><option value="">—</option>{states.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Art form / craft technique" className="sm:col-span-2"><select name="artFormId" value={artFormId} onChange={e => setArtFormId(e.target.value)} className="input"><option value="">—</option>{arts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
            <Field label="Description" className="sm:col-span-2" hint={`${desc.length} characters (60 minimum). Write a few plain sentences: what it is, who makes it, how it is used. Do not paste bullet points, size or care here: they have their own boxes below.`}><textarea name="description" value={desc} onChange={e => setDesc(e.target.value)} className="input min-h-[150px]" /></Field>
            <Field label="Search tags" className="sm:col-span-2" hint={`${tags.length}/13. Words buyers might type. Press Enter after each.`}><ChipInput items={tags} setItems={setTags} max={13} placeholder="e.g. block print, cushion cover" suggestions={[artName, stateName, catName, ...materials.split(/[,/]/).map(x => x.trim())].map(x => x.toLowerCase())} /></Field>
          </div>
        </Sec>

        <Sec id="photos" n={2} title="Photos" sub="Photos sell wholesale orders. Add at least 3, up to 10. The first one is the cover." ok={checks[1][1]}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{images.map((u, i) => (<div key={u + i} className="group relative overflow-hidden rounded-xl border border-sand bg-sand/30">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Product photo ${i + 1}`} className="aspect-square w-full object-cover" />
            {i === 0 && <span className="badge-clay absolute left-1.5 top-1.5">Cover</span>}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">{i > 0 ? <button type="button" onClick={() => move(i)} aria-label="Move earlier" className="rounded-full bg-paper/90 p-1.5 shadow"><ArrowLeft size={14} /></button> : <span />}<button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} aria-label="Remove photo" className="rounded-full bg-paper/90 p-1.5 text-clay-dark shadow"><Trash2 size={14} /></button></div></div>))}
            {images.length < 10 && <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-sand text-sm text-muted hover:border-clay hover:text-clay-dark"><span className="flex flex-col items-center gap-1"><Plus size={20} />{busy ? 'Uploading…' : 'Add photos'}</span></button>}</div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={e => upload(e.target.files)} />
          {upErr && <p className="mt-2 text-sm text-clay-dark">{upErr}</p>}
          <div className="mt-3 flex gap-2"><input value={link} onChange={e => setLink(e.target.value)} placeholder="…or paste a photo link (https://)" className="input" /><button type="button" className="btn-outline btn-sm shrink-0" onClick={() => { if (/^https?:\/\//i.test(link.trim()) && images.length < 10) { setImages([...images, link.trim()]); setLink(''); } }}>Add link</button></div>
          <ul className="mt-4 grid gap-1 text-xs text-muted sm:grid-cols-2"><li>1. Cover: the whole product, plain light background</li><li>2. A close-up of the craft detail</li><li>3. Size and scale (next to a hand or another object)</li><li>4. Product in use or styled</li><li>5. Colour or design options</li><li>6. How it is packed</li></ul><p className="mt-2 text-xs text-muted">Square photos, at least 1000 × 1000 px, in daylight. JPG, PNG or WebP.</p>
        </Sec>

        <Sec id="pricing" n={3} title="Wholesale pricing" sub="Your price per unit in US dollars, before our commission. Discounts for bigger orders encourage bigger orders." ok={checks[2][1]}>
          <div className="space-y-3">
            <div className="hidden grid-cols-[1fr_1fr_80px_36px] gap-2 text-xs font-semibold uppercase tracking-wider text-muted sm:grid"><span>Order quantity from</span><span>Price per unit (USD)</span><span>Discount</span><span /></div>
            {tiers.map((t, i) => { const off = i > 0 && base > 0 && num(t.price) > 0 ? Math.round((1 - num(t.price) / base) * 100) : 0; return (
              <div key={i} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[1fr_1fr_80px_36px]">
                <div><span className="label sm:hidden">{i === 0 ? 'Minimum order (MOQ)' : 'Quantity from'}</span><input aria-label={i === 0 ? 'Minimum order quantity' : `Tier ${i + 1} quantity`} type="number" min={1} value={t.qty} onChange={e => setTier(i, 'qty', e.target.value)} className="input" />{i === 0 && <p className="hint">This is your minimum order (MOQ).</p>}</div>
                <div><span className="label sm:hidden">Price per unit</span><input aria-label={`Tier ${i + 1} price per unit`} type="number" step="0.01" min={0} value={t.price} onChange={e => setTier(i, 'price', e.target.value)} className="input" placeholder="6.20" /></div>
                <span className="text-sm text-muted">{i === 0 ? 'Base price' : off > 0 ? `${off}% off` : '—'}</span>
                {i > 0 ? <button type="button" aria-label="Remove tier" onClick={() => setTiers(tiers.filter((_, j) => j !== i))} className="rounded-full p-2 text-muted hover:bg-sand"><Trash2 size={16} /></button> : <span />}
              </div>); })}
            <div className="flex flex-wrap gap-2 pt-1">{tiers.length < 5 && <button type="button" className="btn-outline btn-sm" onClick={() => setTiers([...tiers, { qty: String(Math.max(moq, num(tiers[tiers.length - 1].qty)) * 2), price: '' }])}><Plus size={14} /> Add price tier</button>}<button type="button" className="btn-outline btn-sm" disabled={!(base > 0)} onClick={suggest}>Suggest volume discounts</button></div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Suggested retail price (USD)" hint="What a shop would sell it for. Retailers normally need about 2× their cost."><input name="srp" type="number" step="0.01" min={0} value={srp} onChange={e => setSrp(e.target.value)} className="input" /></Field>
            <div className="self-end pb-1 text-sm">{mult > 0 && (mult >= 2 ? <p className="text-[#46532f]">✓ Retail is {mult.toFixed(1)}× your price. Healthy margin for retailers.</p> : mult >= 1.25 ? <p className="text-[#8a5f0c]">Retail is only {mult.toFixed(1)}× your price. Retailers usually want 2×.</p> : <p className="text-clay-dark">Your wholesale price must be at most 80% of retail.</p>)}</div>
            <Field label="Sold in packs of" hint="1 = sold by the piece. Use 6 if you only sell in sixes: orders will go up in sixes."><input name="caseSize" type="number" min={1} value={caseSize} onChange={e => setCaseSize(e.target.value)} className="input" /></Field>
            <div className="flex flex-col justify-end gap-2 text-sm"><label className="flex items-center gap-2"><input type="checkbox" name="sampleAvailable" checked={sampleOn} onChange={e => setSampleOn(e.target.checked)} className="accent-[#B5543A]" /> Offer a sample before a bulk order</label>{sampleOn && <input name="samplePrice" type="number" step="0.01" min={0} value={samplePrice} onChange={e => setSamplePrice(e.target.value)} className="input" placeholder="Sample price (USD)" aria-label="Sample price" />}</div>
          </div>
        </Sec>

        <Sec id="options" n={4} title="Options and customisation" sub="Colours, sizes or designs, and whether buyers can ask for changes. Skip if there are none." ok={checks[3][1]}>
          <div className="space-y-4">
            {groups.map((g, gi) => (<div key={gi} className="rounded-xl border border-sand p-3"><div className="flex items-center gap-2"><input aria-label="Option name" value={g.name} onChange={e => setGroups(groups.map((x, j) => (j === gi ? { ...x, name: e.target.value } : x)))} className="input !py-1.5 sm:max-w-[200px]" placeholder="Colour, Size…" /><button type="button" aria-label="Remove option" onClick={() => setGroups(groups.filter((_, j) => j !== gi))} className="rounded-full p-2 text-muted hover:bg-sand"><Trash2 size={16} /></button></div>
              <div className="mt-2"><ChipInput items={g.values} setItems={v => setGroups(groups.map((x, j) => (j === gi ? { ...x, values: v } : x)))} max={30} placeholder="Type a value, press Enter (e.g. Indigo)" /></div></div>))}
            <div className="flex flex-wrap items-center gap-2 text-sm">{groups.length < 3 && ['Colour', 'Size', 'Design', 'Material'].filter(x => !groups.some(g => g.name === x)).map(x => <button key={x} type="button" className="btn-outline btn-sm" onClick={() => setGroups([...groups, { name: x, values: [] }])}><Plus size={14} /> {x}</button>)}</div>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="customizable" checked={custom} onChange={e => setCustom(e.target.checked)} className="mt-0.5 accent-[#B5543A]" /><span><b>Customisable</b><br /><span className="text-muted">Buyers can request custom colours, sizes, logos or packaging.</span></span></label>
            {custom && <Field label="What can be customised?" hint="Include any extra minimum quantity or time."><textarea name="customNotes" value={customNotes} onChange={e => setCustomNotes(e.target.value)} className="input" placeholder="e.g. Custom colours and brand label. Minimum 100 pieces, +10 days." /></Field>}
          </div>
        </Sec>

        <Sec id="details" n={5} title="Product details" sub="The facts a buyer checks before ordering." ok={checks[4][1]}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Materials" className="sm:col-span-2"><input name="materials" value={materials} onChange={e => setMaterials(e.target.value)} className="input" placeholder="100% cotton, natural indigo dye" /></Field>
            <Field label="Product size: length × breadth × height (cm)" className="sm:col-span-2" hint="Measure one finished piece, without packing. Required, because buyers and our shipping team need it."><div className="grid grid-cols-3 gap-2">
              <input name="lengthCm" type="number" step="0.1" min={0} value={len} onChange={e => setLen(e.target.value)} className="input" placeholder="Length" aria-label="Length in cm" />
              <input name="widthCm" type="number" step="0.1" min={0} value={wid} onChange={e => setWid(e.target.value)} className="input" placeholder="Breadth" aria-label="Breadth in cm" />
              <input name="heightCm" type="number" step="0.1" min={0} value={hei} onChange={e => setHei(e.target.value)} className="input" placeholder="Height" aria-label="Height in cm" /></div></Field>
            <Field label="Weight of one unit (grams)" hint="Required. 1 kg = 1000 g."><input name="weightGrams" type="number" min={0} value={weight} onChange={e => setWeight(e.target.value)} className="input" /></Field>
            <Field label="Packed weight per unit (grams)" hint="Optional: weight including its packaging."><input name="packWeightG" type="number" min={0} value={pwt} onChange={e => setPwt(e.target.value)} className="input" /></Field>
            <Field label="Packed size per unit: L × B × H (cm)" className="sm:col-span-2" hint="Optional: size of the packed piece or carton, used to work out shipping cost."><div className="grid grid-cols-3 gap-2">
              <input name="packLengthCm" type="number" step="0.1" min={0} value={pl} onChange={e => setPl(e.target.value)} className="input" placeholder="Length" aria-label="Packed length in cm" />
              <input name="packWidthCm" type="number" step="0.1" min={0} value={pw} onChange={e => setPw(e.target.value)} className="input" placeholder="Breadth" aria-label="Packed breadth in cm" />
              <input name="packHeightCm" type="number" step="0.1" min={0} value={ph} onChange={e => setPh(e.target.value)} className="input" placeholder="Height" aria-label="Packed height in cm" /></div></Field>
            <Field label="Care instructions"><input name="care" value={care} onChange={e => setCare(e.target.value)} className="input" placeholder="Hand wash cold, dry in shade" /></Field>
            <Field label="Packaging"><input name="packaging" value={packaging} onChange={e => setPackaging(e.target.value)} className="input" placeholder="Individually poly-bagged, 12 per carton" /></Field>
            <Field label="How it is made" className="sm:col-span-2" hint="A few lines about the technique and the people. Buyers love this."><textarea name="process" value={process} onChange={e => setProcess(e.target.value)} className="input" /></Field>
          </div>
        </Sec>

        <Sec id="shipping" n={6} title="Timing and export" sub="So we can promise delivery dates and clear customs." ok={checks[5][1]}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-start gap-2 text-sm sm:col-span-2"><input type="checkbox" name="madeToOrder" checked={mto} onChange={e => setMto(e.target.checked)} className="mt-0.5 accent-[#B5543A]" /><span><b>Made to order</b><br /><span className="text-muted">Not kept in stock. You make it after the order.</span></span></label>
            <Field label="Processing time (days)" hint="Days from confirmed order until you hand it to us."><input name="leadTimeDays" type="number" min={1} value={lead} onChange={e => setLead(e.target.value)} className="input" /></Field>
            <Field label="Your SKU (optional)"><input name="sku" value={sku} onChange={e => setSku(e.target.value)} className="input" placeholder="CUSH-IND-16" /></Field>
            <Field label="HS code (optional)" className="sm:col-span-2" hint="The customs tariff code, if you know it. We can fill it in for you if not."><input name="hsCode" value={hs} onChange={e => setHs(e.target.value)} className="input" placeholder="6304 91" /></Field>
          </div>
        </Sec>

        {admin && <Sec id="admin" n={8} title="Admin settings" sub="Visible to Solomon Bharat staff only.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Our cost price (USD), curated only" hint="Used to compute your margin."><input name="costPrice" type="number" step="0.01" defaultValue={p.costPrice ?? ''} className="input" /></Field>
            <Field label="Agent discount % (blank = default)"><input name="agentDiscount" type="number" step="0.5" defaultValue={p.agentDiscount ?? ''} className="input" /></Field>
            <Field label="Belongs to"><select name="sellerId" defaultValue={p.sellerId} className="input"><option value="">Solomon Bharat (curated)</option>{sellers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
            <Field label="Status"><select name="status" defaultValue={p.status || 'LIVE'} className="input">{['LIVE', 'DRAFT', 'PENDING_REVIEW', 'REJECTED', 'ARCHIVED'].map(s => <option key={s}>{s}</option>)}</select></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={p.featured} className="accent-[#B5543A]" /> Featured on home</label>
          </div></Sec>}

        <section id="review" className="card-pad scroll-mt-24">
          <h2 className="text-xl">Review and submit</h2>
          {problems.length > 0 && !admin ? <p className="mt-2 text-sm text-muted">Before you can submit for review, add: <b className="text-ink">{problems.join(', ')}</b>.{canDraft && ' You can save a draft and finish later.'}</p> : <p className="mt-2 text-sm text-[#46532f]">✓ Everything needed is filled in.{!admin && ' Our team reviews every product before it goes live.'}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            {canDraft && !admin && <button name="intent" value="draft" formNoValidate className="btn-outline">Save draft</button>}
            <button name="intent" value="submit" disabled={!admin && problems.length > 0} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">{admin ? 'Save product' : p.id && !canDraft ? 'Submit changes for review' : 'Submit for review'}</button>
          </div>
          {!admin && p.id && !canDraft && <p className="mt-2 text-right text-xs text-muted">Changes to a product are reviewed again before they appear.</p>}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden"><p className="px-4 pt-3 text-[11px] font-bold uppercase tracking-wider text-muted">How buyers will see it</p>
          <div className="m-3 overflow-hidden rounded-xl border border-sand">{images[0] ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={images[0]} alt="Cover preview" className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center bg-sand/40 text-sm text-muted">Cover photo</div>}
            <div className="p-3"><p className="line-clamp-2 text-sm font-semibold">{name || 'Your product name'}</p><p className="mt-0.5 text-xs text-muted">{[stateName, artName].filter(Boolean).join(' · ') || 'State · Craft'}</p><p className="mt-2 text-sm"><b>{base > 0 ? usd(base) : '$0.00'}</b> <span className="text-muted">/ unit · MOQ {moq}{cs > 1 ? ` · packs of ${cs}` : ''}</span></p></div></div></div>
        {base > 0 && commission && <div className="card-pad text-sm"><p className="text-[11px] font-bold uppercase tracking-wider text-muted">What you receive per unit</p>
          <dl className="mt-2 space-y-1.5"><div className="flex justify-between"><dt className="text-muted">Buyer pays you</dt><dd>{usd(base)}</dd></div><div className="flex justify-between"><dt className="text-muted">New buyer ({commission.first}% fee)</dt><dd className="font-semibold">{usd(net(commission.first))}</dd></div><div className="flex justify-between"><dt className="text-muted">Repeat buyer ({commission.repeat}% fee)</dt><dd className="font-semibold">{usd(net(commission.repeat))}</dd></div><div className="flex justify-between"><dt className="text-muted">Buyer you brought (0%)</dt><dd className="font-semibold text-[#46532f]">{usd(base)}</dd></div></dl>
          <p className="mt-2 text-xs text-muted">At {moq} units, a new buyer order pays you {usd(net(commission.first) * moq)}.</p></div>}
        <div className="card-pad text-sm"><div className="flex items-center justify-between"><p className="text-[11px] font-bold uppercase tracking-wider text-muted">Listing strength</p><b>{score}%</b></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-sage" style={{ width: `${score}%` }} /></div><p className="mt-2 text-xs text-muted">Complete listings with good photos and details get found and ordered more.</p></div>
      </aside>
    </form>);
}
