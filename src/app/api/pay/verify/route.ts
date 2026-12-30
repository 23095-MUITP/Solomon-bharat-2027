import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getUser } from '@/lib/auth';
import { markPaid } from '@/lib/orders';
export async function POST(req: Request) {
  const u = await getUser(); const b = await req.json(); const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!u || !secret) return NextResponse.json({ ok: false }, { status: 400 });
  const expected = crypto.createHmac('sha256', secret).update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest('hex');
  if (expected !== b.razorpay_signature) return NextResponse.json({ ok: false }, { status: 400 });
  await markPaid(b.checkoutId, 'RAZORPAY', b.razorpay_payment_id);
  return NextResponse.json({ ok: true });
}
