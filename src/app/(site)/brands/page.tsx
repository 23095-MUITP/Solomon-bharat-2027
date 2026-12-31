import Link from 'next/link';
import { db } from '@/lib/db';
import { ProductImage } from '@/components/Art';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Brands & makers' };
export default async function Brands() {
  const brands = await db.sellerProfile.findMany({ where: { status: 'APPROVED' }, include: { state: true, _count: { select: { products: { where: { status: 'LIVE' } } } } } });
  return (<div className="container-x py-10"><p className="eyebrow">Meet the makers</p><h1 className="text-4xl md:text-5xl">Brands on Solomon Bharat</h1>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{brands.map(b => <Link key={b.id} href={`/brand/${b.slug}`} className="card overflow-hidden transition hover:shadow-lift"><div className="h-32"><ProductImage src={b.coverUrl} seed={b.slug} alt={b.brandName} className="h-full w-full" /></div><div className="p-5"><h2 className="text-xl">{b.brandName}</h2><p className="text-xs text-muted">{b.city}{b.state ? `, ${b.state.name}` : ''} · {b._count.products} products</p><p className="mt-2 line-clamp-2 text-sm text-ink/75">{b.tagline ?? b.makes}</p></div></Link>)}</div></div>);
}
