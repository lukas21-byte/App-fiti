'use client';
import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn, num, pfad, zahl } from '@/lib/format';
import type { Naehrwerte } from '@/lib/typen';

export const Bild3D = ({ n, className }: { n: string; className?: string }) => <img src={pfad(`img/${n}.webp`)} alt="" decoding="async" className={cn('object-contain', className)} />;
export const Balken = ({ w, z, className, farbe = 'bg-akzent', name }: { w: number; z: number; className?: string; farbe?: string; name?: string }) => <div role="progressbar" aria-label={name} aria-valuenow={Math.round(w)} aria-valuemax={Math.round(z)} className={cn('h-2.5 overflow-hidden rounded-full bg-flaeche', className)}><div className={cn('h-full w-full origin-left rounded-full transition-transform duration-500 ease-out', farbe)} style={{ transform: `scaleX(${z ? Math.min(1, w / z) : 0})` }} /></div>;
export function Ring({ an, mass, dicke, children, className, farbe = 'var(--akzent)', grund = 'var(--linie)' }: { an: number; mass: number; dicke: number; children?: ReactNode; className?: string; farbe?: string; grund?: string }) {
  const r = (mass - dicke) / 2, u = 2 * Math.PI * r;
  return <span className={cn('relative grid shrink-0 place-items-center', className)} style={{ width: mass, height: mass }}><svg width={mass} height={mass} className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx={mass / 2} cy={mass / 2} r={r} fill="none" stroke={grund} strokeWidth={dicke} />{an > 0 && <circle cx={mass / 2} cy={mass / 2} r={r} fill="none" stroke={farbe} strokeWidth={dicke} strokeLinecap="round" strokeDasharray={u} strokeDashoffset={u * (1 - Math.min(1, an))} className="transition-[stroke-dashoffset] duration-500 ease-out" />}</svg>{children}</span>;
}
export const Haken = ({ an, className }: { an: boolean; className?: string }) => <span className={cn('grid size-8 shrink-0 place-items-center rounded-[11px] border-[2.5px] transition-colors', an ? 'plopp border-gruen bg-gruen text-grund' : 'border-linie text-transparent', className)}><Check className="size-5" strokeWidth={4} /></span>;
export const Werte = ({ n, className }: { n: Naehrwerte; className?: string }) => <dl className={cn('grid grid-cols-4 gap-2', className)}>{([['kcal', n.kcal, ''], ['Protein', n.p, ' g'], ['Carbs', n.c, ' g'], ['Fett', n.f, ' g']] as const).map(([k, w, e]) => <div key={k} className="rounded-2xl bg-flaeche px-1 py-2.5 text-center"><dd className="zahl tab text-[19px]">{zahl(w)}{e}</dd><dt className="mt-0.5 text-[13px] text-leise">{k}</dt></div>)}</dl>;
export const Leer = ({ bild, titel, children, aktion }: { bild?: string; titel: string; children?: ReactNode; aktion?: ReactNode }) => <div className="grid justify-items-center px-4 py-8 text-center">{bild && <Bild3D n={bild} className="mb-3 size-24" />}<h3>{titel}</h3>{children && <p className="mt-1.5 max-w-[19rem] text-[15px] text-leise">{children}</p>}{aktion && <div className="mt-4">{aktion}</div>}</div>;

