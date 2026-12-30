import { db } from '@/lib/db';
import { PageHeader } from '@/components/ui';
import { dateTimeFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Audit() {
  const logs = await db.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 200 }); const users = await db.user.findMany({ where: { id: { in: logs.map(l => l.actorId).filter(Boolean) as string[] } }, select: { id: true, name: true } }); const nm = new Map(users.map(u => [u.id, u.name]));
  return (<><PageHeader title="Audit log" sub="Who changed what, and when." /><div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Record</th></tr></thead><tbody>{logs.map(l => <tr key={l.id}><td className="whitespace-nowrap">{dateTimeFmt(l.createdAt)}</td><td>{l.actorId ? nm.get(l.actorId) ?? l.actorId : 'system'}</td><td className="font-mono text-xs">{l.action}</td><td className="text-xs text-muted">{l.entity} {l.entityId}</td></tr>)}</tbody></table></div></>);
}
