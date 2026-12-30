import Link from 'next/link';
import { db } from '@/lib/db';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { viewer } from '@/lib/viewer';
import { getSettings } from '@/lib/settings';
import { track } from '@/lib/track';
import { Empty, Notice } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Shop wholesale handmade India' };
type SP = { q?: string; state?: string; art?: string; cat?: string; sort?: string; who?: string; page?: string; welcome?: string; maxMoq?: string };

export default async function Shop({ searchParams }: { searchParams: SP }) {
  const { kind, user } = await viewer(); const s = await getSettings();
  const where: Prisma.ProductWhereInput = { status: 'LIVE' };
  if (searchParams.q) where.OR = [{ name: { contains: searchParams.q, mode: 'insensitive' } }, { description: { contains: searchParams.q, mode: 'insensitive' } }, { tags: { has: searchParams.q.toLowerCase() } }, { artForm: { name: { contains: searchParams.q, mode: 'insensitive' } } }, { state: { name: { contains: searchParams.q, mode: 'insensitive' } } }];
  if (searchParams.state) where.state = { slug: searchParams.state };
  if (searchParams.art) where.artForm = { slug: searchParams.art };
  if (searchParams.cat) where.category = { slug: searchParams.cat };
  if (searchParams.who === 'curated') where.curated = true; if (searchParams.who === 'brands') where.curated = false;
  if (searchParams.maxMoq) where.moq = { lte: Number(searchParams.maxMoq) };
  const page = Math.max(1, Number(searchParams.page ?? 1)); const take = 24;
  const orderBy: Prisma.ProductOrderByWithRelationInput = searchParams.sort === 'new' ? { createdAt: 'desc' } : searchParams.sort === 'moq' ? { moq: 'asc' } : { featured: 'desc' };
  const [products, total, states, arts, cats] = await Promise.all([
    db.product.findMany({ where, include: productInclude, orderBy, take, skip: (page - 1) * take }), db.product.count({ where }),
    db.state.findMany({ where: { products: { some: { status: 'LIVE' } } }, orderBy: { name: 'asc' } }), db.artForm.findMany({ where: { products: { some: { status: 'LIVE' } } }, orderBy: { name: 'asc' } }), db.category.findMany({ orderBy: { sort: 'asc' } })]);
  if (searchParams.q) await track('search', user?.id ?? null, { q: searchParams.q, results: total });
  const qs = (o: Partial<SP>) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries({ ...searchParams, welcome: undefined, page: undefined, ...o })) if (v) p.set(k, String(v)); const x = p.toString(); return x ? `/shop?${x}` : '/shop'; };
  const Group = ({ title, items, k }: { title: string; items: { slug: string; name: string }[]; k: keyof SP }) => (
    <div className="mb-6"><h4 className="mb-2 !font-sans text-xs font-bold uppercase tracking-wider text-muted">{title}</h4>
      <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto pr-1">{items.map(i => <Link key={i.slug} href={qs({ [k]: searchParams[k] === i.slug ? undefined : i.slug })} className={cn('rounded-lg px-2.5 py-1.5 text-sm hover:bg-sand/60', searchParams[k] === i.slug && 'bg-clay/12 font-semibold text-clay-dark')}>{i.name}</Link>)}</div></div>);
  return (
    <div className="container-x py-8">
      {searchParams.welcome && <Notice kind="ok">Welcome aboard! Your wholesale prices are now unlocked. We’ll verify your business details within one working day.</Notice>}
      {kind === 'ANON' && <Notice>Prices, MOQs and suggested retail prices are visible after a free sign-up. <Link href="/register" className="link font-semibold">Create your account →</Link></Notice>}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><p className="eyebrow">{total} products</p><h1 className="text-3xl md:text-4xl">{searchParams.q ? `Results for “${searchParams.q}”` : 'Shop wholesale'}</h1></div>
        <div className="flex gap-1.5 text-sm">{[['', 'Featured'], ['new', 'Newest'], ['moq', 'Lowest MOQ']].map(([v, l]) => <Link key={v} href={qs({ sort: v || undefined })} className={cn('rounded-full border px-3.5 py-1.5', (searchParams.sort ?? '') === v ? 'border-ink bg-ink text-paper' : 'border-sand bg-paper hover:border-ink/40')}>{l}</Link>)}</div></div>
      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside className="hidden lg:block">
          <div className="mb-6 flex gap-1.5 text-xs">{[['', 'All'], ['curated', 'Curated'], ['brands', 'Brands']].map(([v, l]) => <Link key={v} href={qs({ who: v || undefined })} className={cn('rounded-full border px-3 py-1', (searchParams.who ?? '') === v ? 'border-clay bg-clay text-paper' : 'border-sand bg-paper')}>{l}</Link>)}</div>
          <Group title="Category" items={cats} k="cat" /><Group title="State" items={states} k="state" /><Group title="Art form" items={arts} k="art" />
          <h4 className="mb-2 !font-sans text-xs font-bold uppercase tracking-wider text-muted">Max MOQ</h4><div className="flex flex-wrap gap-1.5 text-xs">{[6, 12, 24].map(m => <Link key={m} href={qs({ maxMoq: searchParams.maxMoq === String(m) ? undefined : String(m) })} className={cn('rounded-full border px-3 py-1', searchParams.maxMoq === String(m) ? 'border-clay bg-clay text-paper' : 'border-sand bg-paper')}>≤ {m}</Link>)}</div>
        </aside>
        <div>
          {Object.values({ a: searchParams.state, b: searchParams.art, c: searchParams.cat, d: searchParams.q }).some(Boolean) && <Link href="/shop" className="link mb-4 inline-block text-sm">Clear filters ✕</Link>}
          {products.length ? <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{products.map(p => <ProductCard key={p.id} p={p} viewer={kind} agentDiscount={s.agentDiscount} />)}</div>
            : <Empty text="No products match yet — but we can source it for you." cta={<Link href="/rfq/new" className="btn-primary btn-sm">Request this product</Link>} />}
          {total > take && <div className="mt-8 flex justify-center gap-2">{page > 1 && <Link className="btn-outline btn-sm" href={qs({ page: String(page - 1) })}>← Previous</Link>}<span className="px-3 py-1.5 text-sm text-muted">Page {page} of {Math.ceil(total / take)}</span>{page * take < total && <Link className="btn-outline btn-sm" href={qs({ page: String(page + 1) })}>Next →</Link>}</div>}
        </div>
      </div>
    </div>);
}
