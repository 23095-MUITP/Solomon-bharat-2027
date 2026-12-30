import { requireRole } from '@/lib/auth';
import { db } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { agentPrice, basePrice } from '@/lib/pricing';
import { CatalogueBuilder } from '@/components/CatalogueBuilder';
import { PageHeader } from '@/components/ui';
import { redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';
export default async function NewCatalogue({ searchParams }: { searchParams: { error?: string } }) {
  const u = await requireRole('AGENT'); if (u.agent?.status !== 'APPROVED') redirect('/agent'); const s = await getSettings();
  const products = await db.product.findMany({ where: { status: 'LIVE' }, include: { tiers: true, category: true, state: true }, orderBy: [{ category: { sort: 'asc' } }, { name: 'asc' }] });
  return (<><PageHeader title="Build a catalogue" sub="Choose products, answer a few questions, and get a branded PDF." />
    <CatalogueBuilder defaultMarkup={u.agent!.defaultMarkup} error={searchParams.error} products={products.map(p => ({ id: p.id, name: p.name, cat: p.category.name, state: p.state?.name ?? 'India', moq: p.moq, agentPrice: agentPrice(basePrice(p.tiers), p.agentDiscount ?? s.agentDiscount) }))} /></>);
}
