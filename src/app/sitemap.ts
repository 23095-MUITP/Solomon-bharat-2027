import type { MetadataRoute } from 'next';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const [products, states, arts, brands] = await Promise.all([db.product.findMany({ where: { status: 'LIVE' }, select: { slug: true, updatedAt: true } }), db.state.findMany({ select: { slug: true } }), db.artForm.findMany({ select: { slug: true } }), db.sellerProfile.findMany({ where: { status: 'APPROVED' }, select: { slug: true } })]);
  const fixed = ['', '/shop', '/states', '/art-forms', '/brands', '/sell', '/agents', '/how-it-works', '/rfq/new', '/contact', '/about', '/terms', '/privacy', '/shipping', '/returns'].map(p => ({ url: base + p }));
  return [...fixed, ...products.map(p => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt })), ...states.map(s => ({ url: `${base}/state/${s.slug}` })), ...arts.map(s => ({ url: `${base}/art-form/${s.slug}` })), ...brands.map(b => ({ url: `${base}/brand/${b.slug}` }))];
}
