import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { deleteCatalogue } from '@/app/actions/portal';
import { PageHeader, Empty, Notice } from '@/components/ui';
import { dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Catalogues({ searchParams }: { searchParams: { created?: string } }) {
  const u = await requireRole('AGENT'); const list = await db.catalogue.findMany({ where: { agentId: u.id }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="My catalogues" actions={<Link href="/agent/catalogues/new" className="btn-primary">+ New catalogue</Link>} />{searchParams.created && <Notice kind="ok">Catalogue created. <a className="link font-semibold" href={`/api/catalogue/${searchParams.created}/pdf`}>Download the PDF →</a></Notice>}
    {list.length ? <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Title</th><th>Client</th><th>Products</th><th>Markup</th><th>Created</th><th /></tr></thead><tbody>{list.map(c => <tr key={c.id}><td className="font-semibold">{c.title}</td><td>{c.clientName}{c.clientCompany && <span className="text-muted"> · {c.clientCompany}</span>}</td><td>{(c.items as any[]).length}</td><td>{c.markupPercent}%</td><td>{dateFmt(c.createdAt)}</td><td className="whitespace-nowrap text-right"><a className="btn-primary btn-sm" href={`/api/catalogue/${c.id}/pdf`}>Download PDF</a> <form action={deleteCatalogue} className="inline"><input type="hidden" name="id" value={c.id} /><button className="btn-ghost btn-sm text-clay">Delete</button></form></td></tr>)}</tbody></table></div> : <Empty text="No catalogues yet." cta={<Link href="/agent/catalogues/new" className="btn-primary btn-sm">Create your first</Link>} />}</>);
}
