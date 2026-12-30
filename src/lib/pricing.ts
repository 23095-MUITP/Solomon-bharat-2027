import type { PriceTier } from '@prisma/client';
export const sortTiers = <T extends { minQty: number }>(t: T[]) => [...t].sort((a, b) => a.minQty - b.minQty);
export function unitPriceFor(tiers: Pick<PriceTier, 'minQty' | 'unitPrice'>[], qty: number) {
  const s = sortTiers(tiers); let p = s[0]?.unitPrice ?? 0;
  for (const t of s) if (qty >= t.minQty) p = t.unitPrice;
  return p;
}
export const basePrice = (tiers: Pick<PriceTier, 'minQty' | 'unitPrice'>[]) => sortTiers(tiers)[0]?.unitPrice ?? 0;
export const lowestPrice = (tiers: Pick<PriceTier, 'unitPrice'>[]) => Math.min(...tiers.map(t => t.unitPrice));
export const agentPrice = (price: number, discountPct: number) => Math.round(price * (1 - discountPct / 100) * 100) / 100;
