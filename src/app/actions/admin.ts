'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireRole, hash } from '@/lib/auth';
import { str, numOr, slugify, lines, rand } from '@/lib/utils';
import { notifyUser, audit } from '@/lib/notify';
import { setSetting } from '@/lib/settings';
import { productDataFromForm, uniqueSlug, parseCsv, parseTiers, parseVariants } from '@/lib/productForm';

const admin = () => requireRole('ADMIN');
const done = (path: string) => { revalidatePath(path); };

export async function addSpend(f: FormData) { const a = await admin(); await db.spendEntry.create({ data: { month: str(f, 'month'), channel: str(f, 'channel'), amount: numOr(f, 'amount') } }); await audit(a.id, 'spend.add'); done('/admin'); }

export async function reviewSeller(f: FormData) {
  const a = await admin(); const id = str(f, 'id'), d = str(f, 'decision');
  const s = await db.sellerProfile.findUnique({ where: { id }, include: { user: true } }); if (!s) return;
  const status = d === 'approve' ? 'APPROVED' : d === 'reject' ? 'REJECTED' : 'MORE_INFO';
  await db.sellerProfile.update({ where: { id }, data: { status, adminNotes: str(f, 'note') || null, commissionFirst: numOr(f, 'commissionFirst', s.commissionFirst), commissionRepeat: numOr(f, 'commissionRepeat', s.commissionRepeat) } });
  await db.user.update({ where: { id: s.userId }, data: { status: status === 'APPROVED' ? 'ACTIVE' : 'PENDING' } });
  const msg = status === 'APPROVED' ? 'Great news — your brand is approved! Sign in to your brand portal to add products.' : status === 'REJECTED' ? 'Thank you for applying. We are not able to onboard your brand at this time.' : `We need a little more information: ${str(f, 'note')}`;
  await notifyUser(s.user, 'Your Solomon Bharat application', msg); await audit(a.id, `seller.${d}`, 'SellerProfile', id); done('/admin/applications');
}
export async function reviewAgent(f: FormData) {
  const a = await admin(); const id = str(f, 'id'), d = str(f, 'decision');
  const g = await db.agentProfile.findUnique({ where: { id }, include: { user: true } }); if (!g) return;
  const status = d === 'approve' ? 'APPROVED' : d === 'reject' ? 'REJECTED' : 'MORE_INFO';
  await db.agentProfile.update({ where: { id }, data: { status, adminNotes: str(f, 'note') || null } });
  await db.user.update({ where: { id: g.userId }, data: { status: status === 'APPROVED' ? 'ACTIVE' : 'PENDING' } });
  await notifyUser(g.user, 'Your agent application', status === 'APPROVED' ? 'You are approved as a Solomon Bharat agent. Sign in to see agent rates and build catalogues.' : status === 'REJECTED' ? 'Thank you for applying. We are not able to approve your agent account right now.' : `We need more information: ${str(f, 'note')}`);
  await audit(a.id, `agent.${d}`, 'AgentProfile', id); done('/admin/applications');
}
export async function verifyBuyer(f: FormData) { const a = await admin(); const id = str(f, 'id'); await db.buyerProfile.update({ where: { id }, data: { verified: f.get('verify') === '1' } }); await audit(a.id, 'buyer.verify', 'BuyerProfile', id); done('/admin/buyers'); }
export async function setUserStatus(f: FormData) { const a = await admin(); const id = str(f, 'id'); if (id === a.id) return; await db.user.update({ where: { id }, data: { status: str(f, 'status') as any } }); await audit(a.id, 'user.status', 'User', id, { status: str(f, 'status') }); done('/admin/buyers'); done('/admin/sellers'); done('/admin/agents'); }
export async function resetPassword(f: FormData) { const a = await admin(); const pw = 'SB-' + rand(8); await db.user.update({ where: { id: str(f, 'id') }, data: { passwordHash: await hash(pw) } }); await audit(a.id, 'user.reset_password', 'User', str(f, 'id')); redirect(`/admin/buyers?temp=${encodeURIComponent(pw)}`); }

