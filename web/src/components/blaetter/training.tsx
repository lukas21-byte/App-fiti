'use client';
import { ArrowLeftRight, Pause, Play, Rotate3d, Snail } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import anleitung from '@/daten/anleitung.json';
import bewegungZu from '@/daten/bewegung-zu.json';
import muskelName from '@/daten/muskel-name.json';
import { notiz, tauschen } from '@/lib/aktionen';
import { datum } from '@/lib/datum';
import type { Vorfuehrung } from '@/lib/drei/figur';
import { cn, mehrzahl, pfad, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { bewegungVon, einRM, exKey, exName, PLAN, rekordVorher, uebungenVon } from '@/lib/training';
import { Button } from '../ui/button';
import { Leer } from '../ui/teile';
const Kurve = dynamic(() => import('../kurve'), { ssr: false, loading: () => <div className="h-40 animate-pulse rounded-2xl bg-flaeche" /> });
const TEXT = anleitung as Record<string, { so: string[]; nicht: string; geraet: string }>, MUSKEL = muskelName as Record<string, string>, ZU = bewegungZu as unknown as Record<string, [string, string]>;

/* 3D wird erst geladen, wenn diese Ansicht offen ist, und beim Schließen sofort wieder gestoppt */
function Bewegung({ id }: { id: string }) {
  const ziel = useRef<HTMLDivElement>(null), [v, setV] = useState<Vorfuehrung | null>(null), [takt, setTakt] = useState(''), [fehler, setFehler] = useState(false), [an, setAn] = useState(true), [langsam, setLangsam] = useState(false);
  useEffect(() => { let weg = false; import('@/lib/drei/figur').then(async d => { if (weg || !ziel.current) return; const f = await d.zeigen(ziel.current, id, t => !weg && setTakt(t)); if (!weg) setV(f); }).catch(() => !weg && setFehler(true)); return () => { weg = true; import('@/lib/drei/figur').then(d => d.stopp()); }; }, [id]);
  return <><div className="relative -mx-5 aspect-square max-h-[46dvh] w-[calc(100%+40px)] overflow-hidden bg-flaeche bg-contain bg-center bg-no-repeat" style={{ backgroundImage: v ? 'none' : `url(${pfad(`img/gross/${id}.webp`)})` }}><div ref={ziel} className="absolute inset-0 [&_canvas]:size-full" />{/* gehört nur three.js, React fasst den Inhalt nicht an */}{takt !== '' && !fehler && <span className="zahl pointer-events-none absolute top-3 left-4 z-10 rounded-full bg-grund/90 px-3.5 py-2 text-[18px]">{takt}</span>}</div>
    {fehler ? <p className="mt-2 text-[15px] text-leise">Die Animation lädt gerade nicht. Die Anleitung unten reicht aus.</p> : <div className="mt-3 grid grid-cols-3 gap-2"><Button mass="klein" disabled={!v} onClick={() => setAn(v!.pause())}>{an ? <Pause className="size-5" /> : <Play className="size-5" />}{an ? 'Pause' : 'Weiter'}</Button><Button mass="klein" disabled={!v} aria-pressed={langsam} className={cn(langsam && 'bg-text text-grund [--kante:transparent]')} onClick={() => setLangsam(v!.langsam())}><Snail className="size-5" />Langsam</Button><Button mass="klein" disabled={!v} onClick={() => v!.blick('drehen')}><Rotate3d className="size-5" />Drehen</Button></div>}
    {v && <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[15px] font-semibold">{v.muskeln.flatMap((l, i) => l.map(x => <li key={x} className="flex items-center gap-2"><span className={cn('size-3 rounded-[4px]', i ? 'bg-[#ffb03a]' : 'bg-[#ff4b2b]')} />{MUSKEL[x]}{i ? <span className="font-medium text-leise">hilft mit</span> : ''}</li>))}</ul>}</>;
}
export function UebungBlatt({ id, di }: { id: string; di: number }) {
  const { s, heute } = useForm(), ex = uebungenVon(di).find(e => e.id === id)!, b = bewegungVon(s, ex), t = TEXT[b], andere = (ZU[ex.id] ?? ZU.tag)[s.tausch[ex.id] ? 0 : 1], verlauf = Object.entries(s.verlauf[exKey(s, ex)] ?? {}).sort((x, y) => (x[0] < y[0] ? 1 : -1)), r = rekordVorher(s, ex, heute), kraft = !ex.mode && verlauf.length > 1;
  return <><Bewegung key={b} id={b} />
    <h3 className="mt-6">So geht’s</h3><ol className="mt-2 grid gap-2.5">{t.so.map((x, i) => <li key={i} className="flex gap-3"><span className="zahl w-4 shrink-0 text-[18px] text-leise">{i + 1}</span>{x}</li>)}</ol>
    <h3 className="mt-6">Typischer Fehler</h3><p className="mt-1.5">{t.nicht}</p><h3 className="mt-6">Daran erkennst du es im Studio</h3><p className="mt-1.5">{t.geraet}</p>
    {ex.alt && <><h3 className="mt-6">Gerät besetzt?</h3><button type="button" onClick={() => tauschen(ex.id)} className="druck mt-2 flex w-full items-center gap-3 rounded-2xl bg-flaeche p-2.5 text-left"><img src={pfad(`img/uebungen/${andere}.webp`)} alt="" className="size-14 rounded-xl bg-grund object-cover" /><span className="flex-1"><b className="block leading-tight">{(s.tausch[ex.id] ? ex.name : ex.alt).replace(/\s*\(Maschine\)/, '')}</b><span className="text-[14px] text-leise">Stattdessen machen</span></span><ArrowLeftRight className="mr-2 size-5 text-leise" /></button></>}
    {!ex.mode && <label className="mt-6 block"><h3>Notiz zum Gerät</h3><textarea defaultValue={s.notizen[ex.id] ?? ''} onBlur={e => notiz(ex.id, e.target.value)} rows={2} placeholder="Sitzhöhe 4, enger Griff" className="feld mt-2 h-auto py-3" /></label>}
    {verlauf.length > 0 && <><div className="mt-6 flex items-baseline justify-between"><h3>Verlauf</h3>{r && !ex.mode && <span className="tab text-[14px] text-leise">Bestleistung {zahl(r.kg, 1)} kg × {r.reps}</span>}</div>{kraft && <div className="mt-2"><Kurve punkte={verlauf.slice(0, 40).reverse().map(([d, l]) => ({ d, a: Math.round(Math.max(...l.map(einRM)) * 10) / 10 }))} einheit="kg" name="Geschätzte Kraft für eine Wiederholung" /></div>}
      <ul className="zeilen mt-1">{verlauf.slice(0, 6).map(([d, l]) => <li key={d} className="flex justify-between gap-4 py-2.5 text-[15px]"><span className="font-semibold">{datum(d, 'd. MMM')}</span><span className="tab text-right text-leise">{l.map(x => (x.sek ? `${x.sek} s` : `${zahl(x.kg, 1)}×${x.reps}`)).join('  ')}</span></li>)}</ul></>}
    <a className="mt-4 flex min-h-11 items-center text-[15px] font-semibold text-blau underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exName(s, ex).replace(/[()]/g, '') + ' richtige Ausführung')}`}>Videos mit echten Menschen suchen</a></>;
}
export function VerlaufBlatt() {
  const { s } = useForm(), w = Object.entries(s.workouts).sort((a, b) => (a[0] < b[0] ? 1 : -1)), rek = PLAN.flatMap(p => p.exercises ?? []).filter(e => !e.mode).map(ex => ({ ex, r: rekordVorher(s, ex, '9999') })).filter(x => x.r);
  if (!w.length && !rek.length) return <Leer bild="icons/hantel" titel="Noch kein Training">Hakst du alle Sätze eines Tages ab, steht das Training hier.</Leer>;
  return <><p className="text-leise">{mehrzahl(s.alteTrainings + w.length, 'Training', 'Trainings')} insgesamt</p><ul className="zeilen mt-1">{w.slice(0, 40).map(([d, x]) => <li key={d} className="flex items-center justify-between py-3"><span><b className="block leading-tight">{PLAN[x.di]?.shortTitle}</b><span className="text-[14px] text-leise">{datum(d)}</span></span>{x.vol ? <span className="tab font-halle text-[17px]">{zahl(x.vol)} kg</span> : null}</li>)}</ul>
    {rek.length > 0 && <><h3 className="mt-6">Bestleistungen</h3><ul className="zeilen mt-1">{rek.map(({ ex, r }) => <li key={ex.id} className="flex items-center justify-between gap-4 py-3"><span className="font-semibold">{ex.name.replace(/\s*\(Maschine\)/, '')}</span><span className="tab shrink-0 font-halle text-[17px]">{zahl(r!.kg, 1)} kg × {r!.reps}</span></li>)}</ul></>}</>;
}
