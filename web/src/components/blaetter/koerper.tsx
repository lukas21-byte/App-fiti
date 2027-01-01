'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { useForm as useFormular, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { gewicht, zucker } from '@/lib/aktionen';
import { datum, montag, tag, wochentag } from '@/lib/datum';
import { mindestGewicht, suessHeute, zieleRechnen, zuckerRekord, zuckerSerie, ZUCKER_ZIELE } from '@/lib/essen';
import { FIGUREN, LEVEL } from '@/lib/figur';
import { cn, mehrzahl, num, zahl } from '@/lib/format';
import { aendern, useForm } from '@/lib/speicher';
import { ton } from '@/lib/ton';
import { PLAN, titelVon, trainings } from '@/lib/training';
import type { Profil } from '@/lib/typen';
import { oeffne, schliessen, tausche, zurueck } from '@/lib/ui';
import { tagesziele } from '../heute';
import { Button } from '../ui/button';
import { Segmente } from '../ui/wahl';
import { Ding } from '../ui/ding';
import { Haken, Werte } from '../ui/teile';

/* Ein Würfel pro Tag: grün = ohne Zucker, rot = mit Zucker */
export function ZuckerTag({ d, klein }: { d: string; klein?: boolean }) {
  const { s, heute } = useForm(), w = s.zucker[d]; if (d > heute) return <span />;
  return <button type="button" onClick={() => zucker(d)} aria-label={`${datum(d)}: ${w === 'frei' ? 'ohne Zucker' : w === 'doch' ? 'Zucker gegessen' : 'nicht eingetragen'}. Antippen zum Ändern`} className="druck grid min-h-11 place-items-center"><span className={cn('tab grid w-full max-w-11 place-items-center rounded-[13px] text-[15px] font-bold', klein ? 'h-10' : 'aspect-square', w === 'frei' ? 'bg-gruen text-grund' : w === 'doch' ? 'bg-rot text-grund' : 'bg-flaeche text-leise', d === heute && 'outline-[2.5px] outline-offset-2 outline-text')}>{w === 'frei' ? <Check className="size-5" strokeWidth={4} /> : +d.slice(8)}</span></button>;
}
export function ZuckerBlatt() {
  const { s, heute } = useForm(), mo = montag(heute), serie = zuckerSerie(s, heute), ziel = ZUCKER_ZIELE.find(x => x > serie), sues = suessHeute(s, heute), frei = Object.values(s.zucker).filter(x => x === 'frei').length, h = s.zucker[heute];
  return <><dl className="grid grid-cols-3 text-center">{[[serie, serie === 1 ? 'Tag am Stück' : 'Tage am Stück'], [zuckerRekord(s), 'Rekord'], [frei, 'Tage gesamt']].map(([w, k]) => <div key={k}><dd className="zahl tab text-[34px]">{w}</dd><dt className="mt-1 text-[14px] text-leise">{k}</dt></div>)}</dl>
    <div className="mt-5 grid grid-cols-2 gap-2.5"><Button art={h === 'frei' ? 'gut' : 'zweit'} aria-pressed={h === 'frei'} onClick={() => { zucker(heute, 'frei'); const n = zuckerSerie(useForm.getState().s, heute); if (n > serie && ZUCKER_ZIELE.includes(n)) { ton('fertig'); toast(`${n} Tage ohne Zucker!`); } }}>{h === 'frei' && <Check className="size-5" strokeWidth={4} />}Heute ohne</Button><Button aria-pressed={h === 'doch'} className={cn(h === 'doch' && 'bg-text text-grund [--kante:transparent]')} onClick={() => zucker(heute, 'doch')}>Es gab Zucker</Button></div>
    {sues.length > 0 && h !== 'doch' && <p className="mt-3 text-[15px] font-semibold text-rot">Im Tagebuch steht {sues.slice(0, 2).join(' und ')}. Da ist meistens Zucker drin.</p>}{serie > 0 && ziel && <p className="mt-3 text-[15px] text-leise">Noch {mehrzahl(ziel - serie, 'Tag', 'Tage')} bis {ziel}.</p>}
    <h3 className="mt-6">Letzte fünf Wochen</h3><p className="mt-1 text-[14px] text-leise">Antippen wechselt zwischen ohne, mit und leer.</p><div className="mt-3 grid grid-cols-7 gap-1.5">{PLAN.map(p => <span key={p.short} className="text-center text-[13px] font-bold text-leise">{p.short}</span>)}{Array.from({ length: 35 }, (_, i) => <ZuckerTag key={i} d={tag(i - 28, mo)} />)}</div>
    <h3 className="mt-6">Was zählt als Zucker?</h3><p className="mt-1.5">Zugesetzter Zucker: Süßes, Softdrinks, gesüßter Joghurt, viele Soßen. Auch Honig, Sirup und Saft zählen mit. Ganzes Obst und Milch natur sind in Ordnung.</p><p className="mt-2 text-[15px] text-leise">Auf Zutatenlisten heißt er auch Glukosesirup, Dextrose, Maltodextrin, Fruktose oder Invertzucker.</p></>;
}
export function SchritteBlatt() { const { s, heute } = useForm(), [n, setN] = useState(s.schritte[heute] ? String(s.schritte[heute]) : ''); return <form onSubmit={e => { e.preventDefault(); const w = Math.round(num(n.replace(/\./g, ''))); if (w > 150000) { toast('So viele schafft keiner'); return; } aendern((x, h) => { x.schritte[h] = w; }); schliessen(); }}><input autoFocus inputMode="numeric" value={n} onChange={e => setN(e.target.value)} placeholder="8500" aria-label="Schritte heute" className="feld zahl tab h-16 text-[28px]" /><p className="mt-3 text-[15px] text-leise">Die Zahl steht in der App Health unter Schritte. Automatisch geht es über Kurzbefehle, siehe Einstellungen.</p><Button type="submit" art="haupt" mass="gross" className="mt-5">Schritte speichern</Button></form>; }
export function WiegenBlatt() { const { s, heute } = useForm(), l = s.gewichte[s.gewichte.length - 1], [n, setN] = useState(l ? zahl(l.kg, 1) : ''); return <form onSubmit={e => { e.preventDefault(); const w = num(n); if (w < 35 || w > 300) { toast('Das Gewicht sieht nicht richtig aus'); return; } gewicht(Math.round(w * 10) / 10, heute); schliessen(); toast('Gewicht gespeichert'); }}><label className="relative block"><input autoFocus inputMode="decimal" value={n} onFocus={e => e.target.select()} onChange={e => setN(e.target.value)} placeholder="80,5" aria-label="Gewicht in Kilo" className="feld zahl tab h-16 pr-14 text-[28px]" /><span className="absolute top-1/2 right-4 -translate-y-1/2 font-semibold text-leise">kg</span></label><p className="mt-3 text-[15px] text-leise">Am besten morgens vor dem Frühstück. Einmal pro Woche reicht.</p><Button type="submit" art="haupt" mass="gross" className="mt-5">Gewicht speichern</Button></form>; }