export async function reviewProduct(f: FormData) {
  const a = await admin(); const id = str(f, 'id'), d = str(f, 'decision');
  const p = await db.product.update({ where: { id }, data: { status: d === 'approve' ? 'LIVE' : 'REJECTED', reviewNote: str(f, 'note') || null }, include: { seller: { include: { user: true } } } });
  if (p.seller) await notifyUser(p.seller.user, `Product ${d === 'approve' ? 'approved' : 'needs changes'}: ${p.name}`, d === 'approve' ? 'Your product is now live.' : str(f, 'note') || 'Please review and resubmit.');
  await audit(a.id, `product.${d}`, 'Product', id); done('/admin/products');
}
export async function saveCuratedProduct(f: FormData) {
  const a = await admin(); const id = str(f, 'id'); const d = await productDataFromForm(f);
  if (!d.name || !d.categoryId || !d.tiers.length) redirect(`/admin/products/${id || 'new'}?error=${encodeURIComponent('Name, category and at least one price tier (e.g. 12:6.20) are required.')}`);
  const extra = { costPrice: numOr(f, 'costPrice', 0) || null, agentDiscount: f.get('agentDiscount') ? numOr(f, 'agentDiscount', 12) : null, status: str(f, 'status') as any || 'LIVE', featured: f.get('featured') === 'on', sellerId: str(f, 'sellerId') || null };
  const { tiers, variants, ...base } = d;
  if (id) {
    await db.$transaction([db.priceTier.deleteMany({ where: { productId: id } }), db.variant.deleteMany({ where: { productId: id } }),
      db.product.update({ where: { id }, data: { ...base, ...extra, curated: !extra.sellerId, tiers: { create: tiers }, variants: { create: variants } } })]);
  } else {
    await db.product.create({ data: { ...base, ...extra, curated: !extra.sellerId, slug: await uniqueSlug(d.name), tiers: { create: tiers }, variants: { create: variants } } });
  }
  await audit(a.id, id ? 'product.update' : 'product.create', 'Product', id); redirect('/admin/products?saved=1');
}
export async function deleteProduct(f: FormData) {
  const a = await admin(); const id = str(f, 'id');
  const used = await db.orderItem.count({ where: { productId: id } });
  if (used) await db.product.update({ where: { id }, data: { status: 'ARCHIVED' } }); else await db.product.delete({ where: { id } });
  await audit(a.id, 'product.delete', 'Product', id); done('/admin/products');
}
export async function importProducts(f: FormData) {
  const a = await admin(); const file = f.get('file') as File | null; const text = file && file.size ? await file.text() : str(f, 'csv');
  const rows = parseCsv(text); let ok = 0; const errs: string[] = [];
  const named = async (model: 'category' | 'state' | 'artForm', name: string) => { if (!name) return null; const slug = slugify(name); const m: any = (db as any)[model]; return (await m.upsert({ where: { slug }, update: {}, create: { name, slug } })).id as string; };
  for (const [i, r] of rows.entries()) {
    try {
      if (!r.name) continue;
      const tiers = r.price_tiers ? parseTiers(r.price_tiers) : []; const moq = Number(r.moq) || 6; if (!tiers.length && Number(r.price) > 0) tiers.push({ minQty: moq, unitPrice: Number(r.price) });
      if (!tiers.length) throw new Error('no price');
      const categoryId = await named('category', r.category || 'Home Décor'); const slug = await uniqueSlug(r.name);
      await db.product.create({ data: { slug, name: r.name, description: r.description || r.name, categoryId: categoryId!, stateId: await named('state', r.state), artFormId: await named('artForm', r.art_form), curated: true, status: 'LIVE', moq, srp: Number(r.srp) || null, costPrice: Number(r.cost) || null,
        images: lines((r.images || '').replace(/\|/g, '\n')), materials: r.materials || null, leadTimeDays: Number(r.lead_days) || 21, customizable: /^(y|yes|true|1)$/i.test(r.customizable ?? ''), samplePrice: Number(r.sample_price) || null, weightGrams: Number(r.weight_grams) || null,
        tags: lines((r.tags || '').replace(/\|/g, '\n')).map(t => t.toLowerCase()), tiers: { create: tiers }, variants: { create: parseVariants((r.variants || '').replace(/\|/g, ',')) } } }); ok++;
    } catch (e: any) { errs.push(`Row ${i + 2} (${r.name}): ${e.message}`); }
  }
  await audit(a.id, 'product.import', 'Product', undefined, { ok, errors: errs.length });
  redirect(`/admin/products?imported=${ok}&errors=${encodeURIComponent(errs.slice(0, 5).join(' | '))}`);
}

