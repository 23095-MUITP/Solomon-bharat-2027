import { LaunchChecklist } from '@/components/LaunchChecklist';
import Link from 'next/link';
import { getTop, getSeries, getGrowth, getFinance, getOps, getMarketplace, getProductInsights, getRetention } from '@/lib/metrics';
import { PageHeader, Stat, Card, Bars, Columns, Tabs, Empty, Status } from '@/components/ui';
import { usd, num, pct, dateFmt, ORDER_LABEL } from '@/lib/utils';
import { addSpend } from '@/app/actions/admin';
export const dynamic = 'force-dynamic';
const TABS = [{ key: 'overview', label: 'Overview' }, { key: 'growth', label: 'Growth & marketing' }, { key: 'finance', label: 'Finance' }, { key: 'ops', label: 'Operations' }, { key: 'marketplace', label: 'Marketplace health' }, { key: 'product', label: 'Product' }, { key: 'retention', label: 'Retention' }];
const g = (n: number | null) => n == null ? '—' : `${n >= 0 ? '▲' : '▼'} ${Math.abs(n * 100).toFixed(0)}% vs prev 30d`;

export default async function AdminHome({ searchParams }: { searchParams: { tab?: string } }) {
  const tab = searchParams.tab ?? 'overview'; const [t, s] = await Promise.all([getTop(), getSeries(30)]);
  return (<>
    <PageHeader eyebrow="Last 30 days" title="Business dashboard" sub="Every number the team needs, in one place. Ask the assistant (bottom right) to explain or find what needs attention." />
    {tab === 'overview' && <LaunchChecklist />}
    <Tabs tabs={TABS} current={tab} base="/admin" />
    {tab === 'overview' && <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="GMV" value={usd(t.gmv, 0)} sub={g(t.gmvGrowth)} spark={s.gmv} />
        <Stat label="Revenue (take)" value={usd(t.revenue, 0)} sub={`take rate ${pct(t.takeRate)}`} tone="sage" />
        <Stat label="Orders · AOV" value={`${t.orders} · ${usd(t.aov, 0)}`} sub="paid orders" spark={s.orders} tone="indigo" />
        <Stat label="New buyers" value={String(t.newBuyers)} sub={g(t.newBuyersGrowth)} spark={s.signups} tone="turmeric" />
        <Stat label="Visitors" value={num(t.visitors)} sub={g(t.visitorsGrowth)} spark={s.visitors} />
        <Stat label="Visitor → signup" value={pct(t.signupConv)} sub="conversion" tone="sage" />
        <Stat label="CAC" value={t.cac ? usd(t.cac, 0) : '—'} sub={t.spend ? `${usd(t.spend, 0)} spend` : 'log spend in Growth tab'} tone="indigo" />
        <Stat label="DAU / MAU" value={`${t.dau} / ${t.mau}`} sub={`stickiness ${pct(t.stickiness, 0)}`} tone="turmeric" />
        <Stat label="Repeat-buyer rate" value={pct(t.repeatRate, 0)} sub={`${t.payingBuyers} paying buyers`} />
        <Stat label="Live brands · products" value={`${t.sellersLive} · ${t.liveProducts}`} sub={`${t.buyersTotal} buyers total`} tone="sage" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Needs your attention" className="lg:col-span-1"><ul className="space-y-3 text-sm">{[['/admin/applications', 'Brand & agent applications', t.pending.total], ['/admin/rfqs', 'Open RFQs', t.rfqOpen], ['/admin/buyers', 'Unverified buyers', t.pending.buyers], ['/admin/orders', 'Orders awaiting action', 0], ['/admin/payouts', `Payouts due ${usd(t.payoutDue, 0)}`, 0]].map(([h, l, n]) => <li key={h as string} className="flex items-center justify-between"><Link href={h as string} className="hover:underline">{l}</Link>{Number(n) > 0 ? <span className="badge-clay">{n}</span> : <span className="text-sage">✓</span>}</li>)}</ul></Card>
        <Card title="GMV · last 30 days" className="lg:col-span-2"><Columns data={s.gmv} labels={s.labels} color="#B5543A" /></Card>
        <Card title="Visitors"><Columns data={s.visitors} labels={s.labels} color="#2F3E5C" height={90} /></Card>
        <Card title="New buyer signups"><Columns data={s.signups} labels={s.labels} color="#6B7A4F" height={90} /></Card>
        <Card title="Orders per day"><Columns data={s.orders} labels={s.labels} color="#D79B2B" height={90} /></Card>
      </div></>}
    {tab === 'growth' && <Growth />}{tab === 'finance' && <Finance />}{tab === 'ops' && <Ops />}{tab === 'marketplace' && <Marketplace />}{tab === 'product' && <ProductTab />}{tab === 'retention' && <Retention />}
  </>);
}

