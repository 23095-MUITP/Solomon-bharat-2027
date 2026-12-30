import type React from 'react';
// Procedural block-print style artwork used when a product has no photo yet.
const hash = (s: string) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
export function Art({ seed, hue, className = '' }: { seed: string; hue?: number; className?: string }) {
  const h = hash(seed); const hu = hue ?? (h % 360); const kind = h % 5;
  // Muted, tone-on-tone so it sits quietly in the beige theme until a real photo is added.
  const bg = `hsl(${hu} 22% 91%)`, a = `hsl(${hu} 20% 74%)`, b = `hsl(${(hu + 20) % 360} 24% 82%)`, c = `hsl(${hu} 18% 66%)`;
  const items: React.ReactElement[] = [];
  if (kind === 0) { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) items.push(<g key={x + '-' + y} transform={`translate(${40 + x * 80} ${40 + y * 80})`}><path d="M0 -26 C 14 -10, 14 10, 0 26 C -14 10, -14 -10, 0 -26Z" fill={(x + y) % 2 ? a : b} opacity=".9" /><circle r="5" fill={bg} /></g>); }
  else if (kind === 1) { for (let i = 0; i < 12; i++) items.push(<path key={i} d={`M0 ${i * 36 + 10} Q 50 ${i * 36 - 14}, 100 ${i * 36 + 10} T 200 ${i * 36 + 10} T 300 ${i * 36 + 10} T 400 ${i * 36 + 10}`} stroke={i % 3 ? a : b} strokeWidth="5" fill="none" strokeLinecap="round" />); }
  else if (kind === 2) { for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) items.push(<circle key={x + '-' + y} cx={30 + x * 56 + (y % 2) * 28} cy={30 + y * 56} r={(x + y) % 3 === 0 ? 11 : 6} fill={(x * y) % 3 ? a : b} />); }
  else if (kind === 3) { for (let i = 0; i < 9; i++) items.push(<g key={i}><rect x="0" y={i * 46 + 6} width="400" height="22" fill={i % 2 ? a : c} opacity=".85" /><path d={`M0 ${i * 46 + 17} l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9 l12 -9 l12 9`} stroke={bg} strokeWidth="2.5" fill="none" /></g>); }
  else { for (let r = 6; r >= 1; r--) items.push(<circle key={r} cx="200" cy="200" r={r * 32} fill="none" stroke={r % 2 ? a : b} strokeWidth="9" />); for (let i = 0; i < 12; i++) items.push(<path key={'p' + i} transform={`rotate(${i * 30} 200 200)`} d="M200 200 L200 20" stroke={c} strokeWidth="2" opacity=".5" />); }
  return (<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden><rect width="400" height="400" fill={bg} />{items}</svg>);
}
export function ProductImage({ src, seed, hue, className = '', alt = '' }: { src?: string | null; seed: string; hue?: number; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} className={className + ' object-cover'} loading="lazy" /> : <Art seed={seed} hue={hue} className={className} />;
}
