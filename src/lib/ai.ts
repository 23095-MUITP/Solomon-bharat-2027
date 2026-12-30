import { db } from './db';
import { getTop, getGrowth, getFinance, getOps, getMarketplace, getSellerStats } from './metrics';
import type { SessionUser } from './auth';

export const SUGGESTIONS: Record<string, string[]> = {
  ADMIN: ['Give me a business health summary', 'What needs my attention today?', 'How is CAC and conversion?', 'Which sellers drive the most revenue?', 'Where do buyers drop off?'],
  SELLER: ['How are my sales doing?', 'What should I do to get more orders?', 'Do I have anything to ship?'],
  AGENT: ['How do I price my catalogue?', 'Which products are best for resale?'],
  BUYER: ['Help me write an RFQ', 'What is DDP shipping?', 'Suggest products for a boutique'],
};

async function context(user: SessionUser) {
  if (user.role === 'ADMIN') {
    const [top, growth, fin, ops, mk] = await Promise.all([getTop(), getGrowth(), getFinance(), getOps(), getMarketplace()]);
    return { role: 'ADMIN', top, funnel: growth.funnel, sources: growth.sources, finance: fin.months.slice(-3), ops: { byStatus: ops.byStatus, avgDaysToShip: ops.avgDaysToShip, stuck: ops.stuck.length }, topSellers: mk.topSellers.slice(0, 5) };
  }
  if (user.role === 'SELLER' && user.seller) return { role: 'SELLER', brand: user.seller.brandName, stats: await getSellerStats(user.seller.id), commission: { first: user.seller.commissionFirst, repeat: user.seller.commissionRepeat } };
  return { role: user.role };
}

const SYSTEM = `You are the in-product assistant for Solomon Bharat, a B2B wholesale marketplace for handmade Indian products (Faire-style). Business model: curated products sold by Solomon, vetted marketplace brands (25% commission on a buyer's first order with a brand, 15% on repeat, 0% when the brand brought the buyer themselves), and agents who resell catalogues to B2B clients. All shipping is DDP via Solomon (exporter of record). Answer concisely using the JSON context provided; give concrete numbers, say what is good or worrying, and end with 1-3 specific next actions. If data is missing, say so plainly. Never invent numbers.`;

export async function answer(user: SessionUser, messages: { role: 'user' | 'assistant'; content: string }[]) {
  const ctx = await context(user);
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-6', max_tokens: 900, system: `${SYSTEM}\n\nCONTEXT (live data):\n${JSON.stringify(ctx)}`, messages: messages.slice(-10) }) });
      const j = await r.json();
      const t = j?.content?.[0]?.text; if (t) return t as string;
    } catch { /* fall through */ }
  }
  return localAnalyst(user, ctx, messages[messages.length - 1]?.content ?? '');
}

