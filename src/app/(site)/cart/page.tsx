import { Inr } from '@/components/Inr';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { updateCartQty, removeCartItem } from '@/app/actions/commerce';
import { priceCart } from '@/lib/orders';
import { ProductImage } from '@/components/Art';
import { usd } from '@/lib/utils';
import { Empty } from '@/components/ui';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your cart' };
export default async function Cart() {
  const u = await getUser(); if (!u) redirect('/login?next=/cart');
  const c = await priceCart(u.id, u.role === 'AGENT' && u.agent?.status === 'APPROVED' ? 'AGENT' : u.role);
  return (<div className="container-x py-10"><h1 className="text-4xl">Your cart</h1>
    {!c.groups.length ? <div className="mt-8"><Empty text="Your cart is empty." cta={<Link href="/shop" className="btn-primary btn-sm">Browse products</Link>} /></div> : (
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]"><div className="space-y-6">{c.groups.map((g, gi) => (
        <section key={gi} className="card overflow-hidden"><div className="flex items-center justify-between border-b border-sand bg-sand/30 px-5 py-3 text-sm"><span className="font-semibold">{g.sample ? 'Samples · ' : ''}{g.sellerName}</span><span className="text-muted">Shipping (DDP) {g.shipping ? usd(g.shipping) : 'free'}</span></div>
          <ul className="divide-y divide-sand">{g.lines.map(l => (<li key={l.item.id} className="flex gap-4 p-4"><div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-sand"><ProductImage src={l.product.images[0]} seed={l.product.slug} className="h-full w-full" /></div>
            <div className="flex-1"><Link href={`/product/${l.product.slug}`} className="font-display text-lg leading-snug hover:underline">{l.product.name}</Link><p className="text-xs text-muted">{l.item.variantLabel && `${l.item.variantLabel} · `}{usd(l.unit)} / unit{l.item.sample && ' · sample'}</p>{l.item.note && <p className="mt-1 text-xs italic text-muted">“{l.item.note}”</p>}
              <div className="mt-2 flex items-center gap-3">{!l.item.sample && <form action={updateCartQty} className="flex items-center gap-2"><input type="hidden" name="id" value={l.item.id} /><input name="qty" type="number" min={l.product.moq} defaultValue={l.item.qty} className="input !w-24 !py-1.5" /><button className="btn-outline btn-sm">Update</button></form>}<form action={removeCartItem}><input type="hidden" name="id" value={l.item.id} /><button className="btn-ghost btn-sm text-clay" aria-label="Remove"><Trash2 size={14} /></button></form></div></div>
            <p className="font-display text-lg">{usd(l.total)}</p></li>))}</ul></section>))}</div>
        <aside className="card stitch h-fit p-6"><h3 className="text-xl">Summary</h3><dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-muted">Items</dt><dd>{usd(c.subtotal)}</dd></div><div className="flex justify-between"><dt className="text-muted">Shipping (DDP)</dt><dd>{c.shipping ? usd(c.shipping) : 'Free'}</dd></div><div className="flex justify-between border-t border-dashed border-sand pt-3 text-base font-semibold"><dt>Total</dt><dd className="text-right"><span className="block font-display text-2xl">{usd(c.total)}</span><Inr usd={c.total} /></dd></div></dl>
          <p className="mt-3 text-xs text-muted">Duties and taxes are included — nothing more to pay on delivery. Orders from different brands ship as separate parcels after our quality check.</p><Link href="/checkout" className="btn-primary mt-5 w-full">Checkout</Link></aside></div>)}</div>);
}
