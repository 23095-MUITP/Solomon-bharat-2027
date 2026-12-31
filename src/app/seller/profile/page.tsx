import { requireRole } from '@/lib/auth';
import { saveBrandProfile } from '@/app/actions/portal';
import { ImageInput } from '@/components/ImageInput';
import { PageHeader, Card, Field, Notice } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function SellerProfilePage({ searchParams }: { searchParams: { saved?: string } }) {
  const u = await requireRole('SELLER'); const s = u.seller!; const b: any = s.bankDetails ?? {};
  return (<><PageHeader title="Brand profile" sub="Shown on your public brand page, plus private payout details." />{searchParams.saved && <Notice kind="ok">Saved.</Notice>}
    <form action={saveBrandProfile} className="grid gap-6 lg:grid-cols-2"><Card title="Public profile"><div className="grid gap-3"><Field label="Tagline"><input name="tagline" defaultValue={s.tagline ?? ''} className="input" /></Field><Field label="Your story"><textarea name="story" defaultValue={s.story ?? ''} className="input" /></Field><Field label="Logo URL"><ImageInput name="logoUrl" defaultValue={s.logoUrl ?? ''} /></Field><Field label="Cover image URL"><ImageInput name="coverUrl" defaultValue={s.coverUrl ?? ''} /></Field><Field label="Website"><input name="website" defaultValue={s.website ?? ''} className="input" /></Field><Field label="Instagram"><input name="instagram" defaultValue={s.instagram ?? ''} className="input" /></Field></div></Card>
      <Card title="Payout details (private)"><div className="grid gap-3"><Field label="Account holder name"><input name="accountName" defaultValue={b.accountName} className="input" /></Field><Field label="Bank"><input name="bank" defaultValue={b.bank} className="input" /></Field><Field label="Account number"><input name="accountNumber" defaultValue={b.accountNumber} className="input" /></Field><Field label="IFSC"><input name="ifsc" defaultValue={b.ifsc} className="input" /></Field><Field label="UPI ID (optional)"><input name="upi" defaultValue={b.upi} className="input" /></Field></div><button className="btn-primary mt-5">Save profile</button></Card></form></>);
}
