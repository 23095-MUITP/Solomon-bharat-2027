import { requireRole } from '@/lib/auth';
import { saveAgentSettings } from '@/app/actions/portal';
import { PageHeader, Card, Field, Notice } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function AgentSettings({ searchParams }: { searchParams: { saved?: string } }) {
  const u = await requireRole('AGENT'); const a = u.agent!;
  return (<><PageHeader title="Branding & settings" sub="Set up once — your logo and company name appear on every PDF catalogue." />{searchParams.saved && <Notice kind="ok">Saved.</Notice>}
    <Card className="max-w-2xl"><form action={saveAgentSettings} className="grid gap-4 sm:grid-cols-2"><Field label="Company name (on PDFs)" className="sm:col-span-2"><input name="companyName" defaultValue={a.companyName} className="input" /></Field><Field label="Logo link" hint="A public image URL (PNG or JPG). Upload to Google Drive/Dropbox/your site and paste the direct link." className="sm:col-span-2"><input name="logoUrl" defaultValue={a.logoUrl ?? ''} className="input" placeholder="https://…/logo.png" /></Field><Field label="Website (on PDFs)"><input name="website" defaultValue={a.website ?? ''} className="input" /></Field><Field label="Phone / WhatsApp (on PDFs)"><input name="phone" defaultValue={u.phone ?? ''} className="input" /></Field><Field label="Default markup %"><input name="defaultMarkup" type="number" step="1" defaultValue={a.defaultMarkup} className="input" /></Field><div className="sm:col-span-2"><button className="btn-primary">Save</button></div></form></Card></>);
}
