import { ORDER_FLOW, ORDER_LABEL, cn } from '@/lib/utils';
export function OrderTimeline({ status }: { status: string }) {
  if (status === 'CANCELLED') return <p className="text-sm font-semibold text-clay-dark">This order was cancelled.</p>;
  const idx = ORDER_FLOW.indexOf(status as any);
  return (<ol className="flex flex-wrap gap-y-4">{ORDER_FLOW.map((s, i) => (<li key={s} className="flex min-w-[110px] flex-1 flex-col items-center text-center"><div className="flex w-full items-center"><div className={cn('h-0.5 flex-1', i === 0 ? 'opacity-0' : i <= idx ? 'bg-sage' : 'bg-sand')} /><div className={cn('grid h-7 w-7 place-items-center rounded-full border-2 text-[11px] font-bold', i < idx ? 'border-sage bg-sage text-paper' : i === idx ? 'border-clay bg-clay text-paper' : 'border-sand bg-paper text-muted')}>{i < idx ? '✓' : i + 1}</div><div className={cn('h-0.5 flex-1', i === ORDER_FLOW.length - 1 ? 'opacity-0' : i < idx ? 'bg-sage' : 'bg-sand')} /></div><p className={cn('mt-1.5 px-1 text-[11px] leading-tight', i === idx ? 'font-bold text-ink' : 'text-muted')}>{ORDER_LABEL[s]}</p></li>))}</ol>);
}