/* ---------- Persönliche Ziele ---------- */
const bereich = (a: number, b: number, t: string) => z.string().refine(x => num(x) >= a && num(x) <= b, t);
const ZielForm = z.object({ cm: bereich(120, 230, 'In Zentimetern, zum Beispiel 180'), kg: bereich(35, 300, 'Das sieht nicht richtig aus'), alter: bereich(14, 99, 'Zwischen 14 und 99'), zielKg: z.string().refine(x => !x.trim() || (num(x) >= 35 && num(x) <= 300), 'Das sieht nicht richtig aus'), sex: z.enum(['m', 'w', 'x']), alltag: z.enum(['1.4', '1.55', '1.7']), ziel: z.enum(['ab', 'halten', 'auf']) })
  .superRefine((w, c) => { const m = mindestGewicht(num(w.cm)); if (w.zielKg.trim() && num(w.zielKg) < m) c.addIssue({ code: 'custom', path: ['zielKg'], message: `Das wäre Untergewicht. Mindestens ${m} kg.` }); });
export function ZieleBlatt() {
  const s = useForm(f => f.s), p = s.profil, l = s.gewichte[s.gewichte.length - 1], [vorschlag, setVorschlag] = useState<{ p: Profil; zielKg: number; z: ReturnType<typeof zieleRechnen> } | null>(null);
  const { register, handleSubmit, setValue, control, formState: { errors: e } } = useFormular<z.infer<typeof ZielForm>>({ resolver: zodResolver(ZielForm), defaultValues: { cm: p ? zahl(p.cm) : '', kg: l ? zahl(l.kg, 1) : p ? zahl(p.kg, 1) : '', alter: p ? String(p.alter) : '', zielKg: p ? zahl(s.ziel.kg, 1) : '', sex: p?.sex ?? 'x', alltag: (p ? String(p.alltag) : '1.4') as '1.4', ziel: p?.ziel ?? 'ab' } }), w = useWatch({ control });
  if (vorschlag) { const { z: v } = vorschlag; return <><Werte n={v} /><p className="mt-4">Du verbrauchst geschätzt <b>{zahl(v.umsatz)} kcal</b> am Tag. {v.sperre ? 'Abnehmen schlage ich dir hier nicht vor, deshalb steht das Ziel auf Gewicht halten. Sprich dafür mit deinem Arzt.' : { ab: 'Dein Ziel liegt etwa 15 % darunter. Das ist ein ruhiges Tempo, bei dem du noch gut trainieren kannst.', halten: 'Damit hältst du dein Gewicht.', auf: 'Für den Muskelaufbau liegt dein Ziel etwas darüber.' }[vorschlag.p.ziel]}</p><p className="mt-3 text-[14px] text-leise">Gerechnet mit der Formel von Mifflin und St Jeor. Das ist eine Schätzung und keine ärztliche Beratung. Nach zwei Wochen mit Essen und Gewicht zeigt dir die App unter {FIGUREN[s.figur].name} deinen echten Verbrauch.</p>
    <div className="mt-6 grid gap-2.5"><Button art="haupt" mass="gross" onClick={() => { aendern(x => { x.profil = vorschlag.p; Object.assign(x.ziel, { kcal: v.kcal, p: v.p, c: v.c, f: v.f }); if (vorschlag.zielKg) x.ziel.kg = vorschlag.zielKg; }); gewicht(vorschlag.p.kg, useForm.getState().heute); schliessen(); toast('Ziele gespeichert'); }}>Ziele übernehmen</Button><Button onClick={() => setVorschlag(null)}>Angaben ändern</Button></div></>; }
  const feld = (k: 'cm' | 'kg' | 'alter' | 'zielKg', n: string, h: string) => <label className="text-[14px] font-semibold text-leise">{n}<input {...register(k)} inputMode="decimal" placeholder={h} aria-invalid={!!e[k]} className="feld mt-1 text-text" />{e[k] && <span role="alert" className="mt-1 block text-rot">{e[k].message}</span>}</label>;
  return <form noValidate onSubmit={handleSubmit(x => { const q: Profil = { cm: num(x.cm), kg: num(x.kg), alter: Math.round(num(x.alter)), sex: x.sex, alltag: +x.alltag, ziel: x.ziel }; setVorschlag({ p: q, zielKg: num(x.zielKg), z: zieleRechnen(q) }); })} className="grid gap-5"><div className="grid grid-cols-2 gap-3">{feld('cm', 'Größe (cm)', '180')}{feld('kg', 'Gewicht (kg)', '80')}{feld('alter', 'Alter', '30')}{feld('zielKg', 'Zielgewicht (kg)', '75')}</div>
    <div><h3>Was willst du?</h3><Segmente name="Ziel" className="mt-2" wert={w.ziel!} setze={k => setValue('ziel', k)} teile={[['ab', 'Abnehmen'], ['halten', 'Halten'], ['auf', 'Aufbauen']]} /></div><div><h3>Dein Alltag ohne Sport</h3><Segmente name="Alltag" className="mt-2" wert={w.alltag!} setze={k => setValue('alltag', k)} teile={[['1.4', 'Sitzen'], ['1.55', 'Gemischt'], ['1.7', 'Auf den Beinen']]} /></div>
    <div><h3>Für die Formel</h3><Segmente name="Geschlecht für die Formel" className="mt-2" wert={w.sex!} setze={k => setValue('sex', k)} teile={[['m', 'Mann'], ['w', 'Frau'], ['x', 'Egal']]} /></div><Button type="submit" art="haupt" mass="gross">Ausrechnen</Button></form>;
}
export function AbschlussBlatt() {
  const { s, heute } = useForm(), l = tagesziele(s, heute), ok = l.filter(x => x.an >= 1).length, mo = PLAN[wochentag(tag(1, heute))], serie = zuckerSerie(s, heute);
  return <><p className="text-[18px] font-semibold">{ok === l.length ? 'Perfekter Tag. Alles dabei.' : ok >= l.length / 2 ? `${ok} von ${l.length}. Guter Tag.` : 'Morgen ist ein neuer Tag.'}</p><ul className="zeilen mt-2">{l.map(x => <li key={x.k}><button type="button" onClick={() => { if (x.k === 'essen') oeffne({ art: 'suche', slot: 'Abend' }); else x.tun(); }} className="flex min-h-15 w-full items-center gap-3 text-left"><Haken an={x.an >= 1} /><span className="flex-1 font-semibold">{x.n}</span><span className="tab text-[15px] text-leise">{x.text}</span></button></li>)}</ul>
    {serie > 1 && <p className="mt-3">{serie} Tage ohne Zucker am Stück.</p>}<p className="mt-3">Morgen: <b>{titelVon(mo)}</b>{mo.type === 'strength' ? `, ${mo.duration.replace('Min', 'Minuten')}` : ''}</p><Button art="haupt" mass="gross" className="mt-6" onClick={() => { aendern((x, h) => { x.abschluss[h] = true; }); schliessen(); }}>Gute Nacht</Button></>;
}
export function LevelBlatt({ i }: { i: number }) {
  const s = useForm(f => f.s), n = trainings(s), l = LEVEL[i], da = n >= l.ab, w = FIGUREN[s.figur].w;
  return <div className="text-center"><Ding n={l.ding} className={cn('mx-auto size-44', !da && 'opacity-15 brightness-0 dunkel:opacity-25 dunkel:invert')} /><p className="mt-3 text-[17px] font-semibold">{da ? l.dingName : 'Noch verschlossen'}</p><p className="mx-auto mt-1.5 max-w-xs text-leise">{da ? (w && l.textW) || l.text : `Noch ${mehrzahl(l.ab - n, 'Training', 'Trainings')}, dann steht es in deiner Halle.`}</p><Button className="mt-6 w-full" onClick={zurueck}>Alles klar</Button></div>;
}
export const zuZiele = () => tausche({ art: 'ziele' });
