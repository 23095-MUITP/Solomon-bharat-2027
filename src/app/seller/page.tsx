import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { getSellerStats } from '@/lib/metrics';
import { PageHeader, Stat, Card, Notice } from '@/components/ui';
import { ReplyForm } from '@/components/ReplyForm';
import { SellerChecklist } from '@/components/SellerChecklist';
import { origin } from '@/lib/tokens';
import { usd } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function SellerHome() {
  const u = await requireRole('SELLER'); const s = u.seller!;
  if (s.status !== 'APPROVED') return (<><PageHeader eyebrow="Application" title={s.status === 'REJECTED' ? 'Application not approved' : 'Application under review'} /><Notice kind={s.status === 'REJECTED' ? 'error' : 'info'}>{s.status === 'APPLIED' && 'Thank you! Our team is reviewing your application and will reply within 3 working days. You’ll get an email and WhatsApp message.'}{s.status === 'MORE_INFO' && `We need a little more information: ${s.adminNotes ?? ''}. Reply below and we’ll update your application.`}{s.status === 'REJECTED' && `We’re unable to onboard this brand right now. ${s.adminNotes ?? ''}`}</Notice>{s.status === 'MORE_INFO' && <ReplyForm />}</>);
  const st = await getSellerStats(s.id); const live = st.products.find(p => p.status === 'LIVE')?._count ?? 0; const pending = st.products.find(p => p.status === 'PENDING_REVIEW')?._count ?? 0;
  const link = `${origin()}/r/${s.referralCode}`;
  return (<><PageHeader eyebrow="Brand portal" title={s.brandName} sub="Your sales, orders and requests at a glance." actions={<Link href="/seller/products/new" className="btn-primary">+ Add product</Link>} />
    <SellerChecklist seller={s} />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Paid orders" value={String(st.orders)} /><Stat label="Gross sales" value={usd(st.gross, 0)} tone="sage" /><Stat label="Your earnings (net)" value={usd(st.net, 0)} sub={`fees ${usd(st.fees, 0)}`} tone="indigo" /><Stat label="Payout pending" value={usd(st.payoutDue, 0)} tone="turmeric" /><Stat label="Live products" value={String(live)} sub={pending ? `${pending} in review` : undefined} /><Stat label="To dispatch" value={String(st.pendingShip)} tone="clay" /><Stat label="Product views (30d)" value={String(st.views)} tone="indigo" /><Stat label="Requests waiting" value={String(st.rfq)} tone="sage" /></div>
    <Card title="Bring your own buyers — keep 100%" className="mt-6"><p className="text-sm text-muted">Share this link with your existing B2B customers. When they sign up through it, <b className="text-ink">every order they place with you has 0% commission — forever.</b> If they buy from other brands, we earn there. They become part of the Solomon Bharat network.</p><div className="mt-3 flex flex-wrap items-center gap-2"><code className="select-all rounded-lg bg-sand/60 px-3 py-2 text-sm">{link}</code></div><p className="mt-2 text-xs text-muted">Others (first order from a new buyer from our network): {s.commissionFirst}% · repeat orders: {s.commissionRepeat}%. Buyers you referred so far: <b>{st.refBuyers}</b>.</p></Card></>);
}
