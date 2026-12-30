import { db } from './db';
import { getSettings } from './settings';
import { unitPriceFor, agentPrice, basePrice } from './pricing';
import { computeCommission } from './commission';
import { notifyAdmins, notifyUser } from './notify';
import { track } from './track';

export async function priceCart(userId: string, role: string) {
  const [items, s] = await Promise.all([
    db.cartItem.findMany({ where: { userId }, include: { product: { include: { tiers: true, seller: true } } }, orderBy: { createdAt: 'asc' } }), getSettings()]);
  const lines_ = items.map(i => {
    const p = i.product; const base = basePrice(p.tiers);
    let unit = i.sample ? (p.samplePrice ?? base) : unitPriceFor(p.tiers, i.qty);
    if (role === 'AGENT' && !i.sample) unit = agentPrice(unit, p.agentDiscount ?? s.agentDiscount);
    return { item: i, product: p, unit, total: Math.round(unit * i.qty * 100) / 100, weightKg: (p.weightGrams ?? 400) * i.qty / 1000 };
  });
  // group per seller (null = Solomon curated) and per type
  const groups = new Map<string, { sellerId: string | null; sellerName: string; sample: boolean; lines: typeof lines_ }>();
  for (const l of lines_) { const key = `${l.product.sellerId ?? 'solomon'}|${l.item.sample}`; if (!groups.has(key)) groups.set(key, { sellerId: l.product.sellerId, sellerName: l.product.seller?.brandName ?? 'Solomon Bharat (curated)', sample: l.item.sample, lines: [] }); groups.get(key)!.lines.push(l); }
  const out = [...groups.values()].map(g => {
    const subtotal = Math.round(g.lines.reduce((a, l) => a + l.total, 0) * 100) / 100; const kg = g.lines.reduce((a, l) => a + l.weightKg, 0);
    const shipping = g.sample ? s.samplesFlatShipping : subtotal >= s.freeShippingOver ? 0 : Math.max(s.shippingMin, Math.round(kg * s.shippingPerKg * 100) / 100);
    return { ...g, subtotal, shipping, total: Math.round((subtotal + shipping) * 100) / 100 };
  });
  return { groups: out, subtotal: out.reduce((a, g) => a + g.subtotal, 0), shipping: out.reduce((a, g) => a + g.shipping, 0), total: out.reduce((a, g) => a + g.total, 0), settings: s };
}

export async function markPaid(checkoutId: string, provider: string, ref: string) {
  const orders = await db.order.findMany({ where: { checkoutId, paymentStatus: 'UNPAID' }, include: { buyer: true, seller: { include: { user: true } } } });
  for (const o of orders) {
    const c = o.type === 'SAMPLE' ? { isReferral: false, isFirst: false, rate: 0, amount: 0, net: o.subtotal } : await computeCommission({ buyerId: o.buyerId, sellerId: o.sellerId, subtotal: o.subtotal });
    await db.order.update({ where: { id: o.id }, data: { paymentStatus: 'PAID', paymentProvider: provider, paymentRef: ref, status: 'PAID', paidAt: new Date(), isReferral: c.isReferral, isFirstWithSeller: c.isFirst, commissionRate: c.rate, commissionAmount: c.amount, sellerNet: o.sellerId ? c.net : 0,
      timeline: { create: { status: 'PAID', note: `Payment received via ${provider}`, actor: 'system' } } } });
    if (o.sellerId) await db.payout.create({ data: { orderId: o.id, sellerId: o.sellerId, amount: c.net, status: 'PENDING' } });
    await track('order_placed', o.buyerId, { order: o.number, total: o.total, sellerId: o.sellerId, referral: c.isReferral });
    await notifyUser(o.buyer, `Order ${o.number} confirmed`, `Thank you! We received your payment of $${o.total.toFixed(2)}. We'll keep you updated — shipping is DDP (duties paid).`);
    if (o.seller) await notifyUser(o.seller.user, `New order ${o.number}`, `You have a new order worth $${o.subtotal.toFixed(2)}. Open your brand portal to confirm and ship to our hub.`);
  }
  await db.cartItem.deleteMany({ where: { userId: orders[0]?.buyerId } });
  await notifyAdmins('New paid order', `${orders.length} order(s) paid in checkout ${checkoutId}`);
}
