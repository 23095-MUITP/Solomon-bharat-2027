import { db } from './db';
import { Prisma } from '@prisma/client';

const N = (v: unknown) => Number(v ?? 0);
const DAY = 86400000;
const ago = (d: number) => new Date(Date.now() - d * DAY);
const paid = { paymentStatus: 'PAID', status: { not: 'CANCELLED' } } as const;

export async function getTop() {
  const [g30, gPrev, o30, newBuyers, newBuyersPrev, pendingS, pendingA, pendingB, rfqOpen, vis30, visPrev, sellersLive, spend30, dau, mau, liveProducts, buyersTotal, outForPayout] = await Promise.all([
    db.order.aggregate({ where: { ...paid, placedAt: { gte: ago(30) } }, _sum: { total: true, commissionAmount: true, subtotal: true, costOfGoods: true }, _count: true }),
    db.order.aggregate({ where: { ...paid, placedAt: { gte: ago(60), lt: ago(30) } }, _sum: { total: true } }),
    db.order.findMany({ where: { ...paid, placedAt: { gte: ago(30) }, sellerId: null }, select: { subtotal: true, costOfGoods: true } }),
    db.user.count({ where: { role: 'BUYER', createdAt: { gte: ago(30) } } }),
    db.user.count({ where: { role: 'BUYER', createdAt: { gte: ago(60), lt: ago(30) } } }),
    db.sellerProfile.count({ where: { status: { in: ['APPLIED', 'MORE_INFO'] } } }),
    db.agentProfile.count({ where: { status: { in: ['APPLIED', 'MORE_INFO'] } } }),
    db.buyerProfile.count({ where: { verified: false } }),
    db.rfq.count({ where: { status: { in: ['NEW', 'SOURCING', 'QUOTED'] } } }),
    db.$queryRaw<{ c: bigint }[]>`SELECT COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt" >= ${ago(30)}`,
    db.$queryRaw<{ c: bigint }[]>`SELECT COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt" >= ${ago(60)} AND "createdAt" < ${ago(30)}`,
    db.sellerProfile.count({ where: { status: 'APPROVED', products: { some: { status: 'LIVE' } } } }),
    db.spendEntry.aggregate({ where: { createdAt: { gte: ago(30) } }, _sum: { amount: true } }),
    db.$queryRaw<{ c: bigint }[]>`SELECT COUNT(DISTINCT COALESCE("userId","sessionId")) c FROM "Event" WHERE "createdAt" >= ${ago(1)}`,
    db.$queryRaw<{ c: bigint }[]>`SELECT COUNT(DISTINCT COALESCE("userId","sessionId")) c FROM "Event" WHERE "createdAt" >= ${ago(30)}`,
    db.product.count({ where: { status: 'LIVE' } }),
    db.user.count({ where: { role: 'BUYER' } }),
    db.payout.aggregate({ where: { status: { in: ['PENDING', 'ELIGIBLE'] } }, _sum: { amount: true } }),
  ]);
  const gmv = N(g30._sum.total), gmvPrev = N(gPrev._sum.total);
  const curatedMargin = o30.reduce((s, o) => s + o.subtotal - o.costOfGoods, 0);
  const revenue = N(g30._sum.commissionAmount) + curatedMargin;
  const orders = g30._count;
  const visitors = N(vis30[0]?.c), visitorsPrev = N(visPrev[0]?.c);
  const spend = N(spend30._sum.amount);
  const repeat = await db.$queryRaw<{ buyers: bigint; repeaters: bigint }[]>`SELECT COUNT(*) buyers, COUNT(*) FILTER (WHERE n>=2) repeaters FROM (SELECT "buyerId", COUNT(*) n FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' AND type='BULK' GROUP BY "buyerId") t`;
  return {
    gmv, gmvGrowth: gmvPrev ? (gmv - gmvPrev) / gmvPrev : null, orders, aov: orders ? gmv / orders : 0, revenue, takeRate: gmv ? revenue / gmv : 0,
    newBuyers, newBuyersGrowth: newBuyersPrev ? (newBuyers - newBuyersPrev) / newBuyersPrev : null, visitors, visitorsGrowth: visitorsPrev ? (visitors - visitorsPrev) / visitorsPrev : null,
    signupConv: visitors ? newBuyers / visitors : 0, cac: newBuyers && spend ? spend / newBuyers : null, spend,
    dau: N(dau[0]?.c), mau: N(mau[0]?.c), stickiness: N(mau[0]?.c) ? N(dau[0]?.c) / N(mau[0]?.c) : 0,
    repeatRate: N(repeat[0]?.buyers) ? N(repeat[0]?.repeaters) / N(repeat[0]?.buyers) : 0, payingBuyers: N(repeat[0]?.buyers),
    pending: { sellers: pendingS, agents: pendingA, buyers: pendingB, total: pendingS + pendingA }, rfqOpen, sellersLive, liveProducts, buyersTotal, payoutDue: N(outForPayout._sum.amount),
  };
}

