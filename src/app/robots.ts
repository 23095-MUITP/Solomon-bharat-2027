import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.APP_URL || '').replace(/\/$/, '');
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/seller', '/agent/', '/account', '/cart', '/checkout', '/api'] }], ...(base ? { sitemap: `${base}/sitemap.xml` } : {}) };
}
