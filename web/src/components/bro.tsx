'use client';
import { Lock, RotateCcw, Settings2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Slider } from 'radix-ui';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { montag, tag } from '@/lib/datum';
import { summe, trend, verbrauch } from '@/lib/essen';
import { FIGUREN, LEVEL, levelVon, spruch } from '@/lib/figur';
import { cn, mehrzahl, pfad, zahl } from '@/lib/format';
import { aendern, useForm } from '@/lib/speicher';
import { tick, ton } from '@/lib/ton';
import { trainings, wochenSerie } from '@/lib/training';
import type { FigurName } from '@/lib/typen';
import { oeffne } from '@/lib/ui';
import { ZuckerTag } from './blaetter/koerper';
import { Figur, figurBild, Kilo } from './figur';
import { Blase } from './heute';
import { Button } from './ui/button';
import { Bild3D } from './ui/teile';
const Kurve = dynamic(() => import('./kurve'), { ssr: false, loading: () => <div className="h-44 animate-pulse rounded-2xl bg-flaeche" /> });

function Jahr() { const { s, heute } = useForm(), j = heute.slice(0, 4), t: string[] = []; for (let d = montag(`${j}-01-01`); d <= `${j}-12-31`; d = tag(1, d)) t.push(d); return <div className="grid grid-flow-col grid-rows-7 gap-[2.5px]" role="img" aria-label={`Trainings in ${j}: ${Object.keys(s.workouts).filter(d => d.startsWith(j)).length}`}>{t.map(d => <span key={d} className={cn('aspect-square rounded-[2px]', !d.startsWith(j) ? 'opacity-0' : s.workouts[d] ? 'bg-gruen' : d === heute ? 'bg-leise' : 'bg-flaeche')} />)}</div>; }
/* Die Bühne hält den Regler für sich. Beim Schieben wird nur sie neu gezeichnet, nicht die ganze Seite. */
function Buehne({ ruf }: { ruf: string }) {
  const { s, heute } = useForm(), n = trainings(s), [schau, setSchau] = useState<number | null>(null), z = schau ?? n, l = levelVon(z, s.figur), [sagt, setSagt] = useState<string | null>(ruf || null);
  useEffect(() => { const u = setTimeout(() => { for (let i = 0; i <= 100; i += 10) for (const a of ['', '-bauch', '-gesicht']) new Image().src = figurBild(s.figur, i, a); }, 600); return () => clearTimeout(u); }, [s.figur]); /* alle Stufen vorladen, damit beim Schieben nichts nachlädt */
  useEffect(() => { if (!sagt) return; const u = setTimeout(() => setSagt(null), 2800); return () => clearTimeout(u); }, [sagt]);
  return <section className="bg-wand px-5 pt-[calc(var(--oben)+10px)] pb-6 transition-colors" style={{ '--ton': l.ton } as CSSProperties}><header className="flex items-start justify-between"><div><Kilo n={z} figur={s.figur} className="block text-[min(48px,12.4vw)] leading-none" /><h1 className="mt-2 text-[21px]">{l.titel}</h1></div><Button mass="rund" art="still" className="-mr-2" onClick={() => oeffne({ art: 'einstellungen' })} aria-label="Einstellungen"><Settings2 /></Button></header>
    <div className="relative mt-1 flex h-[min(44dvh,390px)] flex-col items-center justify-end">{sagt && <div className="absolute top-0 z-10"><Blase schmal={l.ding === 'ringe' || l.ding === 'sack'} text={sagt} /></div>}<Bild3D n={`dinge/${l.ding}`} className={cn('absolute right-0 w-[25%] max-w-30', l.ding === 'ringe' || l.ding === 'sack' ? 'top-0' : 'bottom-1')} /><Figur n={z} figur={s.figur} tipp={() => { tick(); ton('boing'); setSagt(spruch(s, heute, sagt ?? undefined)); }} className="h-[88%]" /></div>
    <div className="mt-3 flex min-h-11 items-center justify-between gap-3"><p className="text-[15px] font-semibold">{schau === null ? l.nach ? `Noch ${mehrzahl(l.nach.ab - n, 'Training', 'Trainings')} bis „${l.nach.titel}“` : 'Mehr geht nicht. Jetzt halten.' : `So nach ${mehrzahl(z, 'Training', 'Trainings')}`}</p>{schau !== null && <Button mass="klein" art="dunkel" onClick={() => setSchau(null)}><RotateCcw className="size-4" />Jetzt</Button>}</div>
    <Slider.Root value={[z]} min={0} max={100} step={1} onValueChange={([x]) => setSchau(x)} className="relative flex h-11 touch-none items-center select-none"><Slider.Track className="relative h-3 grow rounded-full bg-text/15"><Slider.Range className="absolute h-full rounded-full bg-akzent" /></Slider.Track><Slider.Thumb aria-label="In die Zukunft schauen, Anzahl Trainings" className="block size-9 rounded-full border-[5px] border-akzent bg-white shadow-[0_2px_8px_rgba(11,26,51,.3)]" /></Slider.Root><p className="text-[14px] font-semibold opacity-70">Schieben und in die Zukunft schauen</p></section>;
}
/* Erst zeichnen, wenn es fast im Bild ist. Hält den Platz frei, damit beim Scrollen nichts springt. */
function Spaeter({ hoehe, children }: { hoehe: number; children: ReactNode }) {
  const r = useRef<HTMLDivElement>(null), [da, setDa] = useState(false);
  useEffect(() => { const b = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setDa(true); b.disconnect(); } }, { rootMargin: '400px' }); if (r.current) b.observe(r.current); return () => b.disconnect(); }, []);
  return <div ref={r} style={da ? undefined : { minHeight: hoehe }}>{da && children}</div>;
}
export function Bro() {
  const { s, heute } = useForm(), n = trainings(s), [wahl, setWahl] = useState({ i: 0, ruf: '' }), F = FIGUREN[s.figur], t = trend(s), jetzt = t[t.length - 1], v = verbrauch(s, heute), mo = montag(heute);
  const woche = Array.from({ length: 7 }, (_, i) => tag(i, mo)).filter(d => d <= heute), essTage = woche.filter(d => summe(s, d).kcal > 500), schnitt = essTage.length ? essTage.reduce((a, d) => a + summe(s, d).kcal, 0) / essTage.length : 0;
  return <><Buehne key={wahl.i} ruf={wahl.ruf} />
    <div className="px-5 pb-[calc(var(--leiste)+28px)]">
      <section className="mt-7"><div className="flex items-baseline justify-between"><h2>Deine Halle</h2><span className="tab text-[15px] text-leise">{LEVEL.filter(x => n >= x.ab).length} von {LEVEL.length}</span></div><ul className="mt-3 grid grid-cols-5 gap-2">{LEVEL.map((x, i) => { const da = n >= x.ab; return <li key={x.ding}><button type="button" onClick={() => oeffne({ art: 'level', i })} aria-label={da ? x.dingName : `Level ${i + 1}, verschlossen, ab ${x.ab} Trainings`} className="druck relative grid aspect-square w-full place-items-center rounded-[18px] bg-flaeche p-1.5"><Bild3D n={`dinge/${x.ding}`} className={cn('size-full', !da && 'opacity-15 brightness-0 dunkel:opacity-25 dunkel:invert')} />{!da && <span className="tab absolute bottom-1 flex items-center gap-0.5 text-[12px] font-bold text-leise"><Lock className="size-3" strokeWidth={3} />{x.ab}</span>}</button></li>; })}</ul></section>
      <section className="mt-8"><h2>Wer trainiert mit dir?</h2><div className="mt-3 grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Figur">{(Object.keys(FIGUREN) as FigurName[]).map(k => <button key={k} type="button" role="radio" aria-checked={s.figur === k} onClick={() => { aendern(x => { x.figur = k; }); tick(); ton('tipp'); const r = FIGUREN[k].ruf?.[0]; setWahl(w => ({ i: w.i + 1, ruf: r ? `${r[0]} ${r[1]}` : '' })); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={cn('druck rounded-[20px] border-[3px] bg-flaeche px-2 pt-3 pb-2.5 text-center', s.figur === k ? 'border-akzent' : 'border-transparent')}><img src={pfad(`img/icons/kopf-${k}.webp`)} alt="" className="mx-auto size-18 object-contain" /><b className="mt-1 block">{FIGUREN[k].name}</b></button>)}</div></section>
      <section className="mt-8"><h2>Diese Woche</h2><dl className="mt-3 grid grid-cols-3 text-center">{[[`${Object.keys(s.workouts).filter(d => d >= mo).length}/4`, 'Trainings'], [schnitt ? zahl(Math.round(schnitt / 10) * 10) : '0', 'kcal am Tag'], [String(wochenSerie(s, heute)), 'Wochen in Folge']].map(([w, k]) => <div key={k}><dd className="zahl tab text-[25px]">{w}</dd><dt className="mt-1 text-[14px] text-leise">{k}</dt></div>)}</dl></section>
      <section className="mt-8"><div className="flex items-center justify-between"><h2>Ohne Zucker</h2><button type="button" className="min-h-11 text-[15px] font-bold text-blau" onClick={() => oeffne({ art: 'zucker' })}>Alles zeigen</button></div><div className="mt-2 grid grid-cols-7 gap-1.5">{[-6, -5, -4, -3, -2, -1, 0].map(o => <ZuckerTag key={o} d={tag(o, heute)} />)}</div></section>
      <section className="mt-8"><div className="flex items-center justify-between gap-3"><div><h2>Dein Gewicht</h2>{jetzt && <p className="zahl tab mt-1.5 text-[28px]">{zahl(jetzt.kg, 1)} kg</p>}</div><Button onClick={() => oeffne({ art: 'wiegen' })}>Eintragen</Button></div>{t.length > 1 ? <div className="mt-3"><Spaeter hoehe={194}><Kurve punkte={t.slice(-90).map(g => ({ d: g.d, a: g.t, b: g.kg }))} einheit="kg" ziel={s.ziel.kg} name="Linie ist der Trend, Punkte sind Messungen" /></Spaeter></div> : <p className="mt-1.5 text-[15px] text-leise">{jetzt ? 'Ab der zweiten Messung siehst du hier deinen Trend.' : 'Trag dein Gewicht ein, dann siehst du hier deinen Trend.'}</p>}{v && <p className="mt-3">Du verbrauchst geschätzt <b>{zahl(v)} kcal</b> am Tag, berechnet aus deinem Essen und deinem Gewichtstrend.</p>}</section>
      <section className="mt-8"><h2>{heute.slice(0, 4)}</h2><p className="mt-1 mb-3 text-[15px] text-leise">{mehrzahl(Object.keys(s.workouts).filter(d => d.startsWith(heute.slice(0, 4))).length, 'Training', 'Trainings')} dieses Jahr</p><Spaeter hoehe={46}><Jahr /></Spaeter></section>
      <p className="mt-8 text-center text-[14px] text-leise">{F.name} nimmt nie wieder zu. Auch nicht, wenn du mal Pause machst.</p>
    </div></>;
}
