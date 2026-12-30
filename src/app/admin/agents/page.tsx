import { db } from '@/lib/db';
import { setUserStatus } from '@/app/actions/admin';
import { PageHeader, Status } from '@/components/ui';
import { dateFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function AdminAgents() {
  const agents = await db.agentProfile.findMany({ include: { user: { include: { catalogues: { select: { id: true } } } } }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="Agents" sub="Resellers who build catalogues for their B2B clients." /><div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Agent</th><th>Company</th><th>Based in</th><th>Status</th><th>Catalogues</th><th>Joined</th><th /></tr></thead><tbody>{agents.map(a => <tr key={a.id}><td><b>{a.user.name}</b><br /><span className="text-xs text-muted">{a.user.email}</span></td><td>{a.companyName}</td><td>{a.basedIn}</td><td><Status s={a.status} /></td><td>{a.user.catalogues.length}</td><td>{dateFmt(a.createdAt)}</td><td><form action={setUserStatus}><input type="hidden" name="id" value={a.userId} /><input type="hidden" name="status" value={a.user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'} /><button className="btn-ghost btn-sm">{a.user.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}</button></form></td></tr>)}</tbody></table></div></>);
}
