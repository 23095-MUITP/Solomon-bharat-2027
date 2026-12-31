'use client';
import { useState } from 'react';
import { registerBuyer } from '@/app/actions/auth';
import { BIZ_ID, COUNTRIES } from '@/lib/utils';
import { Field } from './ui';

export function BuyerSignupForm({ error }: { error?: string }) {
  const [stage, setStage] = useState<'existing' | 'new'>('existing');
  const [country, setCountry] = useState('United States');
  const label = BIZ_ID[country] ?? BIZ_ID.Other;
  return (
    <form action={registerBuyer} className="grid gap-4 sm:grid-cols-2">
      {error && <p className="sm:col-span-2 rounded-xl border border-clay/40 bg-clay/10 px-4 py-3 text-sm text-clay-dark">{error}</p>}
      <Field label="Your name"><input name="name" required className="input" autoComplete="name" /></Field>
      <Field label="Work email"><input name="email" type="email" required className="input" autoComplete="email" /></Field>
      <Field label="Password" hint="At least 8 characters"><input name="password" type="password" minLength={8} required className="input" autoComplete="new-password" /></Field>
      <Field label="Mobile / WhatsApp number" hint="Include the country code"><input name="phone" type="tel" required className="input" placeholder="+1 555 010 0100" autoComplete="tel" /></Field>
      <Field label="Your country"><select name="country" className="input" value={country} onChange={e => setCountry(e.target.value)}>{COUNTRIES.map(c => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Business type"><select name="businessType" className="input">{['Boutique / gift shop', 'Home décor store', 'Online store', 'Interior designer', 'Hotel / hospitality', 'Wholesaler / distributor', 'Other'].map(c => <option key={c}>{c}</option>)}</select></Field>
      <div className="sm:col-span-2"><span className="label">Where is your business at?</span>
        <div className="grid gap-2 sm:grid-cols-2">{([['existing', 'I already run a business'], ['new', 'I’m starting a new business']] as const).map(([v, l]) => <label key={v} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${stage === v ? 'border-clay bg-clay/8' : 'border-sand bg-paper'}`}><input type="radio" name="businessStage" value={v} checked={stage === v} onChange={() => setStage(v)} className="accent-[#B5543A]" />{l}</label>)}</div></div>
      {stage === 'existing' ? (<>
        <Field label="Company name"><input name="company" className="input" required /></Field>
        <Field label="Website or Instagram"><input name="website" className="input" placeholder="https://" /></Field>
        <Field label="Country of registration"><select name="vCountry" className="input" value={country} onChange={e => setCountry(e.target.value)}>{COUNTRIES.map(c => <option key={c}>{c}</option>)}</select></Field>
        <Field label={label} hint="Required. We use it to verify your business."><input name="vId" required className="input" /></Field>
        <input type="hidden" name="vLabel" value={label} />
        <Field label="Link to a verification document" className="sm:col-span-2" hint="Required. Business licence or tax certificate — a shareable link (Google Drive, Dropbox) is fine."><input name="vDoc" type="url" required className="input" placeholder="https://" /></Field></>) : (<>
        <Field label="Planned business name"><input name="plannedName" className="input" required /></Field>
        <Field label="Website or Instagram (if any)"><input name="website" className="input" placeholder="https://" /></Field></>)}
      <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2"><p className="text-xs text-muted">By creating an account you agree to our <a className="link" href="/terms">Terms</a> and <a className="link" href="/privacy">Privacy Policy</a>.</p><button className="btn-primary">Create account &amp; see prices</button></div>
    </form>);
}