async function Growth() {
  const [gr, t] = await Promise.all([getGrowth(), getTop()]); const top = gr.funnel[0].value || 1;
  return (<div className="grid gap-6 lg:grid-cols-2">
    <Card title="Conversion funnel (30d, unique sessions)"><Bars rows={gr.funnel.map((f, i) => ({ label: f.label, value: f.value, sub: i ? pct(gr.funnel[i - 1].value ? f.value / gr.funnel[i - 1].value : 0, 0) + ' of prev' : '' }))} color="#B5543A" />
      <p className="mt-4 text-xs text-muted">Visitor→order: {pct(gr.funnel[4].value / top)} · Signups tracked: {gr.signupEvents} · RFQs submitted: {gr.rfqEvents}</p></Card>
    <Card title="Traffic sources"><Bars rows={gr.sources} color="#2F3E5C" /></Card>
    <Card title="Signups by source"><Bars rows={gr.signupsBySource} color="#6B7A4F" /></Card>
    <Card title="Visitors by country"><Bars rows={gr.countries} color="#D79B2B" /></Card>
    <Card title="Devices"><Bars rows={gr.devices} color="#8F3F29" /></Card>
    <Card title="Marketing spend & CAC" action={<span className="text-xs text-muted">CAC now: <b className="text-ink">{t.cac ? usd(t.cac, 0) : '—'}</b></span>}>
      <form action={addSpend} className="mb-4 grid grid-cols-[1fr_1fr_90px_auto] gap-2"><input name="month" type="month" required className="input" /><input name="channel" placeholder="Channel (e.g. Instagram ads)" required className="input" /><input name="amount" type="number" step="0.01" placeholder="USD" required className="input" /><button className="btn-primary btn-sm">Add</button></form>
      {gr.spendRows.length ? <table className="table-x"><tbody>{gr.spendRows.map(r => <tr key={r.id}><td>{r.month}</td><td>{r.channel}</td><td className="text-right">{usd(r.amount, 0)}</td></tr>)}</tbody></table> : <Empty text="No spend logged yet." />}</Card></div>);
}
async function Finance() {
  const f = await getFinance(); const rows = [...f.months].reverse();
  return (<div className="grid gap-6 lg:grid-cols-2">
    <Card title="Revenue mix (all time GMV)"><Bars rows={[{ label: 'Curated (Solomon sells)', value: f.curatedGmv }, { label: 'Marketplace (commissionable)', value: f.mktGmv }, { label: 'Brand-referred (0% commission)', value: f.refGmv }]} fmt={v => usd(v, 0)} color="#6B7A4F" /></Card>
    <Card title="GMV by destination"><Bars rows={f.byCountry} fmt={v => usd(v, 0)} /></Card>
    <Card title="Monthly P&L view" className="lg:col-span-2"><div className="overflow-x-auto"><table className="table-x"><thead><tr><th>Month</th><th className="text-right">Orders</th><th className="text-right">GMV</th><th className="text-right">Commission</th><th className="text-right">Curated margin</th><th className="text-right">Revenue</th></tr></thead><tbody>{rows.map(r => <tr key={r.m}><td>{r.m}</td><td className="text-right">{r.n}</td><td className="text-right">{usd(r.gmv, 0)}</td><td className="text-right">{usd(r.comm, 0)}</td><td className="text-right">{usd(r.margin, 0)}</td><td className="text-right font-semibold">{usd(r.comm + r.margin, 0)}</td></tr>)}</tbody></table></div></Card>
    <Card title="Seller payouts"><table className="table-x"><tbody>{f.payouts.map(p => <tr key={p.status}><td><Status s={p.status} /></td><td>{p._count} payouts</td><td className="text-right font-semibold">{usd(p._sum.amount ?? 0, 0)}</td></tr>)}</tbody></table></Card></div>);
}
async function Ops() {
  const o = await getOps();
  return (<div className="grid gap-6 lg:grid-cols-2">
    <Card title="Orders by stage"><Bars rows={o.byStatus.map(b => ({ label: ORDER_LABEL[b.status] ?? b.status, value: b._count }))} color="#2F3E5C" /><p className="mt-4 text-xs text-muted">Average days payment → shipped: <b className="text-ink">{o.avgDaysToShip ? o.avgDaysToShip.toFixed(1) : '—'}</b> · Sample orders: {o.sampleOrders}</p></Card>
    <Card title="RFQ pipeline"><Bars rows={o.rfq.map(r => ({ label: r.status, value: r._count }))} color="#D79B2B" /></Card>
    <Card title="Stuck orders (> 7 days in a pre-shipping stage)" className="lg:col-span-2">{o.stuck.length ? <table className="table-x"><thead><tr><th>Order</th><th>Placed</th><th>Stage</th><th>Brand</th><th>Buyer</th></tr></thead><tbody>{o.stuck.map(x => <tr key={x.id}><td><Link href={`/admin/orders/${x.id}`} className="link">{x.number}</Link></td><td>{dateFmt(x.placedAt)}</td><td><Status s={x.status} /></td><td>{x.seller?.brandName ?? 'Curated'}</td><td>{x.buyer.name}</td></tr>)}</tbody></table> : <Empty text="Nothing is stuck. 🎉" />}</Card></div>);
}
async function Marketplace() {
  const m = await getMarketplace(); const ref = m.refShare.find(r => r.isReferral); const net = m.refShare.find(r => !r.isReferral);
  return (<div className="grid gap-6 lg:grid-cols-2">
    <Card title="Top brands by GMV"><Bars rows={m.topSellers} fmt={v => usd(v, 0)} color="#B5543A" /></Card>
    <Card title="Supply funnel"><Bars rows={[...m.apps.map(a => ({ label: `Brands · ${a.status}`, value: a._count })), ...m.listings.map(l => ({ label: `Listings · ${l.status}`, value: l._count }))]} color="#6B7A4F" /></Card>
    <Card title="Network vs brand-referred (marketplace orders)"><Bars rows={[{ label: 'Orders from Solomon network (25% / 15%)', value: net?._count ?? 0, sub: usd(net?._sum.total ?? 0, 0) }, { label: 'Orders from brand’s own buyers (0%)', value: ref?._count ?? 0, sub: usd(ref?._sum.total ?? 0, 0) }]} color="#2F3E5C" /></Card></div>);
}
async function ProductTab() {
  const p = await getProductInsights();
  return (<div className="grid gap-6 lg:grid-cols-2"><Card title="Most viewed (30d)"><Bars rows={p.viewed} color="#2F3E5C" /></Card><Card title="Top sellers by revenue"><Bars rows={p.ordered} fmt={v => usd(v, 0)} color="#B5543A" /></Card>
    <Card title="Searches with no results (sourcing opportunities)"><Bars rows={p.noResult} color="#D79B2B" /></Card><Card title="Engagement"><p className="text-sm">Saved items (wishlists): <b>{p.wish}</b></p></Card></div>);
}
async function Retention() {
  const c = await getRetention();
  return (<Card title="Buyer cohorts — buyers who ordered, by month since signup">{c.length ? <div className="overflow-x-auto"><table className="table-x"><thead><tr><th>Signup month</th><th>Buyers</th>{[0, 1, 2, 3, 4, 5].map(k => <th key={k} className="text-center">M+{k}</th>)}</tr></thead><tbody>{c.map(r => <tr key={r.cohort}><td>{r.cohort}</td><td>{r.size}</td>{r.cells.map((v, k) => <td key={k} className="text-center" style={v != null && r.size ? { background: `rgba(107,122,79,${Math.min(0.75, v / r.size + 0.05)})` } : undefined}>{v == null ? '' : `${Math.round((v / r.size) * 100)}%`}</td>)}</tr>)}</tbody></table></div> : <Empty text="No cohort data yet." />}</Card>);
}
