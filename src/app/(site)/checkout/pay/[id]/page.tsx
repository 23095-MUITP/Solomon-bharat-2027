import { Inr } from '@/components/Inr';
import { notFound, redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { payTestMode } from '@/app/actions/commerce';
import { RazorpayButton } from '@/components/PayButtons';
import { Notice } from '@/components/ui';
import { usd } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Pay({ params }: { params: { id: string } }) {
  const u = await getUser(); if (!u) redirect('/login');
  const orders = await db.order.findMany({ where: { checkoutId: params.id, buyerId: u.id } }); if (!orders.length) notFound();
  if (orders.every(o => o.paymentStatus === 'PAID')) redirect(`/account/orders?paid=${params.id}`);
  const total = orders.reduce((a, o) => a + o.total, 0); const live = !!process.env.RAZORPAY_KEY_ID; const testOk = process.env.NODE_ENV !== 'production' || process.env.ALLOW_TEST_PAYMENTS === '1';
  return (<div className="container-x grid place-items-center py-14"><div className="card stitch w-full max-w-lg p-8"><p className="eyebrow">Step 2 of 2</p><h1 className="text-3xl">Pay securely</h1>
    <ul className="mt-5 space-y-1 text-sm">{orders.map(o => <li key={o.id} className="flex justify-between"><span className="text-muted">{o.number}</span><span>{usd(o.total)}</span></li>)}</ul>
    <div className="mt-4 flex justify-between border-t border-dashed border-sand pt-4"><span className="font-semibold">Amount due (DDP)</span><span className="text-right"><span className="block font-display text-3xl">{usd(total)}</span><Inr usd={total} /></span></div>
    <div className="mt-6">{live ? <RazorpayButton checkoutId={params.id} label={`Pay ${usd(total)}`} /> : !testOk ? <Notice kind="error">Online payment is being switched on. Please contact us and we’ll send you a secure payment link for this order.</Notice> : (<form action={payTestMode}><Notice kind="info">Payments are in <b>test mode</b> — no money moves. Add Razorpay keys in the environment settings to take real payments.</Notice><input type="hidden" name="checkoutId" value={params.id} /><button className="btn-primary w-full">Complete test payment</button></form>)}</div></div></div>);
}
