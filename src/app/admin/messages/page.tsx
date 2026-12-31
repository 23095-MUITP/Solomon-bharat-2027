import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { setMessageHandled } from '@/app/actions/admin';
import { Empty, PageHeader } from '@/components/ui';
import { dateTimeFmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Messages({ searchParams }: { searchParams: { all?: string } }) {
  await requireRole('ADMIN');
  const [msgs, done] = await Promise.all([db.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 200 }), db.setting.findMany({ where: { key: { startsWith: 'mh:' } } })]);
  const handled = new Set(done.map(d => d.key.slice(3))); const list = searchParams.all ? msgs : msgs.filter(m => !handled.has(m.id));
  return (<><PageHeader title="Messages" sub="Everything sent through the website’s contact form." actions={<a className="btn-outline btn-sm" href={searchParams.all ? '/admin/messages' : '/admin/messages?all=1'}>{searchParams.all ? 'Show open only' : 'Show handled too'}</a>} />
    {list.length ? <div className="space-y-3">{list.map(m => <div key={m.id} className="card p-5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{m.name} <a className="link font-normal" href={`mailto:${m.email}?subject=Re: your message to Solomon Bharat`}>{m.email}</a></p><span className="text-xs text-muted">{dateTimeFmt(m.createdAt)}</span></div><p className="mt-2 whitespace-pre-wrap text-sm text-ink/85">{m.message}</p>
      <div className="mt-3 flex gap-2"><a className="btn-primary btn-sm" href={`mailto:${m.email}?subject=Re: your message to Solomon Bharat`}>Reply by email</a>{!handled.has(m.id) && <form action={setMessageHandled}><input type="hidden" name="id" value={m.id} /><button className="btn-outline btn-sm">Mark handled</button></form>}</div></div>)}</div> : <Empty text="No open messages. 🎉" />}</>);
}
