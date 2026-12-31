import Link from 'next/link';
import { db } from '@/lib/db';
// Shown on the brand dashboard until the brand profile and first listings are complete.
export async function SellerChecklist({ seller }: { seller: { id: string; logoUrl: string | null; coverUrl: string | null; tagline: string | null; story: string | null; bankDetails: unknown } }) {
  const [listed, live] = await Promise.all([
    db.product.count({ where: { sellerId: seller.id, status: { in: ['PENDING_REVIEW', 'LIVE'] } } }),
    db.product.count({ where: { sellerId: seller.id, status: 'LIVE' } }),
  ]);
  const bank: any = seller.bankDetails ?? {};
  const items: [boolean, string, string, string][] = [
    [!!seller.logoUrl, 'Upload your brand logo', '/seller/profile', 'Add logo'],
    [!!seller.coverUrl, 'Add a cover photo for your brand page', '/seller/profile', 'Add photo'],
    [!!seller.tagline && (seller.story ?? '').trim().length >= 80, 'Write your tagline and brand story (a few sentences about who makes your products)', '/seller/profile', 'Write story'],
    [!!bank.accountNumber && !!bank.ifsc, 'Add your payout bank details (private)', '/seller/profile', 'Add details'],
    [listed >= 5, `List your first 5 products (${Math.min(listed, 5)} of 5 added)`, '/seller/products/new', 'Add product'],
    [live >= 1, 'Get your first product live (we review every product before it goes live)', '/seller/products', 'My products'],
  ];
  const left = items.filter(i => !i[0]); if (!left.length) return null;
  const done = items.length - left.length;
  return (<div className="card stitch mb-6 p-5"><p className="eyebrow">Brand checklist</p><h3 className="text-xl">{done} of {items.length} done</h3>
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-sage" style={{ width: `${(done / items.length) * 100}%` }} /></div>
    <p className="mt-2 text-sm text-muted">Complete these so buyers trust your brand and your products can go live.</p>
    <ul className="mt-3 grid gap-2 text-sm md:grid-cols-2">{items.map(([ok, t, h, c], i) => <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-sand/30 px-3 py-2"><span className={ok ? 'text-muted line-through' : ''}>{ok ? '✓ ' : '○ '}{t}</span>{!ok && <Link href={h} className="btn-outline btn-sm shrink-0">{c}</Link>}</li>)}</ul></div>);
}
