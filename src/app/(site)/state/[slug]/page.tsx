import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { viewer } from '@/lib/viewer';
import { Art, ProductImage } from '@/components/Art';
import { getTiles } from '@/lib/tiles';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { Empty } from '@/components/ui';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const x = await db.state.findUnique({ where: { slug: params.slug } }); if (!x) return {};
  return { title: `${x.name} wholesale handmade products`, description: `Wholesale handmade crafts from ${x.name} — ${x.blurb ?? 'sourced directly from artisans'}. Low MOQs, shipped duty-paid worldwide.` };
}
export default async function StatePage({ params }: { params: { slug: string } }) {
  const { kind } = await viewer();
  const s = await db.state.findUnique({ where: { slug: params.slug } }); if (!s) notFound();
  const tiles = await getTiles();
  const [products, arts, brands] = await Promise.all([db.product.findMany({ where: { stateId: s.id, status: 'LIVE' }, include: productInclude }), db.artForm.findMany({ where: { products: { some: { stateId: s.id, status: 'LIVE' } } } }), db.sellerProfile.findMany({ where: { stateId: s.id, status: 'APPROVED' } })]);
  return (<div><div className="relative h-56 overflow-hidden border-b border-sand md:h-72"><ProductImage src={tiles.state[s.slug]} seed={s.slug} hue={s.hue} alt={s.name} className="h-full w-full" /><div className="absolute inset-0 bg-gradient-to-t from-linen via-linen/40 to-transparent" /><div className="container-x absolute inset-x-0 bottom-6 left-0 right-0 mx-auto"><p className="eyebrow">{s.region} India</p><h1 className="text-4xl md:text-6xl">{s.name}</h1><p className="mt-2 max-w-2xl text-ink/75">{s.blurb}</p></div></div>
    <div className="container-x py-10">
      {arts.length > 0 && <div className="mb-6 flex flex-wrap gap-2">{arts.map(a => <Link key={a.id} href={`/art-form/${a.slug}`} className="badge-clay !px-3 !py-1.5 text-xs">{a.name}</Link>)}</div>}
      {brands.length > 0 && <p className="mb-6 text-sm text-muted">Brands from here: {brands.map((b, i) => <span key={b.id}><Link href={`/brand/${b.slug}`} className="link">{b.brandName}</Link>{i < brands.length - 1 ? ', ' : ''}</span>)}</p>}
      {products.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{products.map(p => <ProductCard key={p.id} p={p} viewer={kind} />)}</div> : <Empty text={`We’re curating ${s.name} right now.`} cta={<Link href="/rfq/new" className="btn-primary btn-sm">Request something from {s.name}</Link>} />}
    </div></div>);
}
