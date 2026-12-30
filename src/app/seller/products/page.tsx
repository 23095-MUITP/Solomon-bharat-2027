import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { PageHeader, Status, Notice, Empty } from '@/components/ui';
import { usd } from '@/lib/utils';
import { lowestPrice } from '@/lib/pricing';
export const dynamic = 'force-dynamic';
export default async function SellerProducts({ searchParams }: { searchParams: { submitted?: string } }) {
  const u = await requireRole('SELLER'); const products = await db.product.findMany({ where: { sellerId: u.seller!.id }, include: { tiers: true }, orderBy: { updatedAt: 'desc' } });
  return (<><PageHeader title="My products" sub="New and edited products are reviewed by our team before going live (usually within 1–2 days)." actions={<Link href="/seller/products/new" className="btn-primary">+ Add product</Link>} />{searchParams.submitted && <Notice kind="ok">Submitted for review. We’ll notify you when it’s live.</Notice>}
    {products.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Product</th><th className="text-right">From</th><th>MOQ</th><th>Status</th><th /></tr></thead><tbody>{products.map(p => <tr key={p.id}><td><Link className="font-semibold hover:underline" href={`/seller/products/${p.id}`}>{p.name}</Link>{p.reviewNote && <p className="text-xs text-clay-dark">Note: {p.reviewNote}</p>}</td><td className="text-right">{p.tiers.length ? usd(lowestPrice(p.tiers)) : '—'}</td><td>{p.moq}</td><td><Status s={p.status} /></td><td className="text-right"><Link className="btn-outline btn-sm" href={`/seller/products/${p.id}`}>Edit</Link></td></tr>)}</tbody></table></div> : <Empty text="No products yet." cta={<Link href="/seller/products/new" className="btn-primary btn-sm">Add your first product</Link>} />}</>);
}
