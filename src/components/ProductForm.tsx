import { db } from '@/lib/db';
import type { Product, PriceTier, Variant } from '@prisma/client';
import { ProductFormClient } from './ProductFormClient';

// Guided product listing form (server wrapper: loads the choices, hands plain data to the client form).
export async function ProductForm({ action, product, admin = false, sellerId, error, commission = null, saved = false }: { action: (f: FormData) => Promise<void>; product?: (Product & { tiers: PriceTier[]; variants: Variant[] }) | null; admin?: boolean; sellerId?: string; error?: string; commission?: { first: number; repeat: number } | null; saved?: boolean }) {
  const [cats, states, arts, sellers] = await Promise.all([db.category.findMany({ orderBy: { sort: 'asc' } }), db.state.findMany({ orderBy: { name: 'asc' } }), db.artForm.findMany({ orderBy: { name: 'asc' } }), admin ? db.sellerProfile.findMany({ where: { status: 'APPROVED' }, orderBy: { brandName: 'asc' } }) : []]);
  const p = product;
  const data = {
    id: p?.id, name: p?.name ?? '', description: p?.description ?? '', categoryId: p?.categoryId ?? '', stateId: p?.stateId ?? '', artFormId: p?.artFormId ?? '', images: p?.images ?? [], materials: p?.materials ?? '', tags: p?.tags ?? [],
    srp: p?.srp ?? null, costPrice: p?.costPrice ?? null, agentDiscount: p?.agentDiscount ?? null, weightGrams: p?.weightGrams ?? null, leadTimeDays: p?.leadTimeDays ?? 21, customizable: p?.customizable ?? false, sampleAvailable: p?.sampleAvailable ?? true, samplePrice: p?.samplePrice ?? null,
    sku: p?.sku ?? '', caseSize: p?.caseSize ?? 1, madeToOrder: p?.madeToOrder ?? false, details: ((p?.details ?? {}) as Record<string, string>), status: p?.status ?? '', featured: p?.featured ?? false, sellerId: p?.sellerId ?? '',
    tiers: (p?.tiers ?? []).slice().sort((a, b) => a.minQty - b.minQty).map(t => ({ minQty: t.minQty, unitPrice: t.unitPrice })), variants: (p?.variants ?? []).map(v => ({ kind: v.kind, label: v.label })),
  };
  return <ProductFormClient action={action} product={data} error={error} admin={admin} sellerId={sellerId} cats={cats.map(c => ({ id: c.id, name: c.name }))} states={states.map(c => ({ id: c.id, name: c.name }))} arts={arts.map(c => ({ id: c.id, name: c.name }))} sellers={sellers.map(s => ({ id: s.id, name: s.brandName }))} commission={commission} canDraft={!p || p.status === 'DRAFT'} saved={saved} />;
}
