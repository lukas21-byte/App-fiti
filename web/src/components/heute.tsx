'use client';
import { Check, Dumbbell, Footprints, Play, Settings2 } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { creatin, wasser, zucker } from '@/lib/aktionen';
import { datum, wochentag } from '@/lib/datum';
import { slotJetzt, summe } from '@/lib/essen';
import { hinweis, LEVEL, levelVon, spruch } from '@/lib/figur';
import { cn, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { tick, ton } from '@/lib/ton';
import { fortschritt, istGym, offen, PLAN, titelVon, trainings, uebungenVon } from '@/lib/training';
import type { Stand } from '@/lib/typen';
import { geheZu, oeffne, useUI } from '@/lib/ui';
import { Figur, Kilo } from './figur';
import { Button } from './ui/button';
import { Ding, type DingName } from './ui/ding';
import { Ring } from './ui/teile';

export interface Ziel { k: string; n: string; kurz: string; bild: DingName; an: number; text: string; tun: () => void }
/* Was heute zählt. Antippen erledigt es direkt, wo das geht. */
export function tagesziele(s: Stand, heute: string): Ziel[] {
  const di = wochentag(heute), p = PLAN[di], f = fortschritt(s, di, heute), plaetze = new Set((s.tagebuch[heute] ?? []).map(x => x.slot)).size, w = s.wasser[heute] ?? 0, l: Ziel[] = [];
  if (istGym(di)) l.push({ k: 'training', n: 'Training', kurz: f.ok && !s.workouts[heute] ? `${f.ok} von ${f.n}` : 'Training', bild: 'hantel', an: s.workouts[heute] ? 1 : f.n ? f.ok / f.n * .99 : 0, text: s.workouts[heute] ? 'Alles geschafft' : `${f.ok} von ${f.n}`, tun: () => geheZu('training', { plantag: null }) });
  else if (p.type !== 'rest') { const q = s.schritte[heute] ?? 0; l.push({ k: 'schritte', n: 'Schritte', kurz: q ? zahl(q) : 'Schritte', bild: 'schuh', an: Math.min(1, q / s.ziel.schritte), text: `${zahl(q)} von ${zahl(s.ziel.schritte)}`, tun: () => oeffne({ art: 'schritte' }) }); }
  l.push({ k: 'essen', n: 'Essen', kurz: plaetze ? `${zahl(summe(s, heute).kcal)} kcal` : 'Essen', bild: 'apfel', an: Math.min(1, plaetze / 2), text: plaetze ? `${zahl(summe(s, heute).kcal)} kcal` : 'Noch nichts', tun: () => oeffne({ art: 'suche', slot: slotJetzt() }) },
    { k: 'wasser', n: 'Wasser', kurz: w ? `${zahl(w / 1000, 2)} l` : 'Wasser', bild: 'flasche', an: Math.min(1, w / s.ziel.wasser), text: `${zahl(w / 1000, 2)} l`, tun: () => wasser(heute, 250) },
    { k: 'zucker', n: 'Zucker', kurz: s.zucker[heute] === 'frei' ? 'Zuckerfrei' : 'Zucker', bild: 'zucker', an: s.zucker[heute] === 'frei' ? 1 : 0, text: s.zucker[heute] === 'frei' ? 'Ohne' : s.zucker[heute] === 'doch' ? 'Mit' : 'Offen', tun: () => (s.zucker[heute] ? oeffne({ art: 'zucker' }) : zucker(heute, 'frei')) });
  if (s.creatinAn) l.push({ k: 'creatin', n: 'Creatin', kurz: 'Creatin', bild: 'scoop', an: s.creatin[heute] ? 1 : 0, text: s.creatin[heute] ? 'Genommen' : 'Offen', tun: creatin });
  return l;
}
/* Lebensbalken: ein Feld pro Training bis zum nächsten Level */
export function LevelBalken({ n, className }: { n: number; className?: string }) {
  const i = LEVEL.findLastIndex(l => n >= l.ab), a = LEVEL[i].ab, b = LEVEL[i + 1]?.ab ?? 100, z = Math.max(1, b - a);
  return <div role="progressbar" aria-label="Fortschritt bis zum nächsten Level" aria-valuenow={n - a} aria-valuemax={z} className={cn('flex gap-[3px]', className)}>{Array.from({ length: z }, (_, k) => <span key={k} className={cn('h-2.5 flex-1 first:rounded-l-full last:rounded-r-full', k < n - a || i === LEVEL.length - 1 ? 'bg-akzent' : 'bg-text/12 dunkel:bg-white/18')} />)}</div>;
}
export function Blase({ text, tun, schmal }: { text: string; tun?: () => void; schmal?: boolean }) {
  const stil = cn('relative block rounded-[20px] bg-grund px-4 py-2.5 text-center text-[15px] leading-snug font-semibold text-balance', schmal ? 'max-w-[13rem]' : 'max-w-[17rem]');
  return <div key={text} className="blase">{tun ? <button type="button" onClick={tun} className={cn(stil, 'druck')}>{text}<Zipfel /></button> : <p className={stil}>{text}<Zipfel /></p>}</div>;
}
const Zipfel = () => <span aria-hidden="true" className="absolute -bottom-[7px] left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-grund" />;

export function Heute() {
  const { s, heute, mensa } = useForm(), [sagt, setSagt] = useState<string | null>(null), uhr = useRef<ReturnType<typeof setTimeout>>(undefined), [stunde, setStunde] = useState(() => new Date().getHours());
  useEffect(() => { const t = setInterval(() => setStunde(new Date().getHours()), 60000); return () => { clearInterval(t); clearTimeout(uhr.current); }; }, []);
  const n = trainings(s), l = levelVon(n, s.figur), di = wochentag(heute), p = PLAN[di], f = fortschritt(s, di, heute), fertig = !!s.workouts[heute], h = hinweis(s, heute, mensa, stunde), ziele = tagesziele(s, heute);
  const antippen = () => { tick(); ton('boing'); setSagt(spruch(s, heute, sagt ?? undefined)); clearTimeout(uhr.current); uhr.current = setTimeout(() => setSagt(null), 2800); }, haengt = l.ding === 'ringe' || l.ding === 'sack'; /* hängt von der Decke, die Sprechblase macht Platz */
  const los = () => { const ex = uebungenVon(di).find(e => offen(s, di, e, heute)); geheZu('training', { plantag: null, spieler: ex ? { di, ex: ex.id } : null }); };
  const [knopf, unter, Ikon, tun] = fertig ? ['Training ansehen', 'Heute alles geschafft', Check, () => geheZu('training', { plantag: null })] as const : istGym(di) || p.type === 'outdoor' ? [f.ok ? 'Weitermachen' : `${titelVon(p)} starten`, f.ok ? `${f.ok} von ${f.n} geschafft` : p.type === 'strength' ? `${f.n} Sätze, ${p.duration.replace('Min', 'Minuten')}` : `${p.duration.replace('Min.', 'Minuten').replace(/Min$/, 'Minuten')}`, Play, los] as const
    : p.type === 'steps' ? ['Schritte eintragen', `${zahl(s.schritte[heute] ?? 0)} von ${zahl(s.ziel.schritte)}`, Footprints, () => oeffne({ art: 'schritte' })] as const : ['Was koche ich heute?', 'Ruhetag, guter Tag zum Vorkochen', Dumbbell, () => geheZu('kueche', { kueche: 'rezepte' })] as const;
  return <div className="flex h-dvh min-h-[520px] flex-col" style={{ '--ton': l.ton } as CSSProperties}>
    <div className="relative flex min-h-0 flex-1 flex-col bg-wand px-5 pt-[calc(var(--oben)+10px)]">
      <header className="flex items-center justify-between"><p className="text-[15px] font-semibold opacity-75">{datum(heute)}</p><Button mass="rund" art="still" className="-mr-2" onClick={() => oeffne({ art: 'einstellungen' })} aria-label="Einstellungen"><Settings2 /></Button></header>
      <button type="button" onClick={() => geheZu('bro')} className="mt-0.5 block text-left"><h1 className="sr-only">Heute</h1><Kilo n={n} figur={s.figur} className="text-[min(52px,13.4vw)] leading-none" />
        <span className="mt-2 mb-2 flex items-baseline justify-between gap-3"><span className="font-halle text-[18px]">{l.titel}</span><span className="text-[14px] font-semibold opacity-75">{l.nach ? `Level ${l.i + 1}` : 'Höchstes Level'}</span></span><LevelBalken n={n} /></button>
      <div className="relative mt-3 flex min-h-0 flex-1 flex-col items-center justify-end">
        <Ding n={l.ding} className={cn('absolute right-0 w-[24%] max-w-28', haengt ? 'top-0' : 'bottom-1')} />
        <div className="z-10 mb-1 shrink-0"><Blase schmal={haengt} text={sagt ?? h.text} tun={!sagt && (h.auf || h.tab) ? () => (h.auf ? oeffne(h.auf) : geheZu(h.tab!, { plantag: null })) : undefined} /></div>
        <div className="buehne -mb-3 min-h-0 w-full flex-1"><Figur n={n} figur={s.figur} froh={fertig} tipp={antippen} /></div>
      </div>
    </div>
    <div className="shrink-0 px-5 pt-4 pb-[calc(var(--leiste)+14px)]">
      <ul className="-mx-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${ziele.length}, minmax(0, 1fr))` }}>{ziele.map(z => <li key={z.k}><button type="button" onClick={z.tun} aria-label={`${z.n}: ${z.text}`} className="druck grid w-full justify-items-center gap-1.5">
        <Ring an={z.an} mass={56} dicke={4.5} farbe={z.an >= 1 ? 'var(--gruen)' : undefined}><Ding n={z.bild} className={cn('relative size-9', z.an >= 1 && 'plopp')} />{z.an >= 1 && <span className="plopp absolute -right-0.5 -bottom-0.5 grid size-[21px] place-items-center rounded-full bg-gruen text-grund ring-3 ring-grund"><Check className="size-3.5" strokeWidth={4.5} /></span>}</Ring>
        <span className="text-[13px] font-semibold text-leise">{z.kurz}</span></button></li>)}</ul>
      <Button art={fertig ? 'zweit' : 'haupt'} mass="gross" className="mt-4" onClick={tun}><Ikon className="size-6" strokeWidth={2.6} fill={Ikon === Play ? 'currentColor' : 'none'} /><span className="text-left leading-tight">{knopf}<span className="block font-sans text-[13.5px] font-semibold opacity-70">{unter}</span></span></Button>
    </div>
  </div>;
}
export const useTon = () => { const n = useForm(z => trainings(z.s)), f = useForm(z => z.s.figur); return levelVon(n, f).ton; };
export const useTab = () => useUI(u => u.tab);
