import { db } from './db';
// Commission is on order value, paid by the seller out of their payout.
//  - Buyer referred by this brand (their own link)   -> 0%   (seller keeps 100%)
//  - First order from this buyer to this brand       -> 25%  (default, per-seller override)
//  - Repeat orders                                   -> 15%
//  - Curated (Solomon's own) products                -> no commission; revenue = price - cost
export async function computeCommission(opts: { buyerId: string; sellerId: string | null; subtotal: number }) {
  if (!opts.sellerId) return { isReferral: false, isFirst: false, rate: 0, amount: 0, net: 0 };
  const [buyer, seller, prior] = await Promise.all([
    db.user.findUnique({ where: { id: opts.buyerId }, select: { referredBySellerId: true } }),
    db.sellerProfile.findUnique({ where: { id: opts.sellerId } }),
    db.order.count({ where: { buyerId: opts.buyerId, sellerId: opts.sellerId, status: { not: 'CANCELLED' }, paymentStatus: 'PAID', type: 'BULK' } }),
  ]);
  const isReferral = buyer?.referredBySellerId === opts.sellerId;
  const isFirst = prior === 0;
  const rate = isReferral ? 0 : isFirst ? (seller?.commissionFirst ?? 25) : (seller?.commissionRepeat ?? 15);
  const amount = Math.round(opts.subtotal * rate) / 100;
  return { isReferral, isFirst, rate, amount, net: Math.round((opts.subtotal - amount) * 100) / 100 };
}
