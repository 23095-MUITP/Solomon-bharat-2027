import Link from 'next/link';
import { db } from '@/lib/db';
import { Art, ProductImage } from '@/components/Art';
import { getTiles } from '@/lib/tiles';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop by state' };
export default async function States() {
  const tiles = await getTiles();
  const states = await db.state.findMany({ include: { _count: { select: { products: { where: { status: 'LIVE' } } } } }, orderBy: { name: 'asc' } });
  const regions = [...new Set(states.map(s => s.region ?? 'Other'))];
  return (<div className="container-x py-10"><p className="eyebrow">Explore India</p><h1 className="text-4xl md:text-5xl">Every state, its own craft</h1><p className="mt-3 max-w-2xl text-muted">India’s crafts are tied to place — the clay, the water, the dye plants, the families. Browse by where it’s made.</p>
    {regions.map(r => <section key={r} className="mt-10"><h2 className="mb-4 text-2xl">{r}</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{states.filter(s => (s.region ?? 'Other') === r).map(s =>
      <Link key={s.id} href={`/state/${s.slug}`} className="group card stitch overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"><div className="aspect-[5/3] overflow-hidden"><div className="h-full transition duration-500 group-hover:scale-105"><ProductImage src={tiles.state[s.slug]} seed={s.slug} hue={s.hue} alt={s.name} className="h-full w-full" /></div></div><div className="p-4"><h3 className="text-lg">{s.name}</h3><p className="mt-0.5 line-clamp-2 text-xs text-muted">{s.blurb}</p><p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-clay">{s._count.products} products</p></div></Link>)}</div></section>)}</div>);
}
