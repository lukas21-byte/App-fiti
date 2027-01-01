'use client';
import { BookmarkPlus, ChevronLeft, ChevronRight, Minus, Plus, Repeat2, ScanBarcode, UtensilsCrossed } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { mehrereEintragen, wasser } from '@/lib/aktionen';
import { datum, relativ, tag } from '@/lib/datum';
import { letzteMahlzeit, slotEintraege, slotJetzt, summe } from '@/lib/essen';
import { mehrzahl, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { SLOTS, type Slot } from '@/lib/typen';
import { oeffne, useUI } from '@/lib/ui';
import { Button } from './ui/button';
import { Balken } from './ui/teile';

/* Zahl läuft kurz vom alten zum neuen Wert */
function Laufzahl({ w }: { w: number }) { const [z, setZ] = useState(w), alt = useRef(w); useEffect(() => { const von = alt.current; alt.current = w; if (von === w) return; const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(); let r = 0; const f = (t: number) => { const u = ruhig ? 1 : Math.min(1, Math.max(0, (t - t0) / 480)); setZ(Math.round(von + (w - von) * (1 - (1 - u) ** 3))); if (u < 1) r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, [w]); return <>{zahl(z)}</>; }
/* Der Tellerrand ist der Fortschrittsring. Über dem Ziel wird nichts rot, es zählt nur weiter. */
function Teller({ gegessen, ziel }: { gegessen: number; ziel: number }) {
  const rest = ziel - gegessen, R = 108, u = 2 * Math.PI * R;
  return <div className="relative mx-auto grid size-[248px] place-items-center"><svg viewBox="0 0 248 248" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="124" cy="124" r={R} fill="none" stroke="var(--flaeche)" strokeWidth="18" /><circle cx="124" cy="124" r={R} fill="none" stroke="var(--akzent)" strokeWidth="18" strokeLinecap="round" strokeDasharray={u} strokeDashoffset={u * (1 - Math.min(1, gegessen / ziel))} className="transition-[stroke-dashoffset] duration-500 ease-out" opacity={gegessen ? 1 : 0} /></svg>
    <div className="grid size-[182px] place-items-center rounded-full bg-[var(--teller)] shadow-[inset_0_0_0_2px_var(--teller-rand),inset_0_0_0_17px_var(--teller),inset_0_0_0_19px_var(--teller-rand)]"><p className="text-center"><span className="zahl tab block text-[44px]"><Laufzahl w={Math.abs(rest)} /></span><span className="mt-0.5 block text-[14px] font-semibold text-leise">kcal {rest >= 0 ? 'übrig' : 'über Ziel'}</span></p></div></div>;
}
export function Essen() {
  const { s, heute } = useForm(), d = useUI(u => u.essenTag) || heute, w = summe(s, d), setze = (o: number) => { const t = tag(o, d); if (t <= tag(1, heute)) useUI.setState({ essenTag: t === heute ? '' : t }); }, ml = s.wasser[d] ?? 0;
  const slotJ = d === heute ? slotJetzt() : 'Frühstück';
  return <div className="px-5 pt-[calc(var(--oben)+10px)] pb-[calc(var(--leiste)+28px)]">
    <header className="flex min-h-11 items-center justify-between"><h1>Essen</h1><div className="-mr-2 flex items-center"><Button mass="rund" art="still" onClick={() => setze(-1)} aria-label="Tag zurück"><ChevronLeft /></Button><span className="min-w-20 text-center font-bold" aria-live="polite">{relativ(d, heute)}</span><Button mass="rund" art="still" disabled={d >= tag(1, heute)} onClick={() => setze(1)} aria-label="Tag vor"><ChevronRight /></Button></div></header>
    <div className="mt-3"><Teller gegessen={w.kcal} ziel={s.ziel.kcal} /></div>
    <div className="mt-4 grid grid-cols-3 gap-4">{([['Protein', w.p, s.ziel.p], ['Carbs', w.c, s.ziel.c], ['Fett', w.f, s.ziel.f]] as const).map(([n, x, z]) => <div key={n}><p className="text-[14px] font-semibold text-leise">{n}</p><p className="tab mt-0.5 font-bold">{zahl(x)}<span className="text-[14px] font-medium text-leise"> / {zahl(z)} g</span></p><Balken w={x} z={z} className="mt-1.5 h-2" farbe="bg-blau" name={`${n}, ${zahl(x)} von ${zahl(z)} Gramm`} /></div>)}</div>
    <div className="mt-6 flex gap-2.5"><Button art="haupt" className="min-h-15 min-w-0 flex-1 px-3 font-halle text-[18px] font-normal" onClick={() => oeffne({ art: 'suche', slot: slotJ })}><Plus strokeWidth={3.2} />Eintragen</Button><Button className="min-h-15 w-[17vw] max-w-16 px-0" onClick={() => oeffne({ art: 'scan', slot: slotJ })} aria-label="Barcode scannen"><ScanBarcode className="size-7" /></Button><Button className="min-h-15 w-[17vw] max-w-16 px-0" onClick={() => oeffne({ art: 'mensa' })} aria-label="Mensa"><UtensilsCrossed className="size-6" /></Button></div>
    <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-6">{SLOTS.map(sl => <Mahlzeit key={sl} sl={sl} d={d} />)}</div>
    <section className="mt-8 flex items-center gap-3 border-t border-linie pt-5"><div className="flex-1"><h2 className="text-[18px]">Wasser</h2><p className="tab mt-0.5 text-[15px] text-leise">{zahl(ml / 1000, 2)} von {zahl(s.ziel.wasser / 1000, 2)} Litern</p></div><Button className="size-13 px-0" disabled={!ml} onClick={() => wasser(d, -250)} aria-label="Ein Glas weniger"><Minus strokeWidth={3} /></Button><Button className="size-13 px-0" onClick={() => wasser(d, 250)} aria-label="Ein Glas mehr"><Plus strokeWidth={3} /></Button></section>
  </div>;
}
function Mahlzeit({ sl, d }: { sl: Slot; d: string }) {
  const s = useForm(f => f.s), l = slotEintraege(s, d, sl), vor = l.length ? null : letzteMahlzeit(s, d, sl);
  return <section><div className="flex min-h-11 items-center justify-between"><h2 className="text-[18px]">{sl}</h2><div className="flex items-center gap-1">{l.length > 0 && <><span className="tab mr-1 text-[15px] font-semibold text-leise">{zahl(l.reduce((a, x) => a + x.kcal, 0))} kcal</span>{l.length > 1 && <Button mass="rund" art="still" className="text-leise" onClick={() => oeffne({ art: 'mahlMerken', slot: sl })} aria-label={`${sl} als Mahlzeit merken`}><BookmarkPlus /></Button>}</>}<Button mass="rund" art="still" className="bg-flaeche" onClick={() => oeffne({ art: 'suche', slot: sl })} aria-label={`${sl} eintragen`}><Plus strokeWidth={3} /></Button></div></div>
    {l.length > 0 ? <ul className="zeilen">{l.map(x => <li key={x.id}><button type="button" onClick={() => { const a = x.ref ? s.artikel[x.ref] : undefined; oeffne(a && x.g ? { art: 'portion', artikel: a, slot: sl, eintrag: { id: x.id, g: x.g } } : { art: 'eintrag', id: x.id }); }} className="flex min-h-14 w-full items-center gap-3 py-2 text-left active:opacity-60"><span className="min-w-0 flex-1"><span className="block leading-tight font-semibold">{x.name}</span><span className="tab text-[14px] text-leise">{x.g ? `${zahl(x.g)} g, ` : ''}{zahl(x.p)} g Protein</span></span><span className="tab font-halle text-[17px]">{zahl(x.kcal)}</span></button></li>)}</ul>
      : vor && <button type="button" className="druck mt-1 flex min-h-11 max-w-full items-center gap-2 rounded-full bg-flaeche px-4 text-[14.5px] font-semibold" onClick={() => mehrereEintragen(d, sl, vor.l, sl)}><Repeat2 className="size-4.5 shrink-0 text-leise" /><span className="truncate">Wie {vor.t === tag(-1, d) ? 'am Tag davor' : `am ${datum(vor.t, 'EEEE')}`}: {vor.l.map(x => x.name).join(', ')}</span><span className="sr-only">{mehrzahl(Math.round(vor.kcal), 'Kalorie', 'Kalorien')}</span></button>}</section>;
}
