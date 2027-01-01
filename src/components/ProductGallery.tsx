'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { Art } from './Art';

// Product photo gallery: big photo + clickable thumbnails + full-screen viewer with next/previous, zoom, keyboard and swipe.
export function ProductGallery({ images, name, seed, hue }: { images: string[]; name: string; seed: string; hue?: number }) {
  const [i, setI] = useState(0); const [open, setOpen] = useState(false); const [zoom, setZoom] = useState(false); const [origin, setOrigin] = useState('50% 50%');
  const n = images.length; const touch = useRef<number | null>(null); const strip = useRef<HTMLDivElement>(null);
  const go = useCallback((d: number) => { setI(v => (v + d + n) % n); setZoom(false); }, [n]);
  useEffect(() => {
    if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
    document.addEventListener('keydown', k); const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, go]);
  useEffect(() => { strip.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [i]);
  if (!n) return <div className="stitch card overflow-hidden"><div className="aspect-square"><Art seed={seed} hue={hue} className="h-full w-full" /></div></div>;
  const swipe = { onTouchStart: (e: React.TouchEvent) => { touch.current = e.touches[0].clientX; }, onTouchEnd: (e: React.TouchEvent) => { if (touch.current == null) return; const d = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(d) > 40 && n > 1) go(d < 0 ? 1 : -1); } };
  return (
    <div>
      <div className="stitch card group relative overflow-hidden" {...swipe}>
        <button type="button" onClick={() => setOpen(true)} aria-label={`Open photo ${i + 1} of ${n} full screen`} className="block aspect-square w-full cursor-zoom-in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[i]} alt={`${name} — photo ${i + 1} of ${n}`} className="h-full w-full object-cover" />
        </button>
        {n > 1 && <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-paper/90 p-2 shadow hover:bg-paper"><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-paper/90 p-2 shadow hover:bg-paper"><ChevronRight size={20} /></button>
          <span className="absolute bottom-2 left-2 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-semibold text-paper">{i + 1} / {n}</span></>}
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-paper/90 p-2 shadow"><Expand size={16} /></span>
      </div>
      {n > 1 && <div ref={strip} className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Product photos">{images.map((u, k) => (
        <button key={u + k} type="button" role="tab" aria-selected={k === i} aria-label={`Show photo ${k + 1}`} onClick={() => { setI(k); setZoom(false); }} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-20 ${k === i ? 'border-clay' : 'border-sand opacity-80 hover:opacity-100'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={u} alt="" className="h-full w-full object-cover" loading="lazy" /></button>))}</div>}

      {open && (
        <div role="dialog" aria-modal="true" aria-label={`${name} photos`} className="fixed inset-0 z-[100] flex flex-col bg-ink/95" {...swipe}>
          <div className="flex items-center justify-between px-4 py-3 text-paper"><span className="text-sm">{i + 1} / {n} <span className="ml-3 hidden text-paper/60 sm:inline">Click photo to zoom · ← → to browse · Esc to close</span></span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-paper/10"><X size={22} /></button></div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden" onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[i]} alt={`${name} — photo ${i + 1} of ${n}`} draggable={false}
              onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); setZoom(z => !z); }}
              onMouseMove={e => { if (!zoom) return; const r = e.currentTarget.getBoundingClientRect(); setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
              style={{ transform: zoom ? 'scale(2.5)' : 'none', transformOrigin: origin, transition: 'transform .2s' }}
              className={`max-h-full max-w-full select-none object-contain ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} />
            {n > 1 && <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/90 p-3 shadow"><ChevronLeft size={24} /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-paper/90 p-3 shadow"><ChevronRight size={24} /></button></>}
          </div>
          {n > 1 && <div className="flex justify-center gap-2 overflow-x-auto px-4 py-3">{images.map((u, k) => (
            <button key={u + k} type="button" aria-label={`Show photo ${k + 1}`} onClick={() => { setI(k); setZoom(false); }} className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${k === i ? 'border-turmeric' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" /></button>))}</div>}
        </div>)}
    </div>);
}
