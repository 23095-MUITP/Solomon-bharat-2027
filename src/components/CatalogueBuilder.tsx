'use client';
import { useMemo, useState } from 'react';
import { createCatalogue } from '@/app/actions/portal';
import { Field } from './ui';

type P = { id: string; name: string; cat: string; state: string; agentPrice: number; moq: number };
export function CatalogueBuilder({ products, defaultMarkup, error }: { products: P[]; defaultMarkup: number; error?: string }) {
  const [sel, setSel] = useState<Set<string>>(new Set()); const [markup, setMarkup] = useState(defaultMarkup); const [q, setQ] = useState(''); const [cat, setCat] = useState('All');
  const cats = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.cat)))], [products]);
  const shown = products.filter(p => (cat === 'All' || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const toggle = (id: string) => setSel(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const resale = (p: P) => (p.agentPrice * (1 + markup / 100)).toFixed(2);
  return (
    <form action={createCatalogue} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div>
        {error && <p className="mb-4 rounded-xl border border-clay/40 bg-clay/10 px-4 py-3 text-sm text-clay-dark">{error}</p>}
        <div className="mb-4 flex flex-wrap gap-2"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products…" className="input !w-60" />{cats.map(c => <button type="button" key={c} onClick={() => setCat(c)} className={`rounded-full border px-3.5 py-1.5 text-sm ${cat === c ? 'border-ink bg-ink text-paper' : 'border-sand bg-paper'}`}>{c}</button>)}</div>
        <div className="grid gap-2.5 sm:grid-cols-2">{shown.map(p => (
          <label key={p.id} className={`flex cursor-pointer gap-3 rounded-2xl border p-3.5 transition ${sel.has(p.id) ? 'border-clay bg-clay/8' : 'border-sand bg-paper hover:border-ink/30'}`}>
            <input type="checkbox" name="productIds" value={p.id} checked={sel.has(p.id)} onChange={() => toggle(p.id)} className="mt-1 h-4 w-4 accent-[#B5543A]" />
            <div className="min-w-0 flex-1"><p className="font-display text-[15px] leading-snug">{p.name}</p><p className="text-[11px] uppercase tracking-wide text-muted">{p.state} · MOQ {p.moq}</p>
              <p className="mt-1.5 text-xs text-muted">Your rate <b className="text-ink">${p.agentPrice.toFixed(2)}</b> → resale <b className="text-clay">${resale(p)}</b></p></div></label>))}</div>
      </div>
      <aside className="card stitch h-fit space-y-3.5 p-5 lg:sticky lg:top-6">
        <h3 className="text-xl">Your catalogue</h3><p className="text-sm text-muted"><b className="text-ink">{sel.size}</b> products selected</p>
        <Field label="Who is this quotation for?"><input name="clientName" className="input" placeholder="Contact name" /></Field><Field label="Client company"><input name="clientCompany" className="input" /></Field><Field label="Catalogue title"><input name="title" className="input" placeholder="Autumn gifting range" /></Field>
        <Field label="Your markup %" hint="Added on top of your agent rate. The PDF shows only the resale price."><input name="markup" type="number" step="1" value={markup} onChange={e => setMarkup(Number(e.target.value))} className="input" /></Field>
        <Field label="Note on the cover (optional)"><textarea name="note" className="input" placeholder="Prices valid for 30 days. Delivery 4–5 weeks." /></Field>
        <button className="btn-primary w-full" disabled={!sel.size}>Create catalogue</button>
      </aside>
    </form>);
}
