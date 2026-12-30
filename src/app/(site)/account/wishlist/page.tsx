import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { PageHeader, Empty } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Wishlist() {
  const u = (await getUser())!; const items = await db.wishlist.findMany({ where: { userId: u.id }, include: { product: { include: productInclude } } });
  return (<><PageHeader title="Saved products" />{items.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map(i => <ProductCard key={i.id} p={i.product} viewer="BUYER" />)}</div> : <Empty text="Nothing saved yet." />}</>);
}
