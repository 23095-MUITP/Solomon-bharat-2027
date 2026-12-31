'use client';
import { useRef, useState } from 'react';
// Upload a photo (or paste a link). multiple = one link per line in a textarea.
export function ImageInput({ name, defaultValue = '', multiple = false, compact = false, placeholder }: { name: string; defaultValue?: string; multiple?: boolean; compact?: boolean; placeholder?: string }) {
  const [val, setVal] = useState(defaultValue); const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const ref = useRef<HTMLInputElement>(null);
  async function up(files: FileList | null) {
    if (!files?.length) return; setBusy(true); setErr(''); let cur = val;
    for (const f of Array.from(files)) {
      const fd = new FormData(); fd.append('file', f);
      try { const r = await fetch('/api/upload', { method: 'POST', body: fd }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Upload failed'); cur = multiple ? (cur ? cur + '\n' : '') + j.url : j.url; } catch (e: any) { setErr(e.message); }
    }
    setVal(cur); setBusy(false); if (ref.current) ref.current.value = '';
  }
  const urls = multiple ? val.split('\n').map(s => s.trim()).filter(Boolean) : val ? [val] : [];
  return (
    <div className="space-y-2">
      {multiple ? <textarea name={name} value={val} onChange={e => setVal(e.target.value)} className="input" placeholder={placeholder} /> : <input name={name} value={val} onChange={e => setVal(e.target.value)} className={'input' + (compact ? ' !py-1.5' : '')} placeholder={placeholder} />}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="btn-outline btn-sm">{busy ? 'Uploading…' : multiple ? 'Upload photos' : 'Upload photo'}</button>
        <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="hidden" onChange={e => up(e.target.files)} />
        {urls.slice(0, 6).map((u, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={u} alt="" className="h-10 w-10 rounded-lg border border-sand object-cover" />)}
        {err && <span className="text-xs text-clay-dark">{err}</span>}
      </div>
    </div>);
}
