import { LayoutDashboard, BookOpen, Settings } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { PortalShell } from '@/components/PortalShell';
import { SUGGESTIONS } from '@/lib/ai';
export const dynamic = 'force-dynamic';
export default async function AgentLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole('AGENT'); const i = (C: any) => <C size={17} />;
  const nav = [{ href: '/agent', label: 'Dashboard', icon: i(LayoutDashboard) }, { href: '/agent/catalogues', label: 'My catalogues', icon: i(BookOpen) }, { href: '/agent/settings', label: 'Branding & settings', icon: i(Settings) }];
  return <PortalShell nav={nav} title="Agent portal" user={u} suggestions={SUGGESTIONS.AGENT}>{children}</PortalShell>;
}
