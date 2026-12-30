import { db } from '@/lib/db';
import { addTaxon } from '@/app/actions/admin';
import { Card, PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Taxonomy() {
  const [states, arts, cats] = await Promise.all([db.state.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } }), db.artForm.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } }), db.category.findMany({ orderBy: { sort: 'asc' }, include: { _count: { select: { products: true } } } })]);
  const List = ({ items }: { items: { id: string; name: string; _count: { products: number } }[] }) => <div className="mt-4 flex max-h-72 flex-wrap gap-1.5 overflow-y-auto">{items.map(i => <span key={i.id} className="badge-muted !text-xs">{i.name} · {i._count.products}</span>)}</div>;
  return (<><PageHeader title="States, art forms & categories" sub="These power the “shop by state / art form” navigation. Add new ones any time — they appear instantly." />
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title={`States (${states.length})`}><form action={addTaxon} className="grid gap-2"><input type="hidden" name="kind" value="state" /><input name="name" required placeholder="State name" className="input" /><input name="region" placeholder="Region (North, South…)" className="input" /><input name="blurb" placeholder="One-line description" className="input" /><button className="btn-primary btn-sm w-fit">Add / update</button></form><List items={states} /></Card>
      <Card title={`Art forms (${arts.length})`}><form action={addTaxon} className="grid gap-2"><input type="hidden" name="kind" value="art" /><input name="name" required placeholder="Art form" className="input" /><input name="blurb" placeholder="One-line description" className="input" /><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="gi" className="accent-[#B5543A]" /> GI-tagged</label><button className="btn-primary btn-sm w-fit">Add / update</button></form><List items={arts} /></Card>
      <Card title={`Categories (${cats.length})`}><form action={addTaxon} className="grid gap-2"><input type="hidden" name="kind" value="category" /><input name="name" required placeholder="Category" className="input" /><button className="btn-primary btn-sm w-fit">Add</button></form><List items={cats} /></Card></div></>);
}
