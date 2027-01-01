'use client';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { cardioHaken, satzHaken } from '@/lib/aktionen';
import { mmss } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { tick, ton } from '@/lib/ton';
import { saetzeVon, uebungenVon } from '@/lib/training';
import { uhrPlus, uhrWeg, useUI, type Uhr } from '@/lib/ui';
import { useSekunden } from './spieler';
/* Läuft im Hintergrund mit und meldet sich, wenn eine Uhr abgelaufen ist */
export function UhrenWaechter() {
  const uhren = useUI(u => u.uhren);
  useEffect(() => { if (!uhren.length) return; const t = setInterval(() => useUI.getState().uhren.filter(u => u.ende <= Date.now()).forEach(u => {
    uhrWeg(u.id); ton('pause'); tick(200); const d = u.dann; if (d?.art === 'cardio') cardioHaken(d.di, d.ex, true); else if (d?.art === 'satz') { const { s, heute } = useForm.getState(), ex = uebungenVon(d.di).find(e => e.id === d.ex); if (ex && !saetzeVon(s, d.di, ex, heute)[d.i ?? 0]?.ok) satzHaken(d.di, d.ex, d.i ?? 0); }
    if (u.id === 'wenden') toast('Halbzeit: Körbe schütteln'); else if (u.id === 'korb') toast('Beide Körbe sind fertig'); else if (u.id === 'pause' && !useUI.getState().spieler) toast('Pause ist um');
  }), 250); return () => clearInterval(t); }, [uhren]);
  return null;
}
const Zeile = ({ u }: { u: Uhr }) => { const r = useSekunden(u); return <div className="pointer-events-auto flex h-14 items-center gap-1 rounded-2xl bg-text pr-1.5 pl-4 text-grund shadow-[0_8px_24px_rgba(6,16,31,.28)]"><span className="zahl tab w-[72px] text-[24px]" role="timer">{mmss(r)}</span><span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{u.name}</span><button type="button" className="druck h-11 rounded-xl px-3 text-[14px] font-bold" onClick={() => uhrPlus(u.id, 30)}>+30 s</button><button type="button" className="druck grid size-11 place-items-center" onClick={() => uhrWeg(u.id)} aria-label={`${u.name} beenden`}><X className="size-5" /></button></div>; };
/* Kleine Leiste über dem Menü, solange etwas läuft und die Trainingsansicht zu ist */
export function UhrenLeiste() { const uhren = useUI(u => u.uhren), zu = useUI(u => !u.spieler && !u.feier); return zu && uhren.length ? <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--leiste)+8px)] z-30 mx-auto grid max-w-[560px] gap-2 px-4">{uhren.map(u => <Zeile key={u.id} u={u} />)}</div> : null; }
