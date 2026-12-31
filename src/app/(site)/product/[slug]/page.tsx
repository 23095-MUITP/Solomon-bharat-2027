import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Heart, Lock, Star, Truck, Palette, Package } from 'lucide-react';
import { db } from '@/lib/db';
import { viewer } from '@/lib/viewer';
import { getSettings } from '@/lib/settings';
import { track } from '@/lib/track';
import { ProductImage } from '@/components/Art';
import { ProductCard, productInclude } from '@/components/ProductCard';
import { addToCart, toggleWishlist, addReview } from '@/app/actions/commerce';
import { sortTiers, agentPrice } from '@/lib/pricing';
import { usd, dateFmt } from '@/lib/utils';
import { Notice, Field } from '@/components/ui';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await db.product.findUnique({ where: { slug: params.slug } });
  return p ? { title: p.name.length > 45 ? { absolute: p.name } : p.name, description: (p.description.length >= 120 ? p.description : `${p.description} Wholesale from verified Indian makers, low MOQs, shipped duty-paid.`).slice(0, 158) } : {};
}
export default async function ProductPage({ params, searchParams }: { params: { slug: string }; searchParams: { error?: string } }) {
  const { user, kind } = await viewer(); const s = await getSettings();
  const p = await db.product.findUnique({ where: { slug: params.slug }, include: { ...productInclude, category: true, variants: true, reviews: { where: { approved: true }, include: { user: true }, orderBy: { createdAt: 'desc' }, take: 10 } } });
  if (!p || (p.status !== 'LIVE' && user?.role !== 'ADMIN' && user?.seller?.id !== p.sellerId)) notFound();
  await track('product_view', user?.id ?? null, { name: p.name, sellerId: p.sellerId });
  const [related, wished, canReview] = await Promise.all([
    db.product.findMany({ where: { status: 'LIVE', id: { not: p.id }, OR: [{ stateId: p.stateId }, { artFormId: p.artFormId }, { categoryId: p.categoryId }] }, include: productInclude, take: 4 }),
    user ? db.wishlist.findUnique({ where: { userId_productId: { userId: user.id, productId: p.id } } }) : null,
    user ? db.orderItem.count({ where: { productId: p.id, order: { buyerId: user.id, status: 'DELIVERED' } } }) : 0]);
  const tiers = sortTiers(p.tiers); const disc = p.agentDiscount ?? s.agentDiscount; const show = (n: number) => kind === 'AGENT' ? agentPrice(n, disc) : n;
  const avg = p.reviews.length ? p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length : 0;
  const kinds = [...new Set(p.variants.map(v => v.kind))];
  return (
    <div className="container-x py-8">
      <nav className="mb-5 text-xs text-muted"><Link href="/shop" className="hover:text-ink">Shop</Link> / <Link href={`/shop?cat=${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link> / <span className="text-ink">{p.name}</span></nav>
      {searchParams.error && <Notice kind="error">{searchParams.error}</Notice>}
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="stitch card overflow-hidden"><div className="aspect-square"><ProductImage src={p.images[0]} seed={p.slug} hue={p.artForm?.hue ?? p.state?.hue} alt={p.name} className="h-full w-full" /></div></div>
          {p.images.length > 1 && <div className="mt-3 grid grid-cols-5 gap-2">{p.images.slice(1, 6).map(i => <div key={i} className="aspect-square overflow-hidden rounded-xl border border-sand"><ProductImage src={i} seed={i} className="h-full w-full" /></div>)}</div>}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-clay">{p.state && <Link href={`/state/${p.state.slug}`} className="hover:underline">{p.state.name}</Link>}{p.artForm && <> · <Link href={`/art-form/${p.artForm.slug}`} className="hover:underline">{p.artForm.name}</Link></>}</p>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: p.images, category: p.category.name, brand: { '@type': 'Brand', name: p.seller?.brandName ?? 'Solomon Bharat' } }) }} />
          <h1 className="mt-2 text-3xl leading-tight md:text-[40px]">{p.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
            {p.seller ? <Link href={`/brand/${p.seller.slug}`} className="link">by {p.seller.brandName}</Link> : <span className="badge bg-ink text-paper">Curated by Solomon Bharat</span>}
            {avg > 0 && <span className="flex items-center gap-1 text-turmeric"><Star size={14} fill="currentColor" /> {avg.toFixed(1)} <span className="text-muted">({p.reviews.length})</span></span>}
          </div>
          <p className="mt-5 leading-relaxed text-ink/80">{p.description}</p>
          {/* Pricing */}
          <div className="card mt-6 p-5">
            {kind === 'ANON' ? (<div className="flex flex-col items-start gap-3"><p className="flex items-center gap-2 font-semibold text-indigo"><Lock size={16} /> Wholesale prices unlock after sign-up</p><p className="text-sm text-muted">Free account · See MOQs, quantity breaks and suggested retail price.</p><div className="flex gap-2"><Link href={`/register?next=/product/${p.slug}`} className="btn-primary">Create free account</Link><Link href={`/login?next=/product/${p.slug}`} className="btn-outline">Sign in</Link></div></div>) : (<>
              <div className="flex items-baseline justify-between"><p className="font-display text-3xl">{usd(show(tiers[0].unitPrice))}<span className="font-sans text-sm text-muted"> /unit · wholesale{kind === 'AGENT' ? ' (agent rate)' : ''}</span></p>{p.srp && <p className="text-sm text-muted">Suggested retail <b className="text-ink">{usd(p.srp, 0)}</b></p>}</div>
              <table className="mt-4 w-full text-sm"><thead><tr className="text-left text-[11px] uppercase tracking-wider text-muted"><th className="pb-1.5">Quantity</th><th className="pb-1.5">Price / unit</th><th className="pb-1.5 text-right">You save</th></tr></thead><tbody>
                {tiers.map((t, i) => <tr key={t.minQty} className="border-t border-dashed border-sand"><td className="py-1.5">{t.minQty}{tiers[i + 1] ? `–${tiers[i + 1].minQty - 1}` : '+'} pcs</td><td className="font-semibold">{usd(show(t.unitPrice))}</td><td className="text-right text-sage">{i ? `${Math.round((1 - t.unitPrice / tiers[0].unitPrice) * 100)}%` : '—'}</td></tr>)}</tbody></table></>)}
          </div>
          {kind !== 'ANON' && (user?.role === 'BUYER' || user?.role === 'AGENT') && (
            <form action={addToCart} className="mt-5 space-y-4"><input type="hidden" name="productId" value={p.id} /><input type="hidden" name="slug" value={p.slug} />
              {kinds.map(k => <Field key={k} label={k}><select name="variant" className="input"><option value="">Choose {k.toLowerCase()}</option>{p.variants.filter(v => v.kind === k).map(v => <option key={v.id}>{v.label}</option>)}</select></Field>)}
              <div className="grid grid-cols-2 gap-3"><Field label={`Quantity (MOQ ${p.moq}${p.caseSize > 1 ? `, packs of ${p.caseSize}` : ''})`}><input name="qty" type="number" min={p.moq} step={p.caseSize || 1} defaultValue={p.moq} className="input" /></Field><Field label="Lead time"><p className="input !bg-sand/40">{p.leadTimeDays} days + shipping</p></Field></div>
              {p.customizable && <Field label="Customisation (optional)" hint="Colour, size, logo or packaging — we’ll confirm feasibility."><textarea name="note" className="input" placeholder="e.g. 12 in marigold, with our logo on the hang-tag" /></Field>}
              <div className="flex flex-wrap gap-2"><button name="mode" value="bulk" className="btn-primary flex-1">Add to cart</button>{p.sampleAvailable && <button name="mode" value="sample" className="btn-outline">Order sample · {usd(p.samplePrice ?? tiers[0].unitPrice)}</button>}</div>
            </form>)}
          {user && <form action={toggleWishlist} className="mt-3"><input type="hidden" name="productId" value={p.id} /><input type="hidden" name="slug" value={p.slug} /><button className="btn-ghost btn-sm"><Heart size={15} fill={wished ? '#B5543A' : 'none'} className="text-clay" /> {wished ? 'Saved' : 'Save for later'}</button></form>}
          <ul className="mt-6 grid gap-2.5 text-sm text-ink/80 sm:grid-cols-2"><li className="flex gap-2"><Truck size={17} className="mt-0.5 text-clay" /> Shipped DDP — duties &amp; taxes paid</li><li className="flex gap-2"><Package size={17} className="mt-0.5 text-clay" /> Inspected at our hub before dispatch</li>{p.customizable && <li className="flex gap-2"><Palette size={17} className="mt-0.5 text-clay" /> Customisation available</li>}<li className="flex gap-2"><Star size={17} className="mt-0.5 text-clay" /> {p.materials || 'Handmade by artisans'}</li></ul>
          {(() => { const dt = (p.details ?? {}) as Record<string, string>; const rows: [string, string][] = ([['Dimensions', dt.dimensions], ['Weight', p.weightGrams ? `${p.weightGrams} g` : ''], ['Care', dt.care], ['Packaging', dt.packaging], ['Sold in packs of', p.caseSize > 1 ? String(p.caseSize) : ''], ['Availability', p.madeToOrder ? 'Made to order' : 'Ready to ship'], ['SKU', p.sku ?? '']] as [string, string][]).filter(r => r[1]); return rows.length ? <dl className="mt-6 grid gap-x-6 gap-y-2 rounded-xl border border-sand p-4 text-sm sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 sm:block"><dt className="text-xs font-semibold uppercase tracking-wider text-muted">{k}</dt><dd>{v}</dd></div>)}</dl> : null; })()}
          {(p.details as any)?.process && <div className="mt-4"><h2 className="text-lg">How it is made</h2><p className="mt-1 whitespace-pre-line text-sm text-ink/80">{(p.details as any).process}</p></div>}
          <p className="mt-6 text-sm text-muted">Can’t find the exact style or quantity? <Link href={`/rfq/new?product=${encodeURIComponent(p.name)}`} className="link">Request a custom quote →</Link></p>
        </div>
      </div>
      <section className="mt-16"><h2 className="mb-5 text-2xl">Reviews</h2>
        {p.reviews.length ? <div className="grid gap-4 md:grid-cols-2">{p.reviews.map(r => <div key={r.id} className="card p-4"><div className="flex items-center gap-1 text-turmeric">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={14} fill="currentColor" />)}</div><p className="mt-2 text-sm">{r.body}</p><p className="mt-2 text-xs text-muted">{r.user.name.split(' ')[0]} · {dateFmt(r.createdAt)}</p></div>)}</div> : <p className="text-sm text-muted">No reviews yet. Verified buyers can review after delivery.</p>}
        {canReview > 0 && <form action={addReview} className="card mt-5 grid max-w-xl gap-3 p-4"><input type="hidden" name="productId" value={p.id} /><input type="hidden" name="slug" value={p.slug} /><Field label="Rating"><select name="rating" className="input" defaultValue="5">{[5, 4, 3, 2, 1].map(n => <option key={n}>{n}</option>)}</select></Field><Field label="Your review"><textarea name="body" className="input" required /></Field><button className="btn-primary w-fit">Post review</button></form>}
      </section>
      {related.length > 0 && <section className="mt-16"><h2 className="mb-5 text-2xl">You may also like</h2><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{related.map(r => <ProductCard key={r.id} p={r} viewer={kind} agentDiscount={s.agentDiscount} />)}</div></section>}
    </div>);
}
