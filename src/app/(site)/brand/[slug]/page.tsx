import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { viewer } from '@/lib/viewer';
import { ProductImage } from '@/components/Art';
import { ProductCard, productInclude } from '@/components/ProductCard';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const x = await db.sellerProfile.findUnique({ where: { slug: params.slug } }); if (!x || x.status !== 'APPROVED') return {};
  return { title: `${x.brandName} — wholesale handmade from India`, description: (x.tagline ?? x.story ?? `${x.brandName} on Solomon Bharat: handmade wholesale from verified Indian makers, shipped duty-paid.`).slice(0, 155) };
}
export default async function BrandPage({ params }: { params: { slug: string } }) {
  const { kind } = await viewer(); const b = await db.sellerProfile.findUnique({ where: { slug: params.slug }, include: { state: true } }); if (!b || b.status !== 'APPROVED') notFound();
  const products = await db.product.findMany({ where: { sellerId: b.id, status: 'LIVE' }, include: productInclude });
  return (<div><div className="h-44 overflow-hidden border-b border-sand"><ProductImage src={b.coverUrl} seed={b.slug} alt={b.brandName} className="h-full w-full" /></div>
    <div className="container-x -mt-10 pb-10"><div className="card stitch flex flex-wrap items-center gap-5 p-6"><div className="h-20 w-20 overflow-hidden rounded-full border border-sand"><ProductImage src={b.logoUrl} seed={b.slug} alt={b.brandName} className="h-full w-full" /></div><div className="flex-1"><p className="eyebrow">{b.city}{b.state ? `, ${b.state.name}` : ''}</p><h1 className="text-3xl md:text-4xl">{b.brandName}</h1><p className="mt-1 text-sm text-ink/75">{b.story ?? b.makes}</p></div>{b.exportsTo && <p className="text-xs text-muted">Exports to <b className="text-ink">{b.exportsTo}</b></p>}</div>
      <h2 className="mb-5 mt-10 text-2xl">Products</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{products.map(p => <ProductCard key={p.id} p={p} viewer={kind} />)}</div></div></div>);
}
