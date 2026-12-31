'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { str, numOr, lines } from '@/lib/utils';
import { notifyUser, notifyAdmins, audit } from '@/lib/notify';
import { productDataFromForm, uniqueSlug, reviewProblems } from '@/lib/productForm';
import { agentPrice, unitPriceFor, basePrice } from '@/lib/pricing';
import { getSettings } from '@/lib/settings';

async function seller() { const u = await requireRole('SELLER'); if (!u.seller || u.seller.status !== 'APPROVED') redirect('/seller'); return u as typeof u & { seller: NonNullable<typeof u.seller> }; }

export async function saveSellerProduct(f: FormData) {
  const u = await seller(); const id = str(f, 'id'); const d = await productDataFromForm(f);
  const fail = (m: string): never => redirect(`/seller/products/${id || 'new'}?error=${encodeURIComponent(m)}`);
  const existing = id ? await db.product.findFirst({ where: { id, sellerId: u.seller.id } }) : null; if (id && !existing) redirect('/seller/products');
  const draft = str(f, 'intent') === 'draft' && (!existing || existing.status === 'DRAFT');
  if (!d.name) fail('Please give the product a name.');
  if (!draft) { const m = reviewProblems(d); if (m) fail(m); }
  const { tiers, variants, ...base } = d; const status = draft ? 'DRAFT' : 'PENDING_REVIEW';
  let pid = id;
  if (id) {
    await db.$transaction([db.priceTier.deleteMany({ where: { productId: id } }), db.variant.deleteMany({ where: { productId: id } }),
      db.product.update({ where: { id }, data: { ...base, categoryId: base.categoryId || existing!.categoryId, status, reviewNote: null, tiers: { create: tiers }, variants: { create: variants } } })]);
  } else {
    const cat = base.categoryId || (await db.category.findFirst({ orderBy: { sort: 'asc' } }))!.id;
    const p = await db.product.create({ data: { ...base, categoryId: cat, slug: await uniqueSlug(d.name), sellerId: u.seller.id, curated: false, status, tiers: { create: tiers }, variants: { create: variants } } }); pid = p.id;
  }
  if (draft) { await audit(u.id, 'seller.product.draft', 'Product', pid); redirect(`/seller/products/${pid}?saved=1`); }
  await notifyAdmins('Product awaiting review', `${u.seller.brandName}: ${d.name}`); await audit(u.id, 'seller.product.save', 'Product', pid);
  redirect('/seller/products?submitted=1');
}
export async function duplicateSellerProduct(f: FormData) {
  const u = await seller(); const p = await db.product.findFirst({ where: { id: str(f, 'id'), sellerId: u.seller.id }, include: { tiers: true, variants: true } }); if (!p) redirect('/seller/products');
  const { id: _i, slug: _s, createdAt: _c, updatedAt: _u, tiers, variants, ...rest } = p as any;
  const copy = await db.product.create({ data: { ...rest, details: rest.details ?? undefined, name: `${p.name} (copy)`, slug: await uniqueSlug(p.name), status: 'DRAFT', featured: false, reviewNote: null, tiers: { create: tiers.map((t: any) => ({ minQty: t.minQty, unitPrice: t.unitPrice })) }, variants: { create: variants.map((v: any) => ({ kind: v.kind, label: v.label })) } } });
  redirect(`/seller/products/${copy.id}?saved=1`);
}
export async function sellerOrderAction(f: FormData) {
  const u = await seller(); const id = str(f, 'id'), act = str(f, 'act');
  const o = await db.order.findFirst({ where: { id, sellerId: u.seller.id, paymentStatus: 'PAID' } }); if (!o) return;
  if (act === 'accept' && o.status === 'PAID') await db.order.update({ where: { id }, data: { status: 'CONFIRMED', timeline: { create: { status: 'CONFIRMED', note: 'Brand accepted the order', actor: u.seller.brandName } } } });
  if (act === 'dispatch' && ['CONFIRMED', 'PAID'].includes(o.status)) {
    await db.order.update({ where: { id }, data: { status: 'WITH_SELLER', sellerTracking: str(f, 'tracking') || null, timeline: { create: { status: 'WITH_SELLER', note: `Dispatched to our hub${str(f, 'tracking') ? ` — ${str(f, 'tracking')}` : ''}`, actor: u.seller.brandName } } } });
    await notifyAdmins(`Order ${o.number} dispatched to hub`, `${u.seller.brandName} sent the goods. Tracking: ${str(f, 'tracking') || 'n/a'}`);
  }
  revalidatePath('/seller/orders');
}
export async function respondRfq(f: FormData) {
  const u = await seller(); const rfqId = str(f, 'rfqId');
  if (!(await db.rfqAssignment.findUnique({ where: { rfqId_sellerId: { rfqId, sellerId: u.seller.id } } }))) return;
  await db.rfqQuote.create({ data: { rfqId, sellerId: u.seller.id, unitPrice: numOr(f, 'unitPrice'), moq: numOr(f, 'moq', 1), leadTimeDays: numOr(f, 'leadTimeDays', 28), note: str(f, 'note') || null, sentToBuyer: false } });
  await notifyAdmins('Brand quote received', `${u.seller.brandName} quoted on an RFQ`); revalidatePath('/seller/rfqs');
}
export async function saveBrandProfile(f: FormData) {
  const u = await seller();
  await db.sellerProfile.update({ where: { id: u.seller.id }, data: { tagline: str(f, 'tagline') || null, story: str(f, 'story') || null, logoUrl: str(f, 'logoUrl') || null, coverUrl: str(f, 'coverUrl') || null, website: str(f, 'website') || null, instagram: str(f, 'instagram') || null,
    bankDetails: { accountName: str(f, 'accountName'), accountNumber: str(f, 'accountNumber'), ifsc: str(f, 'ifsc'), bank: str(f, 'bank'), upi: str(f, 'upi') } } });
  redirect('/seller/profile?saved=1');
}

