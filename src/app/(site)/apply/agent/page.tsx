import { applyAgent } from '@/app/actions/auth';
import { Field, Notice } from '@/components/ui';
export const metadata = { title: 'Become an agent' };
export default function ApplyAgent({ searchParams }: { searchParams: { error?: string } }) {
  return (<div className="container-x max-w-3xl py-12"><p className="eyebrow">For resellers</p><h1 className="text-4xl md:text-5xl">Become an agent</h1>
    <p className="mt-3 text-muted">Agents are the link between Indian makers and B2B buyers in their market. Once approved you’ll see agent (wholesale) rates and can create branded PDF catalogues with your own markup to send to clients.</p>
    {searchParams.error && <div className="mt-6"><Notice kind="error">{searchParams.error}</Notice></div>}
    <form action={applyAgent} className="card stitch mt-8 grid gap-4 p-6 sm:grid-cols-2 md:p-8">
      <Field label="Your name"><input name="name" required className="input" /></Field><Field label="Email"><input name="email" type="email" required className="input" /></Field>
      <Field label="Password"><input name="password" type="password" minLength={8} required className="input" /></Field><Field label="Mobile / WhatsApp number" hint="Include the country code"><input name="phone" type="tel" required className="input" placeholder="+44 7700 900123" autoComplete="tel" /></Field>
      <Field label="Company / trading name"><input name="company" required className="input" /></Field><Field label="Where are you based? (city, country)"><input name="basedIn" required className="input" /></Field>
      <Field label="Website / LinkedIn / Instagram" className="sm:col-span-2"><input name="website" className="input" /></Field>
      <Field label="Why are you interested in being an agent?" className="sm:col-span-2"><textarea name="whyInterested" required className="input" /></Field>
      <Field label="What connections do you have? (buyers, shops, designers, hotels…)" className="sm:col-span-2"><textarea name="connections" required className="input" placeholder="Who will you sell to, and roughly how many?" /></Field>
      <Field label="Types of clients" className="sm:col-span-2"><input name="clientTypes" className="input" placeholder="Boutiques, gifting companies, interior designers…" /></Field>
      <div className="sm:col-span-2 flex justify-end"><button className="btn-primary">Submit application</button></div></form></div>);
}
