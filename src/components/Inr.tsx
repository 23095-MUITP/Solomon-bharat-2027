import { getSettings } from '@/lib/settings';
export async function Inr({ usd, className = '' }: { usd: number; className?: string }) {
  const s = await getSettings(); return <span className={'text-xs text-muted ' + className}>≈ ₹{Math.round(usd * s.inrPerUsd).toLocaleString('en-IN')} <span className="opacity-70">(indicative)</span></span>;
}
