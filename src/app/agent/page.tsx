import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { ReplyForm } from '@/components/ReplyForm';
import { PageHeader, Notice, Stat, Card } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function AgentHome() {
  const u = await requireRole('AGENT'); const a = u.agent!;
  if (a.status !== 'APPROVED') return (<><PageHeader eyebrow="Application" title={a.status === 'REJECTED' ? 'Application not approved' : 'Application under review'} /><Notice kind={a.status === 'REJECTED' ? 'error' : 'info'}>{a.status === 'APPLIED' && 'Thanks for applying! We review every agent personally and will reply within 3 working days.'}{a.status === 'MORE_INFO' && `We need more information: ${a.adminNotes ?? ''}. Reply below and we’ll review again.`}{a.status === 'REJECTED' && `We’re unable to approve your agent account right now. ${a.adminNotes ?? ''}`}</Notice>{a.status === 'MORE_INFO' && <ReplyForm />}</>);
  const cats = await db.catalogue.count({ where: { agentId: u.id } });
  return (<><PageHeader eyebrow="Agent portal" title={`Welcome, ${u.name.split(' ')[0]}`} sub="Build branded catalogues with your own markup, then send them to your clients." actions={<Link href="/agent/catalogues/new" className="btn-primary">+ New catalogue</Link>} />
    <div className="grid gap-4 sm:grid-cols-3"><Stat label="Catalogues created" value={String(cats)} /><Stat label="Default markup" value={`${a.defaultMarkup}%`} tone="sage" /><Stat label="Your agent rate" value="Exclusive" sub="shown on every product" tone="indigo" /></div>
    <Card title="How it works" className="mt-6"><ol className="list-decimal space-y-2 pl-5 text-sm text-ink/80"><li>Set your logo and company name once in <Link href="/agent/settings" className="link">Branding &amp; settings</Link>.</li><li>Create a catalogue: tick products by category, add your client’s name, and set your markup.</li><li>Download the PDF — it shows <b>your</b> prices and branding, never our rates.</li><li>Clients who want to order directly can buy at wholesale on Solomon Bharat, or you can order for them at your agent rate.</li></ol></Card></>);
}
