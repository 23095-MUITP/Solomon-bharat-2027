import { db } from '@/lib/db';
import { PageHeader, Status, Notice } from '@/components/ui';
import { dateTimeFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Outbox() {
  const msgs = await db.outbox.findMany({ orderBy: { createdAt: 'desc' }, take: 150 });
  return (<><PageHeader title="Outbox" sub="Every email and WhatsApp message the platform sends." />{!process.env.RESEND_API_KEY && <Notice>Email is not connected yet, so messages are only <b>logged</b> here. Add <code>RESEND_API_KEY</code> to send real emails. {!process.env.WHATSAPP_TOKEN && 'WhatsApp likewise needs WHATSAPP_TOKEN and WHATSAPP_PHONE_ID.'}</Notice>}
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>When</th><th>Channel</th><th>To</th><th>Message</th><th>Status</th></tr></thead><tbody>{msgs.map(m => <tr key={m.id}><td className="whitespace-nowrap">{dateTimeFmt(m.createdAt)}</td><td>{m.channel}</td><td>{m.toAddress}</td><td className="max-w-md"><b>{m.subject}</b><p className="line-clamp-2 text-muted">{m.body}</p></td><td><Status s={m.status} /></td></tr>)}</tbody></table></div></>);
}
