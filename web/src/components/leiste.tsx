'use client';
import { Apple, ChefHat, Dumbbell, House } from 'lucide-react';
import { FIGUREN } from '@/lib/figur';
import { cn } from '@/lib/format';
import { liste } from '@/lib/kueche';
import { useForm } from '@/lib/speicher';
import { tick } from '@/lib/ton';
import { trainings } from '@/lib/training';
import { geheZu, TABS, useUI, type Tab } from '@/lib/ui';
import { Kopf } from './figur';
const PUNKTE = [['heute', 'Heute', House], ['training', 'Training', Dumbbell], ['essen', 'Essen', Apple], ['kueche', 'Küche', ChefHat]] as const;
export function Leiste() {
  const tab = useUI(u => u.tab), figur = useForm(z => z.s.figur), n = useForm(z => trainings(z.s)), zettel = useForm(z => (z.s.plan.length || z.s.eigene.length ? liste(z.s).filter(x => !x.ok && !x.zuhause).length : 0));
  const punkt = (k: Tab, n: string, bild: React.ReactNode, zahl = 0) => <button key={k} type="button" aria-current={tab === k ? 'page' : undefined} onClick={() => { tick(6); geheZu(k); }} className={cn('druck relative grid h-[58px] flex-1 content-center justify-items-center gap-1', tab === k ? 'text-text' : 'text-leise')}>
    <span className="relative grid h-[30px] w-14 place-items-center"><span className={cn('relative', tab === k && 'text-auf-akzent')}>{bild}</span>{zahl > 0 && <span className="absolute -top-0.5 right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-blau px-1 text-[11px] font-bold text-grund" aria-label={`${zahl} Artikel offen`}>{zahl}</span>}</span><span className="text-[12px] leading-none font-bold">{n}</span></button>;
  return <nav aria-label="Hauptmenü" className="fixed inset-x-0 bottom-0 z-30 border-t border-linie bg-grund pb-[max(var(--unten),8px)]"><div className="mx-auto max-w-[560px] px-2 pt-1"><div className="relative flex"><span aria-hidden="true" className="absolute top-0 left-0 grid h-[58px] w-1/5 justify-items-center pt-[5px] transition-transform duration-300 ease-feder" style={{ transform: `translateX(${TABS.indexOf(tab) * 100}%)` }}><span className="h-[30px] w-14 rounded-full bg-akzent" /></span>{PUNKTE.map(([k, n, I]) => punkt(k, n, <I className="size-6" strokeWidth={2.3} />, k === 'kueche' ? zettel : 0))}{punkt('bro', FIGUREN[figur].name, <Kopf n={n} figur={figur} className="size-[30px] rounded-full dunkel:bg-white/30" />)}</div></div></nav>;
}