export async function getSeries(days = 30) {
  const since = ago(days - 1); since.setHours(0, 0, 0, 0);
  const [vis, sign, ord] = await Promise.all([
    db.$queryRaw<{ d: Date; c: bigint }[]>`SELECT date_trunc('day',"createdAt") d, COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt">=${since} GROUP BY 1`,
    db.$queryRaw<{ d: Date; c: bigint }[]>`SELECT date_trunc('day',"createdAt") d, COUNT(*) c FROM "User" WHERE role IN ('BUYER') AND "createdAt">=${since} GROUP BY 1`,
    db.$queryRaw<{ d: Date; c: bigint; g: number }[]>`SELECT date_trunc('day',"placedAt") d, COUNT(*) c, COALESCE(SUM(total),0) g FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' AND "placedAt">=${since} GROUP BY 1`,
  ]);
  const key = (d: Date) => d.toISOString().slice(0, 10);
  const vm = new Map(vis.map(r => [key(r.d), N(r.c)])), sm = new Map(sign.map(r => [key(r.d), N(r.c)])), om = new Map(ord.map(r => [key(r.d), { c: N(r.c), g: N(r.g) }]));
  const out = { labels: [] as string[], visitors: [] as number[], signups: [] as number[], orders: [] as number[], gmv: [] as number[] };
  for (let i = 0; i < days; i++) {
    const d = new Date(since.getTime() + i * DAY); const k = key(d);
    out.labels.push(d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }));
    out.visitors.push(vm.get(k) ?? 0); out.signups.push(sm.get(k) ?? 0); out.orders.push(om.get(k)?.c ?? 0); out.gmv.push(om.get(k)?.g ?? 0);
  }
  return out;
}

export async function getGrowth() {
  const since = ago(30);
  const [sources, funnel, countries, spendRows, signupsBySource, devices] = await Promise.all([
    db.$queryRaw<{ s: string; c: bigint }[]>`SELECT COALESCE(NULLIF(source,''), CASE WHEN referrer IS NULL OR referrer='' THEN 'direct' ELSE referrer END) s, COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt">=${since} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.$queryRaw<{ name: string; c: bigint }[]>`SELECT name, COUNT(DISTINCT "sessionId") c FROM "Event" WHERE "createdAt">=${since} AND name IN ('page_view','product_view','add_to_cart','checkout_start','order_placed','signup','rfq_submitted') GROUP BY 1`,
    db.$queryRaw<{ s: string; c: bigint }[]>`SELECT COALESCE(country,'Unknown') s, COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt">=${since} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.spendEntry.findMany({ orderBy: { createdAt: 'desc' }, take: 12 }),
    db.$queryRaw<{ s: string; c: bigint }[]>`SELECT COALESCE(NULLIF("signupSource",''),'direct') s, COUNT(*) c FROM "User" WHERE role='BUYER' AND "createdAt">=${since} GROUP BY 1 ORDER BY 2 DESC`,
    db.$queryRaw<{ s: string; c: bigint }[]>`SELECT COALESCE(device,'unknown') s, COUNT(DISTINCT "sessionId") c FROM "Event" WHERE name='page_view' AND "createdAt">=${since} GROUP BY 1 ORDER BY 2 DESC`,
  ]);
  const f = Object.fromEntries(funnel.map(r => [r.name, N(r.c)]));
  return { sources: sources.map(r => ({ label: r.s, value: N(r.c) })), countries: countries.map(r => ({ label: r.s, value: N(r.c) })), devices: devices.map(r => ({ label: r.s, value: N(r.c) })),
    signupsBySource: signupsBySource.map(r => ({ label: r.s, value: N(r.c) })), spendRows,
    funnel: [{ label: 'Visitors', value: f.page_view ?? 0 }, { label: 'Viewed a product', value: f.product_view ?? 0 }, { label: 'Added to cart', value: f.add_to_cart ?? 0 }, { label: 'Started checkout', value: f.checkout_start ?? 0 }, { label: 'Placed an order', value: f.order_placed ?? 0 }], signupEvents: f.signup ?? 0, rfqEvents: f.rfq_submitted ?? 0 };
}

