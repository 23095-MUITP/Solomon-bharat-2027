'use client';
import Script from 'next/script';
import { useState } from 'react';
export function RazorpayButton({ checkoutId, label }: { checkoutId: string; label: string }) {
  const [busy, setBusy] = useState(false);
  async function pay() {
    setBusy(true);
    const r = await fetch('/api/pay/razorpay', { method: 'POST', body: JSON.stringify({ checkoutId }) }); const o = await r.json();
    if (!o.id) { alert(o.error ?? 'Could not start payment'); setBusy(false); return; }
    // @ts-ignore
    const rz = new window.Razorpay({ key: o.key, amount: o.amount, currency: o.currency, order_id: o.id, name: 'Solomon Bharat', description: `Order ${checkoutId}`,
      handler: async (res: any) => { await fetch('/api/pay/verify', { method: 'POST', body: JSON.stringify({ checkoutId, ...res }) }); location.href = `/account/orders?paid=${checkoutId}`; }, modal: { ondismiss: () => setBusy(false) } });
    rz.open();
  }
  return (<><Script src="https://checkout.razorpay.com/v1/checkout.js" /><button onClick={pay} disabled={busy} className="btn-primary w-full">{busy ? 'Opening…' : label}</button></>);
}
