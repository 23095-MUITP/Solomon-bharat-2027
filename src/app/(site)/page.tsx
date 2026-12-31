import Link from 'next/link';
import { ArrowRight, Truck, ShieldCheck, Layers, Sparkles, Store, Users, FileText } from 'lucide-react';
import { db } from '@/lib/db';
import { Art, ProductImage } from '@/components/Art';
import { getTiles } from '@/lib/tiles';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { viewer } from '@/lib/viewer';
import { Motif } from '@/components/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: { absolute: 'Solomon Bharat — Wholesale Handmade Products from India (DDP)' }, alternates: { canonical: '/' } };
export default async function Home() {
  const { kind } = await viewer();
  const tiles = await getTiles();
  const [states, arts, featured, brands, counts] = await Promise.all([
    db.state.findMany({ include: { _count: { select: { products: { where: { status: 'LIVE' } } } } }, orderBy: { products: { _count: 'desc' } }, take: 8 }),
    db.artForm.findMany({ include: { _count: { select: { products: { where: { status: 'LIVE' } } } } }, orderBy: { products: { _count: 'desc' } }, take: 10 }),
    db.product.findMany({ where: { status: 'LIVE', featured: true }, include: productInclude, take: 8 }),
    db.sellerProfile.findMany({ where: { status: 'APPROVED' }, include: { state: true }, take: 6 }),
    Promise.all([db.product.count({ where: { status: 'LIVE' } }), db.state.count(), db.artForm.count()]),
  ]);
  return (<>
    {/* Hero */}
    <section className="relative overflow-hidden">
      <div className="container-x grid items-center gap-10 py-14 md:grid-cols-[1.15fr_1fr] md:py-20">
        <div>
          <p className="eyebrow mb-4">Wholesale · Handmade · Straight from India</p>
          <h1 className="text-[44px] leading-[1.04] md:text-[68px]">Stock your shelves with <span className="scribble italic">real craft</span>, from every state of India.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/75">Solomon Bharat brings independent retailers handmade products from verified artisans and heritage brands — low minimums, honest wholesale prices, and delivery to your door with duties already paid.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/shop" className="btn-primary">Browse wholesale <ArrowRight size={16} /></Link><Link href="/rfq/new" className="btn-outline">Can’t find it? Request a product</Link></div>
          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-sm">{counts[0] >= 10 && <div><dt className="text-muted">Products</dt><dd className="font-display text-2xl">{counts[0]}+</dd></div>}<div><dt className="text-muted">States</dt><dd className="font-display text-2xl">{counts[1]}</dd></div><div><dt className="text-muted">Art forms</dt><dd className="font-display text-2xl">{counts[2]}</dd></div></dl>
        </div>
        <div className="relative mx-auto grid w-full max-w-[520px] grid-cols-2 gap-4">
          {[['block-hero-1', 18, 'Rajasthan · Block print'], ['block-hero-2', 215, 'Jaipur · Blue pottery'], ['block-hero-3', 350, 'Kutch · Bandhani'], ['block-hero-4', 8, 'Bengal · Kantha']].map(([s, h, l], i) => (
            <div key={s as string} className={`stitch card h-fit overflow-hidden ${i % 2 ? 'mt-8' : ''}`}><div className="aspect-[4/5]"><ProductImage src={tiles.hero[i]} seed={s as string} hue={h as number} alt={l as string} className="h-full w-full" /></div><p className="px-3 py-2.5 text-xs font-semibold text-muted">{l}</p></div>))}
        </div>
      </div>
      <Motif />
    </section>
    {/* Trust */}
    <section className="container-x grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
      {[[Truck, 'Delivered duty-paid', 'DDP shipping — no customs surprises, the price you see is final.'], [Layers, 'Low minimums', 'Start with 6–12 pieces per style. Volume breaks as you grow.'], [ShieldCheck, 'Verified makers', 'Every brand is vetted. We inspect before anything ships.'], [Sparkles, 'Made-to-order & custom', 'Colours, sizes, private label — or request something new.']].map(([I, t, d]: any) => (
        <div key={t} className="flex gap-3"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-clay/10 text-clay"><I size={20} /></div><div><h2 className="text-base">{t}</h2><p className="mt-0.5 text-sm text-muted">{d}</p></div></div>))}
    </section>
    {/* States */}
    <section className="container-x py-12">
      <div className="mb-6 flex items-end justify-between"><div><p className="eyebrow">Explore India</p><h2 className="text-3xl md:text-4xl">Shop by state</h2></div><Link href="/states" className="link text-sm">All states →</Link></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{states.map(s => (
        <Link key={s.id} href={`/state/${s.slug}`} className="group card stitch overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"><div className="aspect-[4/5] overflow-hidden"><div className="h-full w-full transition duration-500 group-hover:scale-105"><ProductImage src={tiles.state[s.slug]} seed={s.slug} hue={s.hue} alt={s.name} className="h-full w-full" /></div></div>
          <div className="p-4"><h2 className="text-lg">{s.name}</h2><p className="mt-0.5 line-clamp-2 text-xs text-muted">{s.blurb}</p><p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-clay">{s._count.products} products</p></div></Link>))}</div>
    </section>
    {/* Art forms */}
    <section className="bg-paper/70 py-12 border-y border-sand"><div className="container-x">
      <div className="mb-6 flex items-end justify-between"><div><p className="eyebrow">Living traditions</p><h2 className="text-3xl md:text-4xl">Shop by art form</h2></div><Link href="/art-forms" className="link text-sm">All art forms →</Link></div>
      <div className="flex flex-wrap gap-2.5">{arts.map(a => <Link key={a.id} href={`/art-form/${a.slug}`} className="flex items-center gap-2 rounded-full border border-sand bg-linen px-4 py-2.5 text-sm font-medium transition hover:border-clay hover:bg-paper"><span className="h-3 w-3 rounded-full" style={{ background: `hsl(${a.hue} 45% 42%)` }} />{a.name}{a.gi && <span className="badge-turmeric !py-0 text-[10px]">GI</span>}<span className="text-xs text-muted">{a._count.products}</span></Link>)}</div>
    </div></section>
    {/* Featured */}
    <section className="container-x py-14">
      <div className="mb-6 flex items-end justify-between"><div><p className="eyebrow">Hand-picked by us</p><h2 className="text-3xl md:text-4xl">Curated this season</h2></div><Link href="/shop" className="link text-sm">Shop all →</Link></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map(p => <ProductCard key={p.id} p={p} viewer={kind} />)}</div>
    </section>
    {/* How it works */}
    <section className="container-x pb-6"><div className="card stitch grid gap-8 p-8 md:grid-cols-3 md:p-12">
      <div className="md:col-span-3"><p className="eyebrow">How it works</p><h2 className="text-3xl md:text-4xl">From a village workshop to your shelf</h2></div>
      {[['1', 'Sign up free', 'Create a wholesale account and unlock prices, MOQs and suggested retail prices.'], ['2', 'Order or request', 'Buy ready stock, order samples first, or send a request for something custom.'], ['3', 'We inspect & ship', 'Makers send to our hub, we quality-check, then ship door-to-door with duties paid.']].map(([n, t, d]) => (
        <div key={n}><div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-indigo font-display text-lg text-paper">{n}</div><h2 className="text-xl">{t}</h2><p className="mt-1.5 text-sm text-muted">{d}</p></div>))}
    </div></section>
    {/* Three doors */}
    <section className="container-x grid gap-5 py-12 md:grid-cols-3">
      {[[Store, 'For brands & makers', 'Reach international retailers. Free to list. Keep 100% on buyers you bring yourself.', '/sell', 'Apply to sell'], [Users, 'For agents', 'Resell Indian handmade to your B2B clients with branded PDF catalogues and your own markup.', '/agents', 'Become an agent'], [FileText, 'Need something specific?', 'Tell us the product, quantity and budget — we’ll source it from the right artisans.', '/rfq/new', 'Request a product']].map(([I, t, d, h, c]: any) => (
        <div key={t} className="card flex flex-col p-7"><I className="text-clay" size={26} /><h2 className="mt-4 text-2xl">{t}</h2><p className="mt-2 flex-1 text-sm text-muted">{d}</p><Link href={h} className="btn-indigo mt-5 w-fit">{c} <ArrowRight size={15} /></Link></div>))}
    </section>
    {brands.length > 0 && <section className="container-x pb-6"><div className="mb-5"><p className="eyebrow">Meet the makers</p><h2 className="text-3xl md:text-4xl">Brands on Solomon Bharat</h2></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{brands.map(b => <Link key={b.id} href={`/brand/${b.slug}`} className="card flex items-center gap-4 p-4 transition hover:shadow-lift"><div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-sand"><ProductImage src={b.logoUrl} seed={b.slug} alt={b.brandName} className="h-full w-full" /></div><div><h2 className="text-lg">{b.brandName}</h2><p className="text-xs text-muted">{b.city}{b.state ? `, ${b.state.name}` : ''}</p><p className="mt-1 line-clamp-1 text-xs text-ink/70">{b.makes}</p></div></Link>)}</div></section>}
  </>);
}
