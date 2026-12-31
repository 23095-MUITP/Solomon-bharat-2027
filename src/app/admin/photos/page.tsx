import { db } from '@/lib/db';
import { getTiles } from '@/lib/tiles';
import { saveTilePhotos } from '@/app/actions/admin';
import { ImageInput } from '@/components/ImageInput';
import { Card, PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Photos() {
  const [states, arts, row, tiles] = await Promise.all([db.state.findMany({ orderBy: { name: 'asc' } }), db.artForm.findMany({ orderBy: { name: 'asc' } }), db.setting.findUnique({ where: { key: 'tileImages' } }), getTiles()]);
  const o: any = row?.value ?? {};
  const Row = ({ name, field, val, auto }: { name: string; field: string; val?: string; auto?: string }) => (
    <label className="flex items-center gap-3 border-b border-sand/60 py-2 text-sm">
      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-sand/50">{(val || auto) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={val || auto} alt="" className="h-full w-full object-cover" />}</span>
      <span className="w-40 shrink-0 font-medium">{name}</span>
      <span className="flex-1"><ImageInput name={field} compact defaultValue={val ?? ''} placeholder={auto ? 'Using a product photo — upload or paste a link to override' : 'Upload or paste image link'} /></span>
    </label>);
  return (<><PageHeader title="Photos for tiles & home page" sub="Shop-by-state, shop-by-art-form and the home page show your own photos. Leave a row empty and the site automatically uses a photo of a live product from that state or art form — otherwise a soft pattern." />
    <form action={saveTilePhotos} className="space-y-6">
      <Card title="Home page hero (4 photos)">{[0, 1, 2, 3].map(i => <Row key={i} name={`Hero photo ${i + 1}`} field={`hero${i}`} val={o.hero?.[i]} auto={tiles.hero[i]} />)}</Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="States">{states.map(s => <Row key={s.id} name={s.name} field={`state:${s.slug}`} val={o.state?.[s.slug]} auto={tiles.state[s.slug]} />)}</Card>
        <Card title="Art forms">{arts.map(a => <Row key={a.id} name={a.name} field={`art:${a.slug}`} val={o.art?.[a.slug]} auto={tiles.art[a.slug]} />)}</Card></div>
      <button className="btn-primary sticky bottom-4">Save photos</button>
    </form></>);
}