export async function getFinance() {
  const months = await db.$queryRaw<{ m: string; gmv: number; comm: number; n: bigint }[]>`SELECT to_char("placedAt",'YYYY-MM') m, SUM(total) gmv, SUM("commissionAmount") comm, COUNT(*) n FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' GROUP BY 1 ORDER BY 1 DESC LIMIT 12`;
  const curated = await db.$queryRaw<{ m: string; margin: number }[]>`SELECT to_char("placedAt",'YYYY-MM') m, SUM(subtotal-"costOfGoods") margin FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' AND "sellerId" IS NULL GROUP BY 1`;
  const cm = new Map(curated.map(r => [r.m, N(r.margin)]));
  const byCountry = await db.$queryRaw<{ c: string; gmv: number; n: bigint }[]>`SELECT COALESCE("shipTo"->>'country','Unknown') c, SUM(total) gmv, COUNT(*) n FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' GROUP BY 1 ORDER BY 2 DESC LIMIT 8`;
  const payouts = await db.payout.groupBy({ by: ['status'], _sum: { amount: true }, _count: true });
  const split = await db.order.groupBy({ by: ['isReferral', 'sellerId'], where: { ...paid }, _sum: { total: true, commissionAmount: true } });
  const refGmv = split.filter(s => s.isReferral).reduce((a, s) => a + N(s._sum.total), 0);
  const curatedGmv = split.filter(s => !s.sellerId).reduce((a, s) => a + N(s._sum.total), 0);
  const mktGmv = split.filter(s => s.sellerId && !s.isReferral).reduce((a, s) => a + N(s._sum.total), 0);
  return { months: months.map(r => ({ m: r.m, gmv: N(r.gmv), comm: N(r.comm), margin: cm.get(r.m) ?? 0, n: N(r.n) })).reverse(), byCountry: byCountry.map(r => ({ label: r.c, value: N(r.gmv), sub: `${N(r.n)} orders` })), payouts, refGmv, curatedGmv, mktGmv };
}

export async function getOps() {
  const [byStatus, stuck, rfq, slowShip, sampleOrders] = await Promise.all([
    db.order.groupBy({ by: ['status'], _count: true }),
    db.order.findMany({ where: { status: { in: ['PAID', 'CONFIRMED', 'WITH_SELLER', 'AT_HUB', 'QC_PASSED'] }, placedAt: { lt: ago(7) } }, include: { seller: true, buyer: true }, orderBy: { placedAt: 'asc' }, take: 15 }),
    db.rfq.groupBy({ by: ['status'], _count: true }),
    db.$queryRaw<{ d: number }[]>`SELECT AVG(EXTRACT(EPOCH FROM ("shippedAt"-"paidAt"))/86400) d FROM "Order" WHERE "shippedAt" IS NOT NULL AND "paidAt" IS NOT NULL`,
    db.order.count({ where: { type: 'SAMPLE' } }),
  ]);
  return { byStatus, stuck, rfq, avgDaysToShip: N(slowShip[0]?.d), sampleOrders };
}

export async function getMarketplace() {
  const [topSellers, listings, apps, refShare, activeSellers] = await Promise.all([
    db.$queryRaw<{ n: string; gmv: number; o: bigint; comm: number }[]>`SELECT s."brandName" n, SUM(o.total) gmv, COUNT(*) o, SUM(o."commissionAmount") comm FROM "Order" o JOIN "SellerProfile" s ON s.id=o."sellerId" WHERE o."paymentStatus"='PAID' AND o.status<>'CANCELLED' GROUP BY 1 ORDER BY 2 DESC LIMIT 10`,
    db.product.groupBy({ by: ['status'], _count: true }),
    db.sellerProfile.groupBy({ by: ['status'], _count: true }),
    db.order.groupBy({ by: ['isReferral'], where: { ...paid, sellerId: { not: null } }, _sum: { total: true }, _count: true }),
    db.sellerProfile.count({ where: { status: 'APPROVED' } }),
  ]);
  return { topSellers: topSellers.map(r => ({ label: r.n, value: N(r.gmv), sub: `${N(r.o)} orders · fee ${N(r.comm).toFixed(0)}` })), listings, apps, refShare, activeSellers };
}

