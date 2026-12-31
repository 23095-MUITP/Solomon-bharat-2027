import Link from 'next/link';
import { Lock } from 'lucide-react';
import { ProductImage } from './Art';
import { usd } from '@/lib/utils';
import { lowestPrice, agentPrice } from '@/lib/pricing';

type P = { slug: string; name: string; images: string[]; moq: number; curated: boolean; sampleAvailable?: boolean; customizable?: boolean; srp: number | null; agentDiscount: number | null;
  tiers: { unitPrice: number; minQty: number }[]; state?: { name: string; hue: number } | null; seller?: { brandName: string } | null; artForm?: { name: string; hue: number } | null };

export function ProductCard({ p, viewer, agentDiscount = 12 }: { p: P; viewer: 'ANON' | 'BUYER' | 'AGENT' | 'OTHER'; agentDiscount?: number }) {
  const low = p.tiers.length ? lowestPrice(p.tiers) : null;
  const price = low == null ? null : viewer === 'AGENT' ? agentPrice(low, p.agentDiscount ?? agentDiscount) : low;
  return (
    <Link href={`/product/${p.slug}`} className="group card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="relative aspect-square overflow-hidden bg-sand/40">
        <div className="h-full w-full transition duration-500 group-hover:scale-[1.04]"><ProductImage src={p.images[0]} seed={p.slug} hue={p.artForm?.hue ?? p.state?.hue} alt={p.name} className="h-full w-full" /></div>
        <div className="absolute left-2.5 top-2.5 flex gap-1.5">{p.curated ? <span className="badge bg-ink/85 text-paper">Curated</span> : <span className="badge bg-paper/90 text-ink">{p.seller?.brandName}</span>}</div>
        {p.customizable && <span className="absolute right-2.5 top-2.5 badge bg-turmeric/90 text-ink">Customisable</span>}
      </div>
      <div className="p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-clay">{p.state?.name ?? 'India'}{p.artForm ? ` · ${p.artForm.name}` : ''}</p>
        <h2 className="mt-1 line-clamp-2 min-h-[2.6em] text-[17px] leading-snug">{p.name}</h2>
        <div className="mt-3 flex items-end justify-between border-t border-dashed border-sand pt-3">
          {viewer === 'ANON' ? <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo"><Lock size={13} /> Sign up for wholesale price</span> :
            <div><p className="font-display text-xl leading-none">{usd(price)}<span className="text-xs font-sans text-muted"> /unit</span></p>{p.srp && <p className="mt-1 text-[11px] text-muted">Suggested retail {usd(p.srp, 0)}</p>}</div>}
          <span className="text-[11px] font-semibold text-muted">MOQ {p.moq}</span>
        </div>
      </div>
    </Link>
  );
}
export const productInclude = { tiers: true, state: true, seller: true, artForm: true } as const;