const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const p = (n: number | null) => n == null ? 'n/a' : `${n >= 0 ? '+' : ''}${(n * 100).toFixed(0)}%`;
function localAnalyst(user: SessionUser, ctx: any, q: string): string {
  const s = q.toLowerCase();
  if (ctx.role === 'ADMIN') {
    const t = ctx.top;
    const attention = [t.pending.total ? `${t.pending.total} seller/agent applications waiting for review` : '', t.rfqOpen ? `${t.rfqOpen} open RFQs` : '', t.pending.buyers ? `${t.pending.buyers} buyers unverified` : '', ctx.ops.stuck ? `${ctx.ops.stuck} orders stuck > 7 days` : ''].filter(Boolean);
    if (/attention|today|todo|urgent/.test(s)) return `Needs attention now:\n• ${attention.join('\n• ') || 'Nothing urgent — queues are clear.'}\n\nSuggested next steps: clear applications first (sellers are your supply), then answer RFQs within 24h.`;
    if (/cac|conversion|acquisition|signup|visitor/.test(s)) return `Last 30 days: ${t.visitors} visitors → ${t.newBuyers} new buyers (${(t.signupConv * 100).toFixed(1)}% conversion, visitors ${p(t.visitorsGrowth)}).\nMarketing spend logged: ${usd(t.spend)}; CAC: ${t.cac ? usd(t.cac) : 'not computable (log spend in Admin → Growth)'}.\nTop traffic sources: ${ctx.sources.slice(0, 3).map((x: any) => `${x.label} (${x.value})`).join(', ') || 'no data yet'}.\nNext: log monthly spend per channel so CAC is real, and double down on the source with the best signup rate.`;
    if (/seller|brand|supplier/.test(s)) return `Live sellers: ${t.sellersLive}. Top by GMV: ${ctx.topSellers.map((x: any) => `${x.label} (${usd(x.value)})`).join(', ') || 'none yet'}.\n${t.pending.sellers ? `${t.pending.sellers} applications are pending — reviewing them grows supply.` : 'No pending applications.'}`;
    if (/funnel|drop|checkout|cart/.test(s)) return `Funnel (30d): ${ctx.funnel.map((f: any) => `${f.label} ${f.value}`).join(' → ')}.\nBiggest drop: ${ctx.funnel.slice(1).map((f: any, i: number) => ({ l: `${ctx.funnel[i].label} → ${f.label}`, r: ctx.funnel[i].value ? f.value / ctx.funnel[i].value : 0 })).sort((a: any, b: any) => a.r - b.r)[0]?.l ?? 'n/a'}.`;
    if (/rfq/.test(s)) return `${t.rfqOpen} RFQs are open. Respond within 24h; forward each to 2–3 matching brands from Admin → RFQs and send the buyer a quote.`;
    return `Business health (30 days)\n• GMV ${usd(t.gmv)} (${p(t.gmvGrowth)} vs previous), ${t.orders} orders, AOV ${usd(t.aov)}\n• Revenue ${usd(t.revenue)} (take rate ${(t.takeRate * 100).toFixed(1)}%)\n• New buyers ${t.newBuyers} (${p(t.newBuyersGrowth)}), repeat rate ${(t.repeatRate * 100).toFixed(0)}%, DAU/MAU ${(t.stickiness * 100).toFixed(0)}%\n• Queue: ${t.pending.total} applications, ${t.rfqOpen} RFQs, ${usd(t.payoutDue)} seller payouts due\n\nAsk me about CAC, funnel, sellers, RFQs, or what needs attention.`;
  }
  if (ctx.role === 'SELLER') {
    const st = ctx.stats;
    if (/ship/.test(s)) return `You have ${st.pendingShip} order(s) waiting to be sent to our hub. Open Orders, pack, and add your tracking number so we can start QC.`;
    if (/more orders|grow|improve|sell/.test(s)) return `Ways to get more orders: 1) add wholesale price tiers (buyers love volume breaks), 2) keep MOQ low (6–12), 3) share your referral link with your own buyers — you keep 100% (0% commission) on their orders, 4) respond to RFQs (${st.rfq} waiting).`;
    return `${ctx.brand}: ${st.orders} paid orders, gross ${usd(st.gross)}, net after fees ${usd(st.net)}. Payout pending: ${usd(st.payoutDue)}. ${st.refBuyers} buyers joined through your link.`;
  }
  if (ctx.role === 'BUYER') {
    if (/ddp/.test(s)) return 'DDP (Delivered Duty Paid) means we handle shipping, export paperwork, import duties and taxes — the price you pay at checkout is the final price to your door.';
    if (/rfq/.test(s)) return 'A good RFQ includes: what the product is (photo or link), quantity, target price per unit, destination country, needed-by date, and any customisation (size, colour, branding). Use "Request a product" in the top bar.';
    return 'I can help you find products, write an RFQ, or explain shipping and duties. What are you sourcing for — a boutique, gifting, or home décor?';
  }
  if (/pric|markup/.test(s)) return 'Agents typically add a 30–60% markup on wholesale for B2B clients. Set your default in Settings, adjust per catalogue, and always show MOQ clearly.';
  return 'Pick products by category in the Catalogue Builder, set your markup, add your client details, and download a branded PDF in one click.';
}
