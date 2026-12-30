import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { db } from '@/lib/db';
export async function POST(req: Request) {
  const u = await getUser(); const { checkoutId } = await req.json();
  const key = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
  if (!u || !key || !secret) return NextResponse.json({ error: 'Payments not configured' }, { status: 400 });
  const orders = await db.order.findMany({ where: { checkoutId, buyerId: u.id, paymentStatus: 'UNPAID' } }); if (!orders.length) return NextResponse.json({ error: 'No payable orders' }, { status: 404 });
  const amount = Math.round(orders.reduce((a, o) => a + o.total, 0) * 100);
  const r = await fetch('https://api.razorpay.com/v1/orders', { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64'), 'Content-Type': 'application/json' }, body: JSON.stringify({ amount, currency: orders[0].currency, receipt: checkoutId }) });
  const j = await r.json(); if (!j.id) return NextResponse.json({ error: j.error?.description ?? 'Gateway error' }, { status: 502 });
  return NextResponse.json({ id: j.id, amount, currency: orders[0].currency, key });
}
