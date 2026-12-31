import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { viewer } from '@/lib/viewer';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { Empty } from '@/components/ui';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const x = await db.artForm.findUnique({ where: { slug: params.slug } }); if (!x) return {};
  return { title: `${x.name} wholesale handmade products`, description: `Wholesale ${x.name} products from India — ${x.blurb ?? 'made by skilled artisans'}. Low MOQs, shipped duty-paid worldwide.` };
}
export default async function ArtPage({ params }: { params: { slug: string } }) {
  const { kind } = await viewer(); const a = await db.artForm.findUnique({ where: { slug: params.slug } }); if (!a) notFound();
  const products = await db.product.findMany({ where: { artFormId: a.id, status: 'LIVE' }, include: productInclude });
  return (<div className="container-x py-10"><p className="eyebrow">{a.gi ? 'GI-tagged craft' : 'Art form'}</p><h1 className="text-4xl md:text-5xl">{a.name}</h1><p className="mt-2 max-w-2xl text-muted">{a.blurb}</p>
    <div className="mt-8">{products.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{products.map(p => <ProductCard key={p.id} p={p} viewer={kind} />)}</div> : <Empty text="Coming soon." cta={<Link href="/rfq/new" className="btn-primary btn-sm">Request {a.name} products</Link>} />}</div></div>);
}
