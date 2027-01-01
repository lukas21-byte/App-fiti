'use client';
import { Switch as S, ToggleGroup as T } from 'radix-ui';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/format';
/* Umschalter mit gleitender Fläche, für zwei bis vier Möglichkeiten */
export function Segmente<K extends string>({ wert, setze, teile, name, className }: { wert: K; setze: (k: K) => void; teile: readonly (readonly [K, ReactNode])[]; name: string; className?: string }) {
  const i = teile.findIndex(x => x[0] === wert);
  return <T.Root type="single" value={wert} onValueChange={k => k && setze(k as K)} aria-label={name} className={cn('relative grid rounded-2xl bg-flaeche p-1', className)} style={{ gridTemplateColumns: `repeat(${teile.length}, minmax(0, 1fr))` }}>
    <span aria-hidden="true" className="absolute inset-y-1 left-1 rounded-xl bg-grund shadow-[0_1px_4px_rgba(11,26,51,.14)] transition-transform duration-300 ease-feder dunkel:bg-linie" style={{ width: `calc((100% - 8px) / ${teile.length})`, transform: `translateX(${Math.max(0, i) * 100}%)` }} />
    {teile.map(([k, n]) => <T.Item key={k} value={k} className="relative min-h-10 rounded-xl px-1.5 text-[15px] leading-tight font-bold text-leise data-[state=on]:text-text">{n}</T.Item>)}
  </T.Root>;
}
export function Chips<K extends string | number>({ wert, setze, teile, name, umbruch }: { wert: K | null; setze: (k: K) => void; teile: readonly (readonly [K, string])[]; name: string; umbruch?: boolean }) {
  return <div role="group" aria-label={name} className={cn('gap-2', umbruch ? 'flex flex-wrap' : 'reihe -mx-5 px-5')}>{teile.map(([k, n]) => <Chip key={String(k)} an={wert === k} onClick={() => setze(k)}>{n}</Chip>)}</div>;
}
export const Chip = ({ an, className, ...p }: { an?: boolean; className?: string; onClick?: () => void; children: ReactNode }) => <button type="button" aria-pressed={!!an} className={cn('druck min-h-11 shrink-0 rounded-full px-4 text-[15px] font-bold', an ? 'bg-text text-grund' : 'bg-flaeche text-text', className)} {...p} />;
export function Schalter({ an, setze, titel, text }: { an: boolean; setze: (b: boolean) => void; titel: string; text?: string }) {
  const id = useId();
  return <div className="flex min-h-14 items-center justify-between gap-4 py-2"><label htmlFor={id} className="flex-1"><span className="block font-semibold">{titel}</span>{text && <span className="block text-[14px] text-leise">{text}</span>}</label>
    <S.Root id={id} checked={an} onCheckedChange={setze} className="h-8 w-13 shrink-0 rounded-full bg-linie p-[3px] transition-colors data-[state=checked]:bg-gruen"><S.Thumb className="block size-[26px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-feder data-[state=checked]:translate-x-5" /></S.Root></div>;
}
