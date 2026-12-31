import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { AIAssistant } from '@/components/AIAssistant';
import { VerifyBanner } from '@/components/VerifyBanner';
import { SUGGESTIONS } from '@/lib/ai';
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser(); if (!u) redirect('/login?next=/account'); if (u.role !== 'BUYER') redirect(u.role === 'ADMIN' ? '/admin' : u.role === 'SELLER' ? '/seller' : '/agent');
  const tabs = [['/account', 'Overview'], ['/account/orders', 'Orders'], ['/account/rfqs', 'My requests'], ['/account/wishlist', 'Saved']];
  return (<div className="container-x py-8"><div className="mb-6 flex flex-wrap gap-1.5">{tabs.map(([h, l]) => <Link key={h} href={h} className="rounded-full border border-sand bg-paper px-4 py-1.5 text-sm font-medium hover:border-clay">{l}</Link>)}</div><VerifyBanner />{children}<AIAssistant suggestions={SUGGESTIONS.BUYER} title="Ask for help" /></div>);
}
