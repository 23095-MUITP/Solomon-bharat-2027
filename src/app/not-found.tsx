import Link from 'next/link';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
export default function NotFound() {
  return (<><SiteHeader /><main className="container-x grid min-h-[60vh] place-items-center py-16 text-center"><div><p className="eyebrow">Error 404</p><h1 className="mt-2 text-5xl">This page wandered off</h1><p className="mx-auto mt-4 max-w-md text-muted">The link may be old, or the product may have sold out. Let’s get you back to the craft.</p><div className="mt-6 flex justify-center gap-3"><Link href="/shop" className="btn-primary">Browse wholesale</Link><Link href="/rfq/new" className="btn-outline">Request a product</Link></div></div></main><SiteFooter /></>);
}
