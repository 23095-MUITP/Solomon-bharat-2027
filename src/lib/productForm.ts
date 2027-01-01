import { db } from './db';
import { str, numOr, lines, slugify, rand } from './utils';

// "12:6.20" per line -> price tiers; "Colour: Red, Blue" per line -> variants
export function parseTiers(text: string) {
  const out = lines(text.replace(/\|/g, '\n')).map(l => { const [q, p] = l.split(/[:=@]/).map(x => Number(x.replace(/[^0-9.]/g, ''))); return { minQty: Math.round(q), unitPrice: p }; }).filter(t => t.minQty > 0 && t.unitPrice > 0);
  return out.sort((a, b) => a.minQty - b.minQty);
}
export function parseVariants(text: string) {
  const out: { kind: string; label: string }[] = [];
  for (const l of text.split('\n').map(x => x.trim()).filter(Boolean)) { const [k, rest] = l.includes(':') ? l.split(/:(.+)/) : ['Option', l]; for (const v of (rest ?? '').split(/[,|]/).map(x => x.trim()).filter(Boolean)) out.push({ kind: k.trim(), label: v }); }
  return out;
}
const DETAIL_KEYS = ['care', 'process', 'packaging', 'hsCode', 'customNotes', 'lengthCm', 'widthCm', 'heightCm', 'packLengthCm', 'packWidthCm', 'packHeightCm', 'packWeightG'] as const;
const cm = (v: string | undefined) => { const n = parseFloat(v ?? ''); return Number.isFinite(n) && n > 0 ? String(Math.round(n * 10) / 10) : ''; };
export async function productDataFromForm(f: FormData) {
  const caseSize = Math.max(1, Math.round(numOr(f, 'caseSize', 1)));
  const up = (n: number) => Math.ceil(n / caseSize) * caseSize; // quantities are always whole cases
  const tiers = parseTiers(str(f, 'tiers')).map(t => ({ ...t, minQty: up(t.minQty) }));
  const moq = up(Math.max(1, tiers[0]?.minQty ?? numOr(f, 'moq', 6)));
  if (tiers[0]) tiers[0].minQty = moq;
  const details: Record<string, string> = {}; for (const k of DETAIL_KEYS) { const v = k.endsWith('Cm') || k.endsWith('G') ? cm(str(f, k)) : str(f, k); if (v) details[k] = v; }
  if (details.lengthCm && details.widthCm && details.heightCm) details.dimensions = `${details.lengthCm} × ${details.widthCm} × ${details.heightCm} cm (L × B × H)`;
  if (details.packLengthCm && details.packWidthCm && details.packHeightCm) details.packDimensions = `${details.packLengthCm} × ${details.packWidthCm} × ${details.packHeightCm} cm`;
  return {
    sku: str(f, 'sku') || null, caseSize, madeToOrder: f.get('madeToOrder') === 'on', details,
    name: str(f, 'name'), description: str(f, 'description'), categoryId: str(f, 'categoryId'), stateId: str(f, 'stateId') || null, artFormId: str(f, 'artFormId') || null,
    images: lines(str(f, 'images')), materials: str(f, 'materials') || null, tags: lines(str(f, 'tags')).map(t => t.toLowerCase()).slice(0, 13), moq, srp: numOr(f, 'srp', 0) || null,
    weightGrams: numOr(f, 'weightGrams', 0) || null, leadTimeDays: numOr(f, 'leadTimeDays', 21), customizable: f.get('customizable') === 'on', sampleAvailable: f.get('sampleAvailable') === 'on', samplePrice: numOr(f, 'samplePrice', 0) || null,
    tiers, variants: parseVariants(str(f, 'variants')),
  };
}
export async function uniqueSlug(name: string, exceptId?: string) {
  let s = slugify(name) || 'product';
  const ex = await db.product.findUnique({ where: { slug: s } });
  if (ex && ex.id !== exceptId) s += '-' + rand(3).toLowerCase();
  return s;
}
// Minimal CSV parser with quoted fields
export function parseCsv(text: string) {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); if (row.some(x => x.trim())) rows.push(row); row = []; cur = ''; } else cur += c; }
  row.push(cur); if (row.some(x => x.trim())) rows.push(row);
  const head = rows.shift()?.map(h => h.trim().toLowerCase().replace(/\s+/g, '_')) ?? [];
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}
export const CSV_TEMPLATE = 'name,description,category,state,art_form,moq,price,price_tiers,srp,cost,images,materials,lead_days,customizable,sample_price,variants,tags,weight_grams\n"Hand Block Printed Cushion Cover","Hand block printed cotton cushion, 16 inch","Textiles & Soft Furnishings","Rajasthan","Block Printing",12,6.20,"12:6.20|48:5.70|144:5.20",16,3.2,"https://example.com/photo1.jpg|https://example.com/photo2.jpg","Cotton, natural dye",21,yes,8,"Colour:Indigo|Ochre","cushion|block print",350\n';

// Rules for sending a product to review (drafts can be saved with just a name). Returns an error message or ''.
export function reviewProblems(d: { name: string; description: string; categoryId: string; images: string[]; srp: number | null; weightGrams: number | null; details: Record<string, string>; tiers: { minQty: number; unitPrice: number }[] }) {
  if (d.name.length < 5) return 'Give the product a clear name (at least 5 characters).';
  if (d.description.length < 60) return 'Please write a description of at least 60 characters: what it is, how it is made and what it is used for.';
  if (!d.categoryId) return 'Choose a category.';
  if (d.images.length < 3) return 'Add at least 3 photos (cover, a close-up detail and one showing size or use).';
  if (!d.tiers.length) return 'Add your wholesale price.';
  if (!d.details.lengthCm || !d.details.widthCm || !d.details.heightCm) return 'Enter the product size: length, breadth and height in cm.';
  if (!d.weightGrams) return 'Enter the weight of one unit in grams.';
  for (let i = 1; i < d.tiers.length; i++) { if (d.tiers[i].minQty <= d.tiers[i - 1].minQty) return 'Each price tier needs a higher quantity than the one before.'; if (d.tiers[i].unitPrice > d.tiers[i - 1].unitPrice) return 'Larger quantities should have an equal or lower price per unit.'; }
  if (d.srp && d.tiers[0].unitPrice > d.srp * 0.8) return 'Your wholesale price must be at most 80% of the suggested retail price (retailers normally need to double their cost).';
  return '';
}
