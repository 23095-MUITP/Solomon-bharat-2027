import { LayoutDashboard, Package, ShoppingBag, FileText, Wallet, UserCog } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { PortalShell } from '@/components/PortalShell';
import { SUGGESTIONS } from '@/lib/ai';
export const dynamic = 'force-dynamic';
export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole('SELLER'); const i = (C: any) => <C size={17} />;
  const nav = [{ href: '/seller', label: 'Dashboard', icon: i(LayoutDashboard) }, { href: '/seller/products', label: 'My products', icon: i(Package) }, { href: '/seller/orders', label: 'Orders', icon: i(ShoppingBag) }, { href: '/seller/rfqs', label: 'Sourcing requests', icon: i(FileText) }, { href: '/seller/payouts', label: 'Payouts', icon: i(Wallet) }, { href: '/seller/profile', label: 'Brand profile', icon: i(UserCog) }];
  return <PortalShell nav={nav} title="Brand portal" user={u} suggestions={SUGGESTIONS.SELLER}>{children}</PortalShell>;
}
