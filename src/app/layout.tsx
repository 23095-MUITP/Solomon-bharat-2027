import type { Metadata } from 'next';
import './globals.css';
import { Tracker } from '@/components/Tracker';

export const metadata: Metadata = {
  title: { default: 'Solomon Bharat — Handmade India, wholesale', template: '%s · Solomon Bharat' },
  description: 'Wholesale handmade products from the artisans of India — curated by us, shipped DDP to your door. Low MOQs, verified makers, every state, every craft.',
  metadataBase: new URL(process.env.APP_URL || 'http://localhost:3000'),
  openGraph: { title: 'Solomon Bharat', description: 'Wholesale handmade India, delivered duty-paid.', type: 'website' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}<Tracker /></body></html>);
}
