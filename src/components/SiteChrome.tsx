import Link from 'next/link';
import { ShoppingBag, Search, User } from 'lucide-react';
import { getUser, homeFor } from '@/lib/auth';
import { db } from '@/lib/db';
import { logout } from '@/app/actions/auth';

export const Logo = ({ light = false }: { light?: boolean }) => (
  <Link href="/" className="flex items-center gap-2.5">
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="20" r="18" fill="#B5543A" /><path d="M20 7 L27 20 L20 33 L13 20Z" fill="none" stroke="#FBF7EF" strokeWidth="1.8" /><circle cx="20" cy="20" r="3" fill="#D79B2B" /><path d="M7 20h6M27 20h6" stroke="#FBF7EF" strokeWidth="1.8" /></svg>
    <span className={`font-display text-[22px] leading-none tracking-tight ${light ? 'text-paper' : 'text-ink'}`}>Solomon <span className="italic">Bharat</span></span>
  </Link>
);

export async function SiteHeader() {
  const user = await getUser();
  const cart = user ? await db.cartItem.count({ where: { userId: user.id } }) : 0;
  const nav = [['/shop', 'Shop wholesale'], ['/states', 'By state'], ['/art-forms', 'Art forms'], ['/brands', 'Brands'], ['/rfq/new', 'Request a product']];
  return (
    <header className="sticky top-0 z-30 border-b border-sand bg-linen/90 backdrop-blur">
      <div className="bg-ink text-center text-[12px] text-paper/90 py-1.5 px-3">Delivered duty-paid (DDP) worldwide · Low MOQs · Verified Indian artisans</div>
      <div className="container-x flex h-[68px] items-center gap-6">
        <Logo />
        <nav className="hidden flex-1 items-center gap-0.5 lg:flex">{nav.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-sand/60 hover:text-ink">{l}</Link>)}</nav>
        <form action="/shop" className="relative ml-auto hidden xl:block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input name="q" aria-label="Search products" placeholder="Search block print, brass, pottery…" className="input w-56 pl-9 !rounded-full" /></form>
        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          {user ? (<>
            <Link href="/cart" className="btn-ghost relative !px-3" aria-label="Cart"><ShoppingBag size={18} />{cart > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-clay px-1 text-[10px] font-bold text-paper">{cart}</span>}</Link>
            <Link href={homeFor(user.role)} className="btn-outline btn-sm whitespace-nowrap"><User size={14} /> {user.role === 'BUYER' ? 'My account' : user.role === 'ADMIN' ? 'Admin' : user.role === 'SELLER' ? 'Brand portal' : 'Agent portal'}</Link>
            <form action={logout}><button className="btn-ghost btn-sm whitespace-nowrap">Sign out</button></form>
          </>) : (<><Link href="/login" className="btn-ghost btn-sm whitespace-nowrap">Sign in</Link><Link href="/register" className="btn-primary btn-sm whitespace-nowrap max-sm:hidden">Get wholesale prices</Link></>)}
        </div>
      </div>
      <nav className="container-x flex gap-1 overflow-x-auto pb-2 lg:hidden">{nav.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded-full border border-sand bg-paper px-3 py-1 text-xs font-medium">{l}</Link>)}</nav>
    </header>
  );
}

export function SiteFooter() {
  const cols: [string, [string, string][]][] = [
    ['Shop', [['/shop', 'All products'], ['/states', 'By state'], ['/art-forms', 'By art form'], ['/brands', 'Brands'], ['/rfq/new', 'Request a product']]],
    ['Partner', [['/sell', 'Sell with us'], ['/agents', 'Become an agent'], ['/apply/seller', 'Brand application'], ['/apply/agent', 'Agent application']]],
    ['Company', [['/about', 'Our story'], ['/how-it-works', 'How it works'], ['/contact', 'Contact'], ['/shipping', 'Shipping & DDP']]],
    ['Legal', [['/terms', 'Terms of sale'], ['/privacy', 'Privacy'], ['/returns', 'Returns'], ['/cookies', 'Cookies']]],
  ];
  return (
    <footer className="mt-24 bg-ink text-paper/80">
      <div className="motif opacity-50" />
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div><Logo light /><p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/65">Handmade India for the world’s independent retailers. Curated, verified and shipped duty-paid from the source.</p></div>
        {cols.map(([t, ls]) => <div key={t}><p className="mb-3 font-sans text-xs font-bold uppercase tracking-[0.16em] text-turmeric">{t}</p><ul className="space-y-2 text-sm">{ls.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-paper">{l}</Link></li>)}</ul></div>)}
      </div>
      <div className="border-t border-paper/10 py-5 text-center text-xs text-paper/50">© {new Date().getFullYear()} Solomon Bharat Private Limited · Made with care in India</div>
    </footer>
  );
}
