'use client';
import { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send } from 'lucide-react';

export function AIAssistant({ suggestions, title = 'Ask Solomon' }: { suggestions: string[]; title?: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState(''); const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);
  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: 'user' as const, content: text }]; setMsgs(next); setInput(''); setBusy(true);
    try { const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) }); const j = await r.json(); setMsgs([...next, { role: 'assistant', content: j.reply }]); }
    catch { setMsgs([...next, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }]); }
    setBusy(false);
  }
  return (<>
    <button onClick={() => setOpen(true)} className={`fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-indigo px-4 py-3 text-sm font-semibold text-paper shadow-lift transition hover:scale-[1.03] ${open ? 'hidden' : ''}`}><Sparkles size={16} /> {title}</button>
    {open && <div className="fixed bottom-5 right-5 z-50 flex h-[34rem] max-h-[85vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-sand bg-paper shadow-lift">
      <div className="flex items-center justify-between bg-indigo px-4 py-3 text-paper"><div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} /> {title}</div><button onClick={() => setOpen(false)} aria-label="Close"><X size={18} /></button></div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {!msgs.length && <><p className="text-muted">Ask anything about your numbers, orders or what to do next.</p><div className="flex flex-wrap gap-2">{suggestions.map(s => <button key={s} onClick={() => send(s)} className="rounded-full border border-sand bg-linen px-3 py-1.5 text-left text-xs hover:border-turmeric">{s}</button>)}</div></>}
        {msgs.map((m, i) => <div key={i} className={m.role === 'user' ? 'ml-8 rounded-2xl rounded-br-sm bg-clay px-3 py-2 text-paper' : 'mr-4 whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-linen px-3 py-2'}>{m.content}</div>)}
        {busy && <div className="mr-4 w-fit rounded-2xl bg-linen px-3 py-2 text-muted"><span className="ticker-dot">Thinking…</span></div>}
        <div ref={end} />
      </div>
      <form onSubmit={e => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-sand p-3"><input className="input" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask a question…" /><button className="btn-primary px-3" aria-label="Send"><Send size={16} /></button></form>
    </div>}
  </>);
}
