import { notFound } from 'next/navigation';
import { PAGES } from '@/lib/content';
export async function generateMetadata({ params }: { params: { slug: string } }) { const p = PAGES[params.slug]; return p ? { title: p.title } : {}; }
const render = (body: string) => body.split('\n\n').map((b, i) => {
  if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>;
  if (b.match(/^(- |\d\. )/)) return <ul key={i}>{b.split('\n').map((l, j) => <li key={j} dangerouslySetInnerHTML={{ __html: l.replace(/^(- |\d\. )/, '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') }} />)}</ul>;
  return <p key={i} dangerouslySetInnerHTML={{ __html: b.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') }} />;
});
export default function Info({ params }: { params: { slug: string } }) {
  const p = PAGES[params.slug]; if (!p) notFound();
  return (<div className="container-x max-w-3xl py-14"><h1 className="text-4xl md:text-5xl">{p.title}</h1>{p.sub && <p className="mt-3 text-lg text-muted">{p.sub}</p>}<div className="motif my-8" /><div className="prose-craft">{render(p.body)}</div></div>);
}
