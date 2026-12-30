import Link from 'next/link';
export const metadata = { title: 'Become an agent' };
export default function Agents() {
  return (<div className="container-x py-14"><p className="eyebrow">For resellers &amp; sourcing agents</p><h1 className="max-w-3xl text-4xl md:text-6xl">Sell Indian handmade to your B2B clients — <span className="scribble italic">under your own name.</span></h1>
    <p className="mt-5 max-w-2xl text-lg text-muted">Pick products, set your markup, add your client’s details and download a branded PDF catalogue in minutes. Approved agents see exclusive agent rates.</p><div className="mt-7 flex gap-3"><Link href="/apply/agent" className="btn-primary">Apply as an agent</Link><Link href="/login" className="btn-outline">Agent sign in</Link></div>
    <ol className="mt-14 grid gap-5 md:grid-cols-4">{[['Apply', 'Tell us where you’re based and who you sell to.'], ['Get approved', 'We review and unlock agent rates.'], ['Build a catalogue', 'Tick products by category, add your markup and client details.'], ['Send the PDF', 'Your logo, your prices. Close deals your way.']].map(([t, d], i) => <li key={t} className="card p-6"><span className="font-display text-3xl text-clay">{i + 1}</span><h3 className="mt-2 text-xl">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></li>)}</ol></div>);
}