// ───────── Agent ─────────
async function agent() { const u = await requireRole('AGENT'); if (!u.agent || u.agent.status !== 'APPROVED') redirect('/agent'); return u as typeof u & { agent: NonNullable<typeof u.agent> }; }
export async function saveAgentSettings(f: FormData) {
  const u = await agent(); await db.agentProfile.update({ where: { id: u.agent.id }, data: { companyName: str(f, 'companyName') || u.agent.companyName, logoUrl: str(f, 'logoUrl') || null, defaultMarkup: numOr(f, 'defaultMarkup', 30), website: str(f, 'website') || null } });
  await db.user.update({ where: { id: u.id }, data: { phone: str(f, 'phone') || u.phone } }); redirect('/agent/settings?saved=1');
}
export async function createCatalogue(f: FormData) {
  const u = await agent(); const ids = f.getAll('productIds').map(String);
  if (!ids.length) redirect(`/agent/catalogues/new?error=${encodeURIComponent('Tick at least one product.')}`);
  const markup = numOr(f, 'markup', u.agent.defaultMarkup); const s = await getSettings();
  const products = await db.product.findMany({ where: { id: { in: ids }, status: 'LIVE' }, include: { tiers: true } });
  const items = products.map(p => { const unit = agentPrice(basePrice(p.tiers), p.agentDiscount ?? s.agentDiscount); const own = numOr(f, `price_${p.id}`, 0);
    return { productId: p.id, resale: own > 0 ? own : Math.round(unit * (1 + markup / 100) * 100) / 100, moq: p.moq }; });
  const c = await db.catalogue.create({ data: { agentId: u.id, title: str(f, 'title') || `Catalogue for ${str(f, 'clientCompany') || 'client'}`, clientName: str(f, 'clientName') || null, clientCompany: str(f, 'clientCompany') || null, note: str(f, 'note') || null, markupPercent: markup, items } });
  await audit(u.id, 'catalogue.create', 'Catalogue', c.id); redirect(`/agent/catalogues?created=${c.id}`);
}
export async function deleteCatalogue(f: FormData) { const u = await agent(); await db.catalogue.deleteMany({ where: { id: str(f, 'id'), agentId: u.id } }); revalidatePath('/agent/catalogues'); }
