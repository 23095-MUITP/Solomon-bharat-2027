import Link from 'next/link';
import { db } from '@/lib/db';
import { Art, ProductImage } from '@/components/Art';
import { getTiles } from '@/lib/tiles';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop by art form' };
export default async function ArtForms() {
  const tiles = await getTiles();
  const arts = await db.artForm.findMany({ include: { _count: { select: { products: { where: { status: 'LIVE' } } } } }, orderBy: { name: 'asc' } });
  return (<div className="container-x py-10"><p className="eyebrow">Living traditions</p><h1 className="text-4xl md:text-5xl">Craft by technique</h1><p className="mt-3 max-w-2xl text-muted">Block printing, blue pottery, dhokra, kantha — many carry a Geographical Indication (GI) tag that certifies where and how they are made.</p>
    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{arts.map(a => <Link key={a.id} href={`/art-form/${a.slug}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"><div className="aspect-[4/3] overflow-hidden"><div className="h-full transition duration-500 group-hover:scale-105"><ProductImage src={tiles.art[a.slug]} seed={a.slug} hue={a.hue} alt={a.name} className="h-full w-full" /></div></div><div className="p-4"><div className="flex items-center gap-2"><h2 className="text-lg">{a.name}</h2>{a.gi && <span className="badge-turmeric !py-0 text-[10px]">GI</span>}</div><p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-clay">{a._count.products} products</p></div></Link>)}</div></div>);
}
