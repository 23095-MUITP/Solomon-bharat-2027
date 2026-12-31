import { db } from './db';
import { CURATED_TILES, tilePath } from './curatedTiles';
// Photos for "shop by state / art form" tiles and the home hero.
// Priority: photo set by admin (Admin → Photos)  >  standard illustrative tile photo (public/tiles)  >  photo of a live product  >  subtle woven pattern.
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
  const curState: Record<string, string> = {}, curArt: Record<string, string> = {};
  for (const s of CURATED_TILES) { curState[s] = `/tiles/${s}.jpg`; curArt[s] = `/tiles/${s}.jpg`; }
  curArt['dokra-casting'] = tilePath('dokra-casting');
  const curHero = ['block-printing', 'blue-pottery', 'bandhani', 'kantha'].map(tilePath);
  return { state: { ...state, ...curState, ...(o.state ?? {}) }, art: { ...art, ...curArt, ...(o.art ?? {}) }, brand: o.brand ?? {}, hero: [0, 1, 2, 3].map(i => oh[i] || curHero[i] || hero[i] || '') };
}