export async function getProductInsights() {
  const [viewed, ordered, noResult, wish] = await Promise.all([
    db.$queryRaw<{ n: string; c: bigint }[]>`SELECT props->>'name' n, COUNT(*) c FROM "Event" WHERE name='product_view' AND "createdAt">=${ago(30)} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.$queryRaw<{ n: string; q: bigint; g: number }[]>`SELECT oi.name n, SUM(oi.qty) q, SUM(oi."lineTotal") g FROM "OrderItem" oi JOIN "Order" o ON o.id=oi."orderId" WHERE o."paymentStatus"='PAID' GROUP BY 1 ORDER BY 3 DESC LIMIT 8`,
    db.$queryRaw<{ q: string; c: bigint }[]>`SELECT props->>'q' q, COUNT(*) c FROM "Event" WHERE name='search' AND (props->>'results')::int = 0 AND "createdAt">=${ago(60)} GROUP BY 1 ORDER BY 2 DESC LIMIT 8`,
    db.wishlist.count(),
  ]);
  return { viewed: viewed.map(r => ({ label: r.n ?? '?', value: N(r.c) })), ordered: ordered.map(r => ({ label: r.n, value: N(r.g), sub: `${N(r.q)} units` })), noResult: noResult.map(r => ({ label: r.q ?? '?', value: N(r.c) })), wish };
}

export async function getRetention() {
  const rows = await db.$queryRaw<{ cohort: string; k: number; c: bigint }[]>`
    WITH b AS (SELECT id, date_trunc('month',"createdAt") cohort FROM "User" WHERE role='BUYER'),
    o AS (SELECT "buyerId", date_trunc('month',"placedAt") m FROM "Order" WHERE "paymentStatus"='PAID' AND status<>'CANCELLED' GROUP BY 1,2)
    SELECT to_char(b.cohort,'YYYY-MM') cohort, (EXTRACT(YEAR FROM age(o.m,b.cohort))*12 + EXTRACT(MONTH FROM age(o.m,b.cohort)))::int k, COUNT(DISTINCT b.id) c
    FROM b JOIN o ON o."buyerId"=b.id WHERE o.m>=b.cohort GROUP BY 1,2 ORDER BY 1,2`;
  const sizes = await db.$queryRaw<{ cohort: string; c: bigint }[]>`SELECT to_char(date_trunc('month',"createdAt"),'YYYY-MM') cohort, COUNT(*) c FROM "User" WHERE role='BUYER' GROUP BY 1 ORDER BY 1 DESC LIMIT 8`;
  const m = new Map<string, Map<number, number>>();
  for (const r of rows) { if (!m.has(r.cohort)) m.set(r.cohort, new Map()); m.get(r.cohort)!.set(r.k, N(r.c)); }
  return sizes.reverse().map(s => ({ cohort: s.cohort, size: N(s.c), cells: [0, 1, 2, 3, 4, 5].map(k => (m.get(s.cohort)?.get(k) ?? null)) }));
}

export async function getSellerStats(sellerId: string) {
  const [orders, gmv, products, pendingShip, payoutDue, rfq, views, refBuyers] = await Promise.all([
    db.order.count({ where: { sellerId, ...paid } }),
    db.order.aggregate({ where: { sellerId, ...paid }, _sum: { subtotal: true, sellerNet: true, commissionAmount: true } }),
    db.product.groupBy({ by: ['status'], where: { sellerId }, _count: true }),
    db.order.count({ where: { sellerId, status: { in: ['CONFIRMED', 'PAID'] } } }),
    db.payout.aggregate({ where: { sellerId, status: { not: 'PAID' } }, _sum: { amount: true } }),
    db.rfqAssignment.count({ where: { sellerId, rfq: { status: { in: ['NEW', 'SOURCING'] } } } }),
    db.$queryRaw<{ c: bigint }[]>`SELECT COUNT(*) c FROM "Event" WHERE name='product_view' AND (props->>'sellerId')=${sellerId} AND "createdAt">=${ago(30)}`,
    db.user.count({ where: { referredBySellerId: sellerId } }),
  ]);
  return { orders, gross: N(gmv._sum.subtotal), net: N(gmv._sum.sellerNet), fees: N(gmv._sum.commissionAmount), products, pendingShip, payoutDue: N(payoutDue._sum.amount), rfq, views: N(views[0]?.c), refBuyers };
}
export type TopMetrics = Awaited<ReturnType<typeof getTop>>;
export { Prisma };