export async function updateOrder(f: FormData) {
  const a = await admin(); const id = str(f, 'id'), status = str(f, 'status'), note = str(f, 'note');
  const o = await db.order.findUnique({ where: { id }, include: { buyer: true, seller: { include: { user: true } } } }); if (!o) return;
  const data: any = { status };
  if (status === 'SHIPPED') { data.shippedAt = new Date(); data.carrier = str(f, 'carrier') || o.carrier; data.tracking = str(f, 'tracking') || o.tracking; }
  if (status === 'DELIVERED') data.deliveredAt = new Date();
  await db.order.update({ where: { id }, data: { ...data, timeline: { create: { status, note: note || null, actor: a.name } } } });
  if (o.sellerId) { if (status === 'QC_PASSED') await db.payout.updateMany({ where: { orderId: id, status: 'PENDING' }, data: { status: 'ELIGIBLE' } }); if (status === 'CANCELLED') await db.payout.updateMany({ where: { orderId: id }, data: { status: 'CANCELLED' } }); }
  const label: Record<string, string> = { CONFIRMED: 'confirmed', AT_HUB: 'received at our hub', QC_PASSED: 'quality checked', SHIPPED: `shipped${data.tracking ? ` — tracking ${data.tracking} (${data.carrier ?? ''})` : ''}`, DELIVERED: 'delivered', CANCELLED: 'cancelled' };
  if (label[status]) await notifyUser(o.buyer, `Order ${o.number} ${label[status].split(' —')[0]}`, `Your order ${o.number} is ${label[status]}.`);
  await audit(a.id, 'order.status', 'Order', id, { status }); done(`/admin/orders/${id}`); done('/admin/orders');
}
export async function markPayoutPaid(f: FormData) { const a = await admin(); await db.payout.update({ where: { id: str(f, 'id') }, data: { status: 'PAID', paidAt: new Date(), reference: str(f, 'reference') || null } }); await audit(a.id, 'payout.paid', 'Payout', str(f, 'id')); done('/admin/payouts'); }

export async function assignRfq(f: FormData) {
  const a = await admin(); const rfqId = str(f, 'rfqId'); const ids = f.getAll('sellerIds').map(String);
  for (const sellerId of ids) await db.rfqAssignment.upsert({ where: { rfqId_sellerId: { rfqId, sellerId } }, update: {}, create: { rfqId, sellerId } });
  await db.rfq.update({ where: { id: rfqId }, data: { status: 'SOURCING' } });
  const sellers = await db.sellerProfile.findMany({ where: { id: { in: ids } }, include: { user: true } }); const r = await db.rfq.findUnique({ where: { id: rfqId } });
  for (const s of sellers) await notifyUser(s.user, `New sourcing request ${r?.number}`, `${r?.title} · qty ${r?.quantity}. Open your brand portal → Requests to send a quote.`);
  await audit(a.id, 'rfq.assign', 'Rfq', rfqId); done(`/admin/rfqs/${rfqId}`);
}
export async function sendQuoteToBuyer(f: FormData) {
  const a = await admin(); const rfqId = str(f, 'rfqId'); const price = numOr(f, 'unitPrice');
  await db.rfqQuote.create({ data: { rfqId, unitPrice: price, moq: numOr(f, 'moq', 1), leadTimeDays: numOr(f, 'leadTimeDays', 28), note: str(f, 'note') || null, sellerPrice: numOr(f, 'sellerPrice', 0) || null, sentToBuyer: true } });
  const r = await db.rfq.update({ where: { id: rfqId }, data: { status: 'QUOTED' }, include: { buyer: true } });
  await notifyUser(r.buyer, `Quote ready for ${r.number}`, `We have a quote for “${r.title}”: $${price.toFixed(2)} per unit. Sign in to review and accept.`);
  await audit(a.id, 'rfq.quote', 'Rfq', rfqId); done(`/admin/rfqs/${rfqId}`);
}
export async function setRfqStatus(f: FormData) { const a = await admin(); const id = str(f, 'id'); await db.rfq.update({ where: { id }, data: { status: str(f, 'status') as any, adminNote: str(f, 'note') || undefined } }); await audit(a.id, 'rfq.status', 'Rfq', id); done(`/admin/rfqs/${id}`); done('/admin/rfqs'); }

