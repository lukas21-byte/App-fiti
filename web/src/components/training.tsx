'use client';
import { Check, ChevronRight, History, Play } from 'lucide-react';
import { cardioHaken } from '@/lib/aktionen';
import { datum, montag, tag, wochentag } from '@/lib/datum';
import { cn, mehrzahl, pfad, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { bewegungVon, cardioKey, exName, fortschritt, istGym, kennt, offen, PLAN, saetzeVon, titelVon, uebungenVon, wochenSerie } from '@/lib/training';
import type { Stand, Uebung } from '@/lib/typen';
import { oeffne, useUI } from '@/lib/ui';
import { Button } from './ui/button';
import { Balken, Bild3D, Haken, Leer } from './ui/teile';

/* Ring um das Datum: grün, wenn an diesem Plantag trainiert wurde */
function Woche({ di, setze }: { di: number; setze: (i: number) => void }) {
  const { s, heute } = useForm(), mo = montag(heute);
  return <div className="grid grid-cols-7" role="group" aria-label="Wochentag wählen">{PLAN.map((p, i) => {
    const d = tag(i, mo), ok = Object.entries(s.workouts).some(([k, w]) => w.di === i && k >= mo && k <= tag(6, mo)), an = di === i;
    return <button key={i} type="button" aria-pressed={an} aria-label={`${datum(d)}: ${titelVon(p)}${ok ? ', geschafft' : ''}`} onClick={() => setze(i)} className="druck grid justify-items-center gap-1.5 py-1"><span className={cn('text-[13px] font-bold', d === heute ? 'text-text' : 'text-leise')}>{p.short}</span>
      <span className={cn('tab relative grid size-11 place-items-center rounded-full border-[3px] text-[16px] font-bold', an ? 'bg-text text-grund' : '', ok ? 'border-gruen' : an ? 'border-text' : istGym(i) ? 'border-linie' : 'border-transparent')}>{+d.slice(8)}{ok && <span className="absolute -right-1 -bottom-1 grid size-[18px] place-items-center rounded-full bg-gruen text-grund ring-2 ring-grund"><Check className="size-3" strokeWidth={5} /></span>}</span></button>;
  })}</div>;
}
export const dosis = (s: Stand, di: number, ex: Uebung, heute: string) => { if (ex.mode === 'cardio') return `${ex.targetMin} Minuten`; const l = saetzeVon(s, di, ex, heute), x = l.find(q => !q.ok) ?? l[l.length - 1]; return ex.mode === 'time' ? `${l.length} × ${x.sek} Sekunden` : kennt(s, ex, heute) ? `${l.length} × ${ex.reps}, ${zahl(x.kg, 2)} kg` : `${l.length} × ${ex.reps}, Gewicht finden`; };
function Zeile({ ex, di }: { ex: Uebung; di: number }) {
  const { s, heute } = useForm(), rest = offen(s, di, ex, heute), l = ex.mode === 'cardio' ? [{ ok: !!s.cardio[cardioKey(di, ex, heute)] }] : saetzeVon(s, di, ex, heute);
  return <button type="button" onClick={() => useUI.setState({ spieler: { di, ex: ex.id } })} className="flex w-full items-center gap-3.5 py-3 text-left active:opacity-60">
    <span className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-flaeche"><img src={pfad(`img/uebungen/${bewegungVon(s, ex)}.webp`)} alt="" loading="lazy" className={cn('size-full object-contain', !rest && 'opacity-30')} />{!rest && <span className="absolute inset-0 grid place-items-center"><Haken an className="size-9 rounded-full" /></span>}</span>
    <span className="min-w-0 flex-1"><span className="block leading-tight font-bold">{exName(s, ex)}</span><span className="tab mt-0.5 block text-[14.5px] text-leise">{dosis(s, di, ex, heute)}</span><span className="mt-1.5 flex gap-1" aria-label={`${l.length - rest} von ${l.length} geschafft`}>{l.map((x, i) => <span key={i} className={cn('h-[7px] w-6 rounded-full', x.ok ? 'bg-gruen' : 'bg-linie')} />)}</span></span><ChevronRight className="size-5 text-leise" /></button>;
}
export function Training() {
  const { s, heute } = useForm(), wahl = useUI(u => u.plantag), di = wahl ?? wochentag(heute), p = PLAN[di], l = uebungenVon(di), f = fortschritt(s, di, heute), serie = wochenSerie(s, heute), fertig = istGym(di) && s.workouts[heute]?.di === di, naechste = l.find(e => offen(s, di, e, heute));
  return <div className="px-5 pt-[calc(var(--oben)+10px)] pb-[calc(var(--leiste)+100px)]">
    <header className="flex min-h-11 items-center justify-between"><h1>Training</h1><Button mass="rund" art="still" className="-mr-2" onClick={() => oeffne({ art: 'verlauf' })} aria-label="Trainingsverlauf"><History /></Button></header>
    <div className="mt-2"><Woche di={di} setze={i => useUI.setState({ plantag: i === wochentag(heute) ? null : i })} /></div>
    <section className="mt-7"><div className="flex items-end justify-between gap-3"><div><h2 className="text-[26px]">{titelVon(p)}</h2><p className="mt-1 text-[15px] text-leise">{l.length > 1 ? `${mehrzahl(l.length, 'Übung', 'Übungen')}, ${p.duration.replace('Min', 'Minuten')}` : p.type === 'steps' ? 'Kein Training, nur laufen' : p.type === 'rest' ? 'Der Muskel wächst in der Pause' : p.duration.replace(/Min\.?$/, 'Minuten')}</p></div>{f.n > 1 && p.type === 'strength' && <span className="zahl tab text-[22px]">{f.ok}<span className="text-leise">/{f.n}</span></span>}</div>
      {p.type === 'strength' && <Balken w={f.ok} z={f.n} className="mt-3" farbe="bg-gruen" name="Geschaffte Sätze" />}
      {l.length > 0 && <div className="zeilen mt-2">{l.map(ex => <Zeile key={ex.id} ex={ex} di={di} />)}</div>}
      {p.type === 'steps' && <Leer bild="icons/schuh" titel={`${zahl(s.schritte[heute] ?? 0)} Schritte`} aktion={<Button onClick={() => oeffne({ art: 'schritte' })}>Schritte eintragen</Button>}>Ziel heute sind {zahl(s.ziel.schritte)}. Die Zahl findest du in Apple Health.</Leer>}
      {p.type === 'rest' && <Leer bild="icons/fryer" titel="Heute kein Training" aktion={<Button onClick={() => useUI.setState({ tab: 'kueche', kueche: 'rezepte' })}>Rezepte ansehen</Button>}>Guter Tag, um Boxen für die nächsten Tage vorzukochen.</Leer>}
      {serie > 1 && <p className="mt-5 text-[15px] text-leise">Du trainierst seit {serie} Wochen mindestens dreimal. Weiter so.</p>}
    </section>
    {l.length > 0 && !fertig && naechste && <div className="fixed inset-x-0 bottom-[var(--leiste)] z-20 mx-auto max-w-[560px] bg-linear-to-t from-grund from-70% to-transparent px-5 pt-6 pb-3">{p.type === 'outdoor' ? <Button art="haupt" mass="gross" onClick={() => cardioHaken(di, 'tag')}><Check />War ich draußen</Button> : <Button art="haupt" mass="gross" onClick={() => useUI.setState({ spieler: { di, ex: naechste.id } })}><Play className="size-6" fill="currentColor" />{f.ok ? 'Weitermachen' : di === wochentag(heute) ? 'Training starten' : 'Heute stattdessen machen'}</Button>}</div>}
    {fertig && <div className="mt-6 flex items-center gap-4 rounded-[22px] bg-gruen-hell p-4"><Bild3D n={`figur/${s.figur}-${Math.floor(Math.min(100, s.alteTrainings + Object.keys(s.workouts).length) / 10) * 10}-jubel`} className="-my-2 h-24 w-auto" /><div><h3>Alles geschafft</h3><p className="mt-1 text-[15px]">{s.workouts[heute].vol ? `${zahl(s.workouts[heute].vol)} kg bewegt. ` : ''}Jetzt essen und schlafen.</p></div></div>}
  </div>;
}
