import Link from 'next/link';
import { Logo } from './SiteChrome';
import { AIAssistant } from './AIAssistant';
import { logout } from '@/app/actions/auth';
import { LogOut, Home } from 'lucide-react';
import type { ReactNode } from 'react';

export type NavItem = { href: string; label: string; icon: ReactNode; badge?: number };
export function PortalShell({ nav, title, user, children, suggestions }: { nav: NavItem[]; title: string; user: { name: string; email: string }; children: ReactNode; suggestions: string[] }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="border-b border-sand bg-paper/80 md:sticky md:top-0 md:h-screen md:overflow-y-auto md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-5 py-4 md:block"><Logo /><p className="eyebrow mt-0 md:mt-3">{title}</p></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:gap-0.5 md:px-3">{nav.map(n => (
          <Link key={n.href} href={n.href} className="flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium text-ink/75 transition hover:bg-sand/60 hover:text-ink"><span className="text-clay">{n.icon}</span>{n.label}{!!n.badge && <span className="ml-auto rounded-full bg-clay px-1.5 py-0.5 text-[10px] font-bold text-paper">{n.badge}</span>}</Link>))}</nav>
        <div className="hidden border-t border-sand p-4 md:block"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p>
          <div className="mt-3 flex gap-2"><Link href="/" className="btn-outline btn-sm"><Home size={13} /> Site</Link><form action={logout}><button className="btn-ghost btn-sm"><LogOut size={13} /> Sign out</button></form></div></div>
      </aside>
      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">{children}</main>
      <AIAssistant suggestions={suggestions} />
    </div>);
}