export async function addTaxon(f: FormData) {
  const a = await admin(); const kind = str(f, 'kind'), name = str(f, 'name'); if (!name) return; const slug = slugify(name);
  if (kind === 'state') await db.state.upsert({ where: { slug }, update: { blurb: str(f, 'blurb') || undefined, region: str(f, 'region') || undefined }, create: { name, slug, region: str(f, 'region') || null, blurb: str(f, 'blurb') || null, hue: numOr(f, 'hue', Math.floor(Math.random() * 360)) } });
  if (kind === 'art') await db.artForm.upsert({ where: { slug }, update: { blurb: str(f, 'blurb') || undefined }, create: { name, slug, blurb: str(f, 'blurb') || null, gi: f.get('gi') === 'on', hue: numOr(f, 'hue', Math.floor(Math.random() * 360)) } });
  if (kind === 'category') await db.category.upsert({ where: { slug }, update: {}, create: { name, slug, blurb: str(f, 'blurb') || null } });
  await audit(a.id, `taxon.${kind}`); done('/admin/taxonomy');
}
export async function updateSellerTerms(f: FormData) { const a = await admin(); await db.sellerProfile.update({ where: { id: str(f, 'id') }, data: { commissionFirst: numOr(f, 'commissionFirst', 25), commissionRepeat: numOr(f, 'commissionRepeat', 15) } }); await audit(a.id, 'seller.terms', 'SellerProfile', str(f, 'id')); done('/admin/sellers'); }
export async function saveSettings(f: FormData) {
  const a = await admin();
  for (const k of ['agentDiscount', 'samplesFlatShipping', 'shippingPerKg', 'shippingMin', 'freeShippingOver', 'inrPerUsd']) if (f.get(k) !== null && str(f, k) !== '') await setSetting(k, numOr(f, k));
  await audit(a.id, 'settings.save'); redirect('/admin/settings?saved=1');
}
export async function deleteDemoData() {
  const a = await admin();
  const demoUsers = await db.user.findMany({ where: { email: { endsWith: '@demo.sb.test' } }, select: { id: true, seller: { select: { id: true } } } });
  const uids = demoUsers.map(u => u.id), sids = demoUsers.map(u => u.seller?.id).filter(Boolean) as string[];
  const orders = await db.order.findMany({ where: { OR: [{ buyerId: { in: uids } }, { sellerId: { in: sids } }] }, select: { id: true } }); const oids = orders.map(o => o.id);
  await db.$transaction([
    db.payout.deleteMany({ where: { orderId: { in: oids } } }), db.orderItem.deleteMany({ where: { orderId: { in: oids } } }), db.orderEvent.deleteMany({ where: { orderId: { in: oids } } }), db.order.deleteMany({ where: { id: { in: oids } } }),
    db.rfq.deleteMany({ where: { buyerId: { in: uids } } }), db.event.deleteMany({ where: { OR: [{ sessionId: { startsWith: 'demo-' } }, { userId: { in: uids } }] } }),
    db.product.deleteMany({ where: { tags: { has: 'demo' }, orderItems: { none: {} } } }), db.spendEntry.deleteMany({ where: { note: 'demo' } }),
    db.user.deleteMany({ where: { id: { in: uids } } })]);
  await audit(a.id, 'demo.delete'); redirect('/admin/settings?demoDeleted=1');
}

export async function saveTilePhotos(f: FormData) {
  const a = await admin(); const cur = ((await db.setting.findUnique({ where: { key: 'tileImages' } }))?.value as any) ?? {};
  const out = { state: {} as Record<string, string>, art: {} as Record<string, string>, brand: cur.brand ?? {}, hero: [0, 1, 2, 3].map(i => str(f, `hero${i}`)) };
  for (const [k, v] of f.entries()) { const val = String(v).trim(); if (!val) continue; if (k.startsWith('state:')) out.state[k.slice(6)] = val; if (k.startsWith('art:')) out.art[k.slice(4)] = val; }
  await db.setting.upsert({ where: { key: 'tileImages' }, update: { value: out as any }, create: { key: 'tileImages', value: out as any } });
  await audit(a.id, 'photos.save'); done('/admin/photos');
}

export async function setMessageHandled(f: FormData) { const a = await admin(); const id = str(f, 'id'); await db.setting.upsert({ where: { key: `mh:${id}` }, update: { value: true }, create: { key: `mh:${id}`, value: true } }); await audit(a.id, 'message.handled', 'ContactMessage', id); done('/admin/messages'); }
