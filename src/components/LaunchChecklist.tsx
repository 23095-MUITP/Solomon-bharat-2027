import Link from 'next/link';
import { db } from '@/lib/db';
// Shown on the admin dashboard until the shop is ready for visitors.
export async function LaunchChecklist() {
  const [products, brands, photos] = await Promise.all([db.product.count({ where: { status: 'LIVE' } }), db.sellerProfile.count({ where: { status: 'APPROVED' } }), db.setting.findUnique({ where: { key: 'tileImages' } })]);
  const env = (k: string) => !!process.env[k];
  const items: [boolean, string, string, string][] = [
    [products >= 10, `Add products (${products} live — aim for 30+ before sharing the link)`, '/admin/products', 'Import CSV'],
    [!!photos || products > 0, 'Add photos for the home page and state / art-form tiles', '/admin/photos', 'Open Photos'],
    [env('RAZORPAY_KEY_ID'), 'Connect payments (Razorpay keys in Vercel)', '/admin/settings', 'See how'],
    [env('RESEND_API_KEY'), 'Connect email so signups, resets and orders send (Resend key)', '/admin/outbox', 'See Outbox'],
    [env('R2_BUCKET') || env('CLOUDINARY_CLOUD_NAME'), 'Connect photo uploads (Cloudflare R2 keys in Vercel)', '/admin/settings', 'See how'],
    [env('ANTHROPIC_API_KEY'), 'Turn on the full AI assistant (Anthropic key)', '/admin/settings', 'See how'],
    [brands > 0, 'Invite your first brand to apply at /sell', '/admin/applications', 'Applications'],
  ];
  const left = items.filter(i => !i[0]); if (!left.length) return null;
  return (<div className="card stitch mb-6 p-5"><p className="eyebrow">Launch checklist</p><h3 className="text-xl">{items.length - left.length} of {items.length} done</h3>
    <ul className="mt-3 grid gap-2 text-sm md:grid-cols-2">{items.map(([ok, t, h, c], i) => <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-sand/30 px-3 py-2"><span className={ok ? 'text-muted line-through' : ''}>{ok ? '✓ ' : '○ '}{t}</span>{!ok && <Link href={h} className="btn-outline btn-sm shrink-0">{c}</Link>}</li>)}</ul></div>);
}
