import type { Metadata } from 'next';
import './globals.css';
import { Tracker } from '@/components/Tracker';

const base = process.env.APP_URL || 'http://localhost:3000';
export const metadata: Metadata = {
  title: { default: 'Solomon Bharat — Handmade India, wholesale', template: '%s · Solomon Bharat wholesale' },
  description: 'Wholesale handmade products from the artisans of India — curated by us, shipped DDP to your door. Low MOQs, verified makers, every state, every craft.',
  metadataBase: new URL(base),
  alternates: { canonical: './' },
  openGraph: { title: 'Solomon Bharat — Handmade India, wholesale', description: 'Wholesale handmade India, delivered duty-paid.', type: 'website', siteName: 'Solomon Bharat' },
  twitter: { card: 'summary_large_image', title: 'Solomon Bharat — Handmade India, wholesale', description: 'Wholesale handmade India, delivered duty-paid.' },
};
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${base}/#org`, name: 'Solomon Bharat Private Limited', alternateName: 'Solomon Bharat', url: base, areaServed: 'Worldwide', description: 'B2B wholesale of handmade Indian products, shipped duty-paid.', contactPoint: { '@type': 'ContactPoint', contactType: 'sales', url: `${base}/contact` } },
    { '@type': 'WebSite', '@id': `${base}/#site`, url: base, name: 'Solomon Bharat', publisher: { '@id': `${base}/#org` }, potentialAction: { '@type': 'SearchAction', target: `${base}/shop?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
  ],
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}<Tracker /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /></body></html>);
}
