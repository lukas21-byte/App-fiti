'use client';
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, Info, Minus, Plus, Timer, X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { cardioHaken, satzAnzahl, satzHaken, satzWert, startProbe } from '@/lib/aktionen';
import { cn, mmss, pfad, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { bewegungVon, cardioKey, exName, kennt, letztes, offen, rekordVorher, saetzeVon, schritt, steigern, uebungenVon } from '@/lib/training';
import type { Satz, Uebung } from '@/lib/typen';
import { oeffne, uhrPlus, uhrStart, uhrWeg, useUI, type Uhr } from '@/lib/ui';
import { useTon } from './heute';
import { Button } from './ui/button';
import { Ring, Stellfeld } from './ui/teile';

/* Restzeit in Sekunden. Gerechnet wird immer von der Endzeit aus, deshalb stimmt sie auch nach einer Pause im Hintergrund. */
export function useSekunden(u: Uhr | undefined) { const [jetzt, setJetzt] = useState(() => Date.now()); useEffect(() => { if (!u) return; const f = () => setJetzt(Date.now()), r = requestAnimationFrame(f), t = setInterval(f, 250); return () => { cancelAnimationFrame(r); clearInterval(t); }; }, [u]); return u ? Math.min(u.dauer, Math.max(0, Math.ceil((u.ende - jetzt) / 1000))) : 0; }
const text = (ex: Uebung, x: Satz) => (ex.mode === 'time' ? `${x.sek} s` : `${zahl(x.kg, 2)} × ${x.reps}`);

/* Klebt unten, damit die große Taste auf jedem Handy sofort zu sehen ist */
const Fuss = ({ children }: { children: ReactNode }) => <div className="sticky bottom-0 z-10 -mx-5 mt-auto bg-grund px-5 pt-4 pb-[calc(14px+max(var(--unten),8px))]">{children}</div>;

/* Trainingsansicht: eine Übung, ein Satz, eine große Taste */
export function Spieler() {
  const sp = useUI(u => u.spieler), zuletzt = useUI(u => u.spielerZuletzt), zeigt = sp ?? zuletzt, ton = useTon(), blatt = useUI(u => u.stapel.length > 0);
  return <D.Root open={!!sp} onOpenChange={o => !o && useUI.setState({ spieler: null })}><D.Portal><D.Content aria-describedby={undefined} onOpenAutoFocus={e => e.preventDefault()} onInteractOutside={e => e.preventDefault()} onEscapeKeyDown={e => blatt && e.preventDefault()} className="auf-zu fixed inset-0 z-35 overflow-y-auto overscroll-contain bg-grund outline-none" style={{ '--ton': ton } as CSSProperties}>{zeigt && <Inhalt {...zeigt} />}</D.Content></D.Portal></D.Root>;
}
function Inhalt({ di, ex: id }: { di: number; ex: string }) {
  const { s, heute } = useForm(), l = uebungenVon(di), nr = Math.max(0, l.findIndex(e => e.id === id)), ex = l[nr], rest = offen(s, di, ex, heute), pause = useUI(u => u.uhren.find(x => x.id === 'pause'));
  const geh = (i: number) => { if (l[i]) useUI.setState({ spieler: { di, ex: l[i].id } }); }, naechste = l.find((e, i) => i > nr && offen(s, di, e, heute)) ?? l.find(e => e.id !== ex.id && offen(s, di, e, heute));
  return <div className="mx-auto flex min-h-full max-w-[560px] flex-col">
    <div className="flex flex-1 flex-col bg-wand px-4 pt-[calc(var(--oben)+8px)]">
      <div className="flex gap-1" aria-hidden="true">{l.map((e, i) => <span key={e.id} className={cn('h-1.5 flex-1 rounded-full', !offen(s, di, e, heute) ? 'bg-gruen' : i === nr ? 'bg-text' : 'bg-text/18')} />)}</div>
      <div className="mt-1.5 flex items-center justify-between"><D.Close asChild><Button mass="rund" art="still" className="-ml-2" aria-label="Training schließen"><X /></Button></D.Close><span className="text-[15px] font-bold">{nr + 1} von {l.length}</span><Button mass="rund" art="still" className="-mr-2" onClick={() => oeffne({ art: 'uebung', id: ex.id, di })} aria-label="So geht die Übung"><Info /></Button></div>
      {/* Das Bild füllt, was übrig ist. So liegen die Tasten auf jedem Handy unten beim Daumen. */}
      <div className="relative flex min-h-14 flex-1 items-center justify-between"><button type="button" className="druck absolute inset-x-10 inset-y-0" onClick={() => oeffne({ art: 'uebung', id: ex.id, di })} aria-label={`${exName(s, ex)}: Bewegung ansehen`}><img key={bewegungVon(s, ex)} src={pfad(`img/gross/${bewegungVon(s, ex)}.webp`)} alt="" className="bild-rein absolute inset-0 size-full object-contain object-bottom" /></button>
        <Button mass="rund" art="still" className="-ml-2" disabled={nr === 0} onClick={() => geh(nr - 1)} aria-label="Eine Übung zurück"><ChevronLeft /></Button><Button mass="rund" art="still" className="-mr-2" disabled={nr === l.length - 1} onClick={() => geh(nr + 1)} aria-label="Eine Übung weiter"><ChevronRight /></Button></div>
    </div>
    <div className="flex min-h-[calc(412px+max(var(--unten),8px))] shrink-0 flex-col px-5 pt-4"><D.Title className="text-[26px]">{exName(s, ex)}</D.Title>
      {ex.mode === 'cardio' ? <Cardio key={ex.id} ex={ex} di={di} fertig={!rest} /> : <Saetze key={ex.id} ex={ex} di={di} pause={pause} weiter={naechste ? () => geh(l.indexOf(naechste)) : undefined} naechste={naechste && exName(s, naechste)} />}</div>
  </div>;
}
function Saetze({ ex, di, pause, weiter, naechste }: { ex: Uebung; di: number; pause?: Uhr; weiter?: () => void; naechste?: string }) {
  const { s, heute } = useForm(), l = saetzeVon(s, di, ex, heute), erster = l.findIndex(x => !x.ok), [wahl, setWahl] = useState<number | null>(null), i = wahl ?? (erster < 0 ? l.length - 1 : erster), x = l[i], alles = erster < 0, zeit = ex.mode === 'time', neu = !kennt(s, ex, heute);
  const letzt = letztes(s, ex, heute), vor = letzt?.s[Math.min(i, letzt.s.length - 1)], halten = useUI(u => u.uhren.find(q => q.id === 'halten')), max = Math.max(ex.defaultKg ?? 0, rekordVorher(s, ex, heute)?.kg ?? 0), pausiert = pause && wahl === null;
  const anzahl = <span className="-mr-2 flex shrink-0 items-center text-[14px] font-semibold text-leise"><button type="button" className="druck grid h-11 w-9 place-items-center disabled:opacity-30" disabled={l.length < 2} onClick={() => satzAnzahl(di, ex.id, false)} aria-label="Ein Satz weniger"><Minus className="size-4" strokeWidth={3} /></button><span aria-hidden="true">Satz</span><button type="button" className="druck grid h-11 w-9 place-items-center" onClick={() => satzAnzahl(di, ex.id, true)} aria-label="Ein Satz mehr"><Plus className="size-4" strokeWidth={3} /></button></span>;
  const haken = () => { satzHaken(di, ex.id, i); setWahl(null); };
  return <>
    <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sätze">{l.map((q, j) => <button key={j} type="button" aria-pressed={j === i} aria-label={`Satz ${j + 1}: ${text(ex, q)}${q.ok ? ', geschafft' : ''}`} onClick={() => { setWahl(j === erster ? null : j); }} className={cn('druck tab flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full text-[15px] font-bold', q.ok && 'px-3.5', q.ok ? 'bg-gruen-hell text-gruen' : 'bg-flaeche text-leise', j === i && !pausiert && (q.ok ? 'ring-2 ring-gruen' : 'bg-text text-grund'))}>{q.ok ? <>{l.length < 4 && <Check className="size-4" strokeWidth={4} />}{text(ex, q)}</> : j + 1}</button>)}</div>
    {pausiert ? <Pause u={pause} danach={alles ? naechste : `Satz ${i + 1}, ${zeit ? `${x.sek} Sekunden` : `${zahl(x.kg, 2)} kg × ${x.reps}`}`} weiter={() => { uhrWeg('pause'); if (alles) weiter?.(); }} />
      : alles && wahl === null ? <><div className="mt-2 flex min-h-11 items-center justify-between gap-3"><p className="text-leise">Übung geschafft.</p>{anzahl}</div>{naechste && <p className="my-auto text-center"><span className="block text-[15px] text-leise">Weiter geht es mit</span><span className="mt-1 block font-halle text-[24px] leading-tight">{naechste}</span></p>}<Fuss>{weiter ? <Button art="haupt" mass="gross" onClick={weiter}>Nächste Übung</Button> : <D.Close asChild><Button art="haupt" mass="gross">Fertig</Button></D.Close>}</Fuss></>
      : <><div className="mt-2 flex min-h-11 items-center justify-between gap-3"><p className="text-[15px] leading-snug text-leise">{x.ok ? 'Schon geschafft. Du kannst die Werte noch ändern.' : neu ? `Erstes Mal. Mach ${ex.repMin} saubere Wiederholungen. Am Ende sollten noch zwei gehen.` : vor ? <>Letztes Mal <b className="tab text-text">{zeit ? `${vor.sek} Sekunden` : `${zahl(vor.kg, 2)} kg × ${vor.reps}`}</b>{steigern(s, ex, heute) ? '. Alles geschafft, heute 2,5 kg mehr.' : ''}</> : ex.tip}</p>{!neu && anzahl}</div>
        <div className="mt-2 flex flex-1 items-stretch gap-3">{zeit ? <Stellfeld name="Sekunden" einheit="Sekunden" w={x.sek ?? 30} schritt={5} min={5} setze={n => satzWert(di, ex.id, i, 'sek', Math.round(n))} /> : <><Stellfeld name="Gewicht" einheit={(ex.defaultKg ?? 20) < 20 ? 'kg je Hantel' : 'kg'} w={x.kg ?? 0} schritt={schritt(ex, 'kg')} setze={n => satzWert(di, ex.id, i, 'kg', n)} pruefe={n => (n > 400 ? 'Komma vergessen?' : n > 20 && n > max * 2 ? `Sicher? Bisher ${zahl(max, 1)}` : null)} /><Stellfeld name="Wiederholungen" einheit="Wiederholungen" w={x.reps ?? 10} schritt={1} min={1} setze={n => satzWert(di, ex.id, i, 'reps', Math.min(300, Math.round(n)))} pruefe={n => (n > 60 ? 'Wirklich so viele?' : null)} /></>}</div>
        <Fuss>{x.ok ? <div className="flex gap-3"><Button className="min-h-16 flex-1" onClick={haken}>Haken weg</Button><Button art="haupt" className="min-h-16 flex-1" onClick={() => setWahl(null)}>Passt so</Button></div>
          : neu ? <div className="grid grid-cols-[1fr_1.3fr_1fr] gap-2.5"><Button className="min-h-16 px-1 whitespace-nowrap max-[350px]:text-[14px]" onClick={() => startProbe(di, ex.id, 'leicht', x.kg ?? 0)}>Zu leicht</Button><Button art="haupt" className="min-h-16 px-1 font-halle text-[19px] font-normal" onClick={haken}><Check className="size-6" strokeWidth={3.5} />Passt</Button><Button className="min-h-16 px-1 whitespace-nowrap max-[350px]:text-[14px]" onClick={() => startProbe(di, ex.id, 'schwer', x.kg ?? 0)}>Zu schwer</Button></div>
          : zeit ? <div className="grid grid-cols-[1.5fr_1fr] gap-2.5">{halten ? <Laeuft u={halten} name="Halten" /> : <Button art="haupt" mass="gross" className="px-2" onClick={() => uhrStart({ id: 'halten', name: exName(s, ex), dann: { art: 'satz', di, ex: ex.id, i } }, x.sek ?? 30)}><Timer strokeWidth={2.6} />Uhr starten</Button>}<Button className="min-h-16 px-2" onClick={() => { uhrWeg('halten'); haken(); }} aria-label="Satz geschafft"><Check strokeWidth={3} />Geschafft</Button></div>
          : <Button art="haupt" mass="gross" onClick={haken}><Check className="size-6" strokeWidth={3.5} />Satz {i + 1} geschafft</Button>}</Fuss></>}
  </>;
}
function Pause({ u, danach, weiter }: { u: Uhr; danach?: string; weiter: () => void }) {
  const r = useSekunden(u);
  return <div className="flex flex-1 flex-col pt-4"><div className="flex flex-1 items-center justify-center gap-[min(16px,3vw)]"><Button className="size-15 rounded-full px-0" onClick={() => uhrPlus('pause', -15)} aria-label="15 Sekunden weniger">−15</Button><Ring an={r / u.dauer} mass={164} dicke={11}><span className="text-center"><span className="zahl tab block text-[44px]" role="timer">{mmss(r)}</span><span className="text-[15px] font-semibold text-leise">Pause</span></span></Ring><Button className="size-15 rounded-full px-0" onClick={() => uhrPlus('pause', 15)} aria-label="15 Sekunden mehr">+15</Button></div>
    {danach && <p className="tab mt-3 text-center text-[15px] text-leise">Danach: <b className="text-text">{danach}</b></p>}<Fuss><Button art="haupt" mass="gross" onClick={weiter}>Pause beenden</Button></Fuss></div>;
}
function Laeuft({ u, name }: { u: Uhr; name: string }) { const r = useSekunden(u); return <div className="flex min-h-16 items-center justify-between rounded-[20px] bg-text px-5 text-grund"><span className="font-bold">{name}</span><span className="zahl tab text-[30px]" role="timer">{mmss(r)}</span></div>; }
function Cardio({ ex, di, fertig }: { ex: Uebung; di: number; fertig: boolean }) {
  const { s, heute } = useForm(), u = useUI(z => z.uhren.find(q => q.id === 'cardio')), r = useSekunden(u), min = ex.targetMin ?? 30;
  return <div className="flex flex-1 flex-col"><p className="mt-2 text-[15px] text-leise">{ex.tip}</p><div className="grid flex-1 place-items-center py-6"><Ring an={fertig ? 1 : u ? 1 - r / u.dauer : 0} mass={204} dicke={13} farbe={fertig ? 'var(--gruen)' : undefined}><span className="text-center"><span className="zahl tab block text-[46px]" role="timer">{fertig ? min : u ? mmss(r) : min}</span><span className="text-[15px] font-semibold text-leise">{fertig ? 'Minuten geschafft' : u ? 'noch' : 'Minuten'}</span></span></Ring></div>
    <Fuss><div className="grid gap-2.5">{fertig ? <Button onClick={() => cardioHaken(di, ex.id, false)}>Haken weg</Button> : u ? <><Button art="haupt" mass="gross" onClick={() => cardioHaken(di, ex.id, true)}><Check strokeWidth={3.5} />Fertig</Button><Button onClick={() => uhrWeg('cardio')}>Uhr abbrechen</Button></> : <><Button art="haupt" mass="gross" onClick={() => uhrStart({ id: 'cardio', name: exName(s, ex), dann: { art: 'cardio', di, ex: ex.id } }, min * 60)}><Timer strokeWidth={2.6} />{min} Minuten starten</Button><Button onClick={() => cardioHaken(di, ex.id, true)}><Check strokeWidth={3} />Schon gemacht</Button></>}</div>
    {ex.alt && !fertig && !u && <p className="mt-3 flex items-center justify-center gap-2 text-[14px] text-leise"><ArrowLeftRight className="size-4" />Besetzt? {s.tausch[ex.id] ? ex.name : ex.alt} geht genauso.</p>}</Fuss><span className="sr-only">{s.cardio[cardioKey(di, ex, heute)] ? 'Geschafft' : ''}</span></div>;
}
