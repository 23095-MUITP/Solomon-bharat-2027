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
export async function productDataFromForm(f: FormData) {
  const tiers = parseTiers(str(f, 'tiers'));
  return {
    name: str(f, 'name'), description: str(f, 'description'), categoryId: str(f, 'categoryId'), stateId: str(f, 'stateId') || null, artFormId: str(f, 'artFormId') || null,
    images: lines(str(f, 'images')), materials: str(f, 'materials') || null, tags: lines(str(f, 'tags')).map(t => t.toLowerCase()), moq: Math.max(1, numOr(f, 'moq', 6)), srp: numOr(f, 'srp', 0) || null,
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
