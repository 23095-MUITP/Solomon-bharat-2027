import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { ProductForm } from '@/components/ProductForm';
import { saveCuratedProduct } from '@/app/actions/admin';
import { PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function EditProduct({ params, searchParams }: { params: { id: string }; searchParams: { error?: string } }) {
  const p = params.id === 'new' ? null : await db.product.findUnique({ where: { id: params.id }, include: { tiers: true, variants: true } }); if (params.id !== 'new' && !p) notFound();
  return (<><PageHeader title={p ? 'Edit product' : 'Add product'} sub={p?.slug ? `/product/${p.slug}` : undefined} /><ProductForm action={saveCuratedProduct} product={p} admin error={searchParams.error} /></>);
}
