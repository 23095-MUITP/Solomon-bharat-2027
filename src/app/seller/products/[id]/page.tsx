import { notFound } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { ProductForm } from '@/components/ProductForm';
import { saveSellerProduct } from '@/app/actions/portal';
import { PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function EditSellerProduct({ params, searchParams }: { params: { id: string }; searchParams: { error?: string; saved?: string } }) {
  const u = await requireRole('SELLER'); const p = params.id === 'new' ? null : await db.product.findFirst({ where: { id: params.id, sellerId: u.seller!.id }, include: { tiers: true, variants: true } }); if (params.id !== 'new' && !p) notFound();
  return (<><PageHeader title={p ? 'Edit product' : 'Add a product'} sub="Follow the steps below. You can save a draft at any time and finish later." /><ProductForm action={saveSellerProduct} product={p} error={searchParams.error} saved={!!searchParams.saved} commission={{ first: u.seller!.commissionFirst, repeat: u.seller!.commissionRepeat }} /></>);
}
