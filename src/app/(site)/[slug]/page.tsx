import { notFound } from 'next/navigation';
import { PAGES } from '@/lib/content';
export async function generateMetadata({ params }: { params: { slug: string } }) { const p = PAGES[params.slug]; return p ? { title: p.title, description: ((p.sub ? p.sub + ' ' : '') + `${p.title} — Solomon Bharat, wholesale handmade products from India, shipped duty-paid.`).slice(0, 158) } : {}; }
const bold = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
// Line-by-line so a heading directly followed by a list (no blank line) still renders correctly.
const render = (body: string) => {
  const out: React.ReactElement[] = []; let list: string[] = []; let para: string[] = []; let n = 0;
  const flushList = () => { if (list.length) out.push(<ul key={n++}>{list.map((l, j) => <li key={j} dangerouslySetInnerHTML={{ __html: bold(l) }} />)}</ul>); list = []; };
  const flushPara = () => { if (para.length) out.push(<p key={n++} dangerouslySetInnerHTML={{ __html: bold(para.join(' ')) }} />); para = []; };
  for (const line of body.split('\n')) {
    if (line.startsWith('## ')) { flushList(); flushPara(); out.push(<h2 key={n++}>{line.slice(3)}</h2>); }
    else if (/^(- |\d\. )/.test(line)) { flushPara(); list.push(line.replace(/^(- |\d\. )/, '')); }
    else if (!line.trim()) { flushList(); flushPara(); }
    else { flushList(); para.push(line); }
  }
  flushList(); flushPara(); return out;
};
export default function Info({ params }: { params: { slug: string } }) {
  const p = PAGES[params.slug]; if (!p) notFound();
  const ld = { '@context': 'https://schema.org', '@type': params.slug === 'about' ? 'AboutPage' : 'WebPage', name: p.title, description: p.sub ?? p.title, publisher: { '@id': `${(process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '')}/#org` } };
  return (<div className="container-x max-w-3xl py-14"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><h1 className="text-4xl md:text-5xl">{p.title}</h1>{p.sub && <p className="mt-3 text-lg text-muted">{p.sub}</p>}<div className="motif my-8" /><div className="prose-craft">{render(p.body)}</div></div>);
}