/* Gedrückt halten: erst nach einer halben Sekunde, dann ruhig weiter. Ein Tipp ist immer genau ein Schritt. */
export function useHalten(tun: () => void) {
  const f = useRef(tun), uhr = useRef<ReturnType<typeof setTimeout>>(undefined), lief = useRef(false); useEffect(() => { f.current = tun; });
  const aus = () => { clearTimeout(uhr.current); clearInterval(uhr.current); }; useEffect(() => aus, []);
  return { onPointerDown: () => { lief.current = false; aus(); uhr.current = setTimeout(() => { lief.current = true; f.current(); uhr.current = setInterval(() => f.current(), 220); }, 480); }, onPointerUp: aus, onPointerCancel: aus, onPointerLeave: aus, onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(), onClick: () => { if (!lief.current) f.current(); lief.current = false; } };
}
/* Kleiner Zähler für Portionen */
export function Zaehler({ w, min = 1, max, setze, name }: { w: number; min?: number; max: number; setze: (n: number) => void; name: string }) {
  return <div className="flex items-center rounded-2xl bg-flaeche" role="group" aria-label={name}><button type="button" className="druck grid size-12 place-items-center disabled:opacity-30" disabled={w <= min} onClick={() => setze(w - 1)} aria-label="Weniger"><Minus className="size-5" strokeWidth={3} /></button><output className="zahl tab min-w-7 text-center text-[20px]">{w}</output><button type="button" className="druck grid size-12 place-items-center disabled:opacity-30" disabled={w >= max} onClick={() => setze(w + 1)} aria-label="Mehr"><Plus className="size-5" strokeWidth={3} /></button></div>;
}
/* Gewicht und Wiederholungen: große Zahl, darunter Minus und Plus. Tippen auf die Zahl öffnet die Zifferntastatur. */
export function Stellfeld({ w, schritt, min = 0, setze, pruefe, name, einheit }: { w: number; schritt: number; min?: number; setze: (n: number) => void; pruefe?: (n: number) => string | null; name: string; einheit: string }) {
  const [text, setText] = useState<string | null>(null), [warnung, setWarnung] = useState<{ n: number; t: string } | null>(null), feld = useRef<HTMLInputElement>(null);
  const stelle = (r: 1 | -1) => { const n = Math.round(Math.max(min, (r > 0 ? Math.floor(w / schritt + .001) + 1 : Math.ceil(w / schritt - .001) - 1) * schritt) * 100) / 100; if (n !== w) setze(n); };
  const minus = useHalten(() => stelle(-1)), plus = useHalten(() => stelle(1)); useEffect(() => { if (text !== null) feld.current?.select(); /* nur beim Öffnen */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text === null]);
  const fertig = () => { if (text === null) return; const n = Math.max(min, num(text)); if (text.trim() === '' || n === w) { setText(null); setWarnung(null); return; } const t = pruefe?.(n); if (t && warnung?.n !== n) { setWarnung({ n, t }); return; } setText(null); setWarnung(null); setze(n); };
  return <div className="flex min-w-0 flex-1 flex-col rounded-[22px] bg-flaeche p-2.5 pt-3 text-center" role="group" aria-label={name}>
    {text === null ? <button type="button" onClick={() => setText(zahl(w, 2))} className="my-auto block w-full rounded-xl" aria-label={`${name}: ${zahl(w, 2)} ${einheit}. Antippen zum Eintippen`}><span className="zahl tab block text-[44px]">{zahl(w, 2)}</span><span className="mt-0.5 block text-[14px] font-semibold text-leise">{einheit}</span></button>
      : <form className="my-auto" onSubmit={e => { e.preventDefault(); fertig(); }}><input ref={feld} autoFocus inputMode="decimal" enterKeyHint="done" value={text} onChange={e => { setText(e.target.value); setWarnung(null); }} onBlur={() => { if (!warnung) fertig(); else { setText(null); setWarnung(null); } }} aria-label={name} className="zahl tab h-[46px] w-full rounded-xl bg-grund text-center text-[32px] outline-2 outline-blau" /><span className={cn('mt-0.5 block text-[14px] font-semibold', warnung ? 'text-rot' : 'text-leise')}>{warnung ? warnung.t : einheit}</span></form>}
    <div className="mt-2.5 grid grid-cols-2 gap-2">{([[minus, Minus, 'weniger'], [plus, Plus, 'mehr']] as const).map(([h, I, n]) => <button key={n} type="button" {...h} aria-label={`${name} ${n}`} className="taste grid h-15 touch-manipulation place-items-center rounded-2xl bg-grund [--kante:var(--linie)] dunkel:bg-linie dunkel:[--kante:#15233b]"><I className="size-6" strokeWidth={3.2} /></button>)}</div>
  </div>;
}
