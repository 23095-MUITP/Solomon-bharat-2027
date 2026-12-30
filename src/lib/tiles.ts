import { db } from './db';
// Photos for "shop by state / art form" tiles and the home hero.
// Priority: photo set by admin (Admin → Photos)  >  photo of a live product from that state/art form  >  subtle woven pattern.
export type Tiles = { state: Record<string, string>; art: Record<string, string>; hero: string[]; brand: Record<string, string> };
export async function getTiles(): Promise<Tiles> {
  const [row, prods] = await Promise.all([
    db.setting.findUnique({ where: { key: 'tileImages' } }),
    db.product.findMany({ where: { status: 'LIVE', NOT: { images: { isEmpty: true } } }, select: { images: true, curated: true, state: { select: { slug: true } }, artForm: { select: { slug: true } } }, orderBy: [{ curated: 'desc' }, { createdAt: 'desc' }], take: 400 }),
  ]);
  const o = ((row?.value as any) ?? {}) as Partial<Tiles>;
  const state: Record<string, string> = {}, art: Record<string, string> = {}; const hero: string[] = [];
  for (const p of prods) { const img = p.images[0]; if (!img) continue; if (p.state && !state[p.state.slug]) state[p.state.slug] = img; if (p.artForm && !art[p.artForm.slug]) art[p.artForm.slug] = img; if (hero.length < 4 && !hero.includes(img)) hero.push(img); }
  const oh = o.hero ?? [];
  return { state: { ...state, ...(o.state ?? {}) }, art: { ...art, ...(o.art ?? {}) }, brand: o.brand ?? {}, hero: [0, 1, 2, 3].map(i => oh[i] || hero[i] || '').filter(Boolean).length ? [0, 1, 2, 3].map(i => oh[i] || hero[i] || '') : [] };
}
