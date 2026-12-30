import Link from 'next/link';
import { db } from '@/lib/db';
import { reviewProduct, deleteProduct, importProducts } from '@/app/actions/admin';
import { PageHeader, Card, Status, Notice, Tabs } from '@/components/ui';
import { usd } from '@/lib/utils';
import { lowestPrice } from '@/lib/pricing';
import { CSV_TEMPLATE } from '@/lib/productForm';
export const dynamic = 'force-dynamic';
export default async function AdminProducts({ searchParams }: { searchParams: { q?: string; status?: string; saved?: string; imported?: string; errors?: string } }) {
  const status = searchParams.status ?? 'ALL';
  const products = await db.product.findMany({ where: { ...(status !== 'ALL' ? { status: status as any } : {}), ...(searchParams.q ? { name: { contains: searchParams.q, mode: 'insensitive' } } : {}) }, include: { tiers: true, seller: true, state: true }, orderBy: { updatedAt: 'desc' }, take: 200 });
  const counts = await db.product.groupBy({ by: ['status'], _count: true });
  return (<><PageHeader title="Products" sub="Curated products you list yourself, plus brand submissions to review." actions={<><Link href="/admin/products/new" className="btn-primary">+ Add product</Link></>} />
    {searchParams.saved && <Notice kind="ok">Saved.</Notice>}{searchParams.imported && <Notice kind="ok">Imported {searchParams.imported} products.{searchParams.errors ? ` Issues: ${searchParams.errors}` : ''}</Notice>}
    <div className="mb-4 flex flex-wrap items-center gap-3"><Tabs tabs={[{ key: 'ALL', label: 'All' }, ...['PENDING_REVIEW', 'LIVE', 'DRAFT', 'REJECTED', 'ARCHIVED'].map(k => ({ key: k, label: `${k.replace('_', ' ').toLowerCase()} (${counts.find(c => c.status === k)?._count ?? 0})` }))]} current={status} base="/admin/products" />
      <form className="ml-auto"><input name="q" defaultValue={searchParams.q} placeholder="Search…" className="input w-56" /></form></div>
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Product</th><th>Owner</th><th>Origin</th><th className="text-right">From</th><th>MOQ</th><th>Status</th><th /></tr></thead><tbody>{products.map(p => <tr key={p.id}><td className="max-w-xs"><Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">{p.name}</Link></td><td>{p.seller?.brandName ?? <span className="badge-muted">Curated</span>}</td><td className="text-muted">{p.state?.name}</td><td className="text-right">{p.tiers.length ? usd(lowestPrice(p.tiers)) : '—'}</td><td>{p.moq}</td><td><Status s={p.status} /></td>
      <td className="whitespace-nowrap text-right">{p.status === 'PENDING_REVIEW' ? <form action={reviewProduct} className="inline-flex gap-1"><input type="hidden" name="id" value={p.id} /><input name="note" placeholder="Note" className="input !w-28 !py-1" /><button name="decision" value="approve" className="btn-primary btn-sm">Approve</button><button name="decision" value="reject" className="btn-outline btn-sm">Reject</button></form> : <form action={deleteProduct} className="inline"><input type="hidden" name="id" value={p.id} /><button className="btn-ghost btn-sm text-clay">Remove</button></form>}</td></tr>)}</tbody></table></div>
    <Card title="Bulk import from CSV" className="mt-8"><p className="mb-3 text-sm text-muted">Upload your product list as a CSV (export from Excel or Google Sheets). Missing states, art forms and categories are created automatically.</p>
      <form action={importProducts} className="flex flex-wrap items-center gap-3"><input type="file" name="file" accept=".csv,text/csv" className="input max-w-sm" /><button className="btn-primary btn-sm">Import</button><a className="link text-sm" href={`data:text/csv;charset=utf-8,${encodeURIComponent(CSV_TEMPLATE)}`} download="solomon-products-template.csv">Download template</a></form></Card></>);
}
