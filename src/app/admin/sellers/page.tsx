import Link from 'next/link';
import { db } from '@/lib/db';
import { updateSellerTerms, setUserStatus } from '@/app/actions/admin';
import { PageHeader, Status } from '@/components/ui';
import { usd } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function AdminSellers() {
  const sellers = await db.sellerProfile.findMany({ include: { user: true, state: true, _count: { select: { products: true, orders: true } }, orders: { where: { paymentStatus: 'PAID' }, select: { subtotal: true } } }, orderBy: { createdAt: 'desc' } });
  return (<><PageHeader title="Brands" sub="Everyone who sells on the marketplace. Commission is per brand (default 25% first order, 15% repeat; 0% for buyers they refer)." />
    <div className="card overflow-x-auto"><table className="table-x"><thead><tr><th>Brand</th><th>Location</th><th>Status</th><th>Products</th><th className="text-right">GMV</th><th>Commission %</th><th>Referral link</th><th /></tr></thead><tbody>{sellers.map(s => <tr key={s.id}><td><Link className="link font-semibold" href={`/brand/${s.slug}`}>{s.brandName}</Link><br /><span className="text-xs text-muted">{s.user.email}</span></td><td>{s.city}{s.state ? `, ${s.state.name}` : ''}</td><td><Status s={s.status} /></td><td>{s._count.products}</td><td className="text-right">{usd(s.orders.reduce((a, o) => a + o.subtotal, 0), 0)}</td>
      <td><form action={updateSellerTerms} className="flex items-center gap-1"><input type="hidden" name="id" value={s.id} /><input name="commissionFirst" defaultValue={s.commissionFirst} className="input !w-16 !py-1" /><input name="commissionRepeat" defaultValue={s.commissionRepeat} className="input !w-16 !py-1" /><button className="btn-outline btn-sm">Save</button></form></td><td className="font-mono text-xs">/r/{s.referralCode}</td>
      <td><form action={setUserStatus}><input type="hidden" name="id" value={s.userId} /><input type="hidden" name="status" value={s.user.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'} /><button className="btn-ghost btn-sm">{s.user.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}</button></form></td></tr>)}</tbody></table></div></>);
}
