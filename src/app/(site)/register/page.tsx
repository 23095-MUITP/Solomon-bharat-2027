import Link from 'next/link';
import { BuyerSignupForm } from '@/components/BuyerSignupForm';
export const metadata = { title: 'Create your wholesale account' };
export default function Register({ searchParams }: { searchParams: { error?: string } }) {
  return (<div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_1.4fr]">
    <div><p className="eyebrow">Free for retailers</p><h1 className="text-4xl md:text-5xl">Unlock wholesale prices</h1><p className="mt-4 text-muted">One account lets you see wholesale prices and MOQs, order samples, place bulk orders and request custom products.</p>
      <ul className="mt-6 space-y-3 text-sm">{['Wholesale prices & suggested retail prices', 'Low MOQs from 6 pieces', 'DDP shipping — duties paid', 'Request any product, any quantity'].map(t => <li key={t} className="flex gap-2"><span className="text-sage">✓</span>{t}</li>)}</ul>
      <p className="mt-8 text-sm text-muted">Already have an account? <Link href="/login" className="link">Sign in</Link>. Selling? <Link href="/apply/seller" className="link">Apply as a brand</Link>. Reselling? <Link href="/apply/agent" className="link">Become an agent</Link>.</p></div>
    <div className="card stitch p-6 md:p-8"><BuyerSignupForm error={searchParams.error} /></div></div>);
}
