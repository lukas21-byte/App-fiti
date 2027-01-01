'use client';
import { Check } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import zitate from '@/daten/zitate.json';
import { creatin } from '@/lib/aktionen';
import { datum, jahrestag } from '@/lib/datum';
import { levelVon } from '@/lib/figur';
import { cn } from '@/lib/format';
import { aendern, useForm } from '@/lib/speicher';
import { ton } from '@/lib/ton';
import { trainings } from '@/lib/training';
import { Figur } from './figur';
import { Button } from './ui/button';
import { Ding } from './ui/ding';
import { Haken } from './ui/teile';
export const zitat = (heute: string) => (zitate as string[])[(jahrestag(heute) - 1) % zitate.length];
/* Der erste Moment des Tages: Spruch, Figur, Creatin. Danach erst die App. */
export function Startbild() {
  const { s, heute } = useForm(), n = trainings(s), z = zitat(heute), [zu, setZu] = useState(false), weg = () => { ton('tipp'); setZu(true); setTimeout(() => aendern((x, h) => { x.zitatTag = h; x.creatinTag = h; }), 340); }; useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);
  return <div role="dialog" aria-modal="true" aria-label="Guten Morgen" className={cn('fixed inset-0 z-50 flex flex-col bg-wand px-5 pt-[calc(var(--oben)+22px)] transition-transform duration-[340ms] ease-[cubic-bezier(.6,0,.2,1)]', zu && '-translate-y-full')} style={{ '--ton': levelVon(n, s.figur).ton } as CSSProperties}>
    <p className="text-[15px] font-semibold opacity-75">{datum(heute)}</p><blockquote className={cn('mt-3 font-halle leading-[1.08] text-balance', z.length > 90 ? 'text-[26px]' : z.length > 55 ? 'text-[31px]' : 'text-[37px]')}>{z}</blockquote>
    <div className="buehne mt-4 -mb-3 min-h-0 flex-1"><Figur n={n} figur={s.figur} /></div>
    <div className="-mx-5 bg-grund px-5 pt-4 pb-[calc(16px+max(var(--unten),8px))]">{s.creatinAn && <button type="button" role="checkbox" aria-checked={!!s.creatin[heute]} onClick={creatin} className="druck mb-3 flex w-full items-center gap-3 rounded-[20px] bg-flaeche p-2.5 pr-4 text-left"><Ding n="scoop" className="size-13" /><span className="flex-1"><b className="block leading-tight">Creatin</b><span className="text-[14px] text-leise">{s.creatin[heute] ? 'Genommen' : '1 Scoop in ein Glas Wasser'}</span></span><Haken an={!!s.creatin[heute]} /></button>}<Button art="haupt" mass="gross" onClick={weg}>{s.creatinAn && s.creatin[heute] ? <><Check strokeWidth={3.4} />Los geht’s</> : 'Los geht’s'}</Button></div></div>;
}
