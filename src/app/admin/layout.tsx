import { LayoutDashboard, ClipboardCheck, Package, ShoppingBag, FileText, Users, Store, Handshake, Wallet, Tags, Mail, Settings, ScrollText } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { PortalShell } from '@/components/PortalShell';
import { SUGGESTIONS } from '@/lib/ai';
export const dynamic = 'force-dynamic';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireRole('ADMIN');
  const [apps, prods, rfqs, orders, msgTotal, msgDone] = await Promise.all([
    Promise.all([db.sellerProfile.count({ where: { status: { in: ['APPLIED', 'MORE_INFO'] } } }), db.agentProfile.count({ where: { status: { in: ['APPLIED', 'MORE_INFO'] } } })]).then(a => a[0] + a[1]),
    db.product.count({ where: { status: 'PENDING_REVIEW' } }), db.rfq.count({ where: { status: 'NEW' } }), db.order.count({ where: { status: 'PAID' } }), db.contactMessage.count(), db.setting.count({ where: { key: { startsWith: 'mh:' } } })]);
  const msgs = Math.max(0, msgTotal - msgDone);
  const i = (C: any) => <C size={17} />;
  const nav = [
    { href: '/admin', label: 'Dashboard', icon: i(LayoutDashboard) }, { href: '/admin/applications', label: 'Applications', icon: i(ClipboardCheck), badge: apps },
    { href: '/admin/products', label: 'Products', icon: i(Package), badge: prods }, { href: '/admin/orders', label: 'Orders', icon: i(ShoppingBag), badge: orders },
    { href: '/admin/rfqs', label: 'RFQs', icon: i(FileText), badge: rfqs }, { href: '/admin/buyers', label: 'Buyers', icon: i(Users) },
    { href: '/admin/sellers', label: 'Brands', icon: i(Store) }, { href: '/admin/agents', label: 'Agents', icon: i(Handshake) },
    { href: '/admin/payouts', label: 'Payouts', icon: i(Wallet) }, { href: '/admin/taxonomy', label: 'States & art forms', icon: i(Tags) }, { href: '/admin/photos', label: 'Photos', icon: i(Tags) },
    { href: '/admin/messages', label: 'Messages', icon: i(Mail), badge: msgs }, { href: '/admin/outbox', label: 'Outbox', icon: i(Mail) }, { href: '/admin/audit', label: 'Audit log', icon: i(ScrollText) }, { href: '/admin/settings', label: 'Settings', icon: i(Settings) }];
  return <PortalShell nav={nav} title="Admin" user={u} suggestions={SUGGESTIONS.ADMIN}>{children}</PortalShell>;
}
