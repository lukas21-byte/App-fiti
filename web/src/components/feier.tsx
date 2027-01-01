'use client';
import { Dialog as D } from 'radix-ui';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { montag } from '@/lib/datum';
import { broKilo, FIGUREN, LEVEL, levelIndex, levelVon } from '@/lib/figur';
import { mehrzahl, zahl } from '@/lib/format';
import { useForm } from '@/lib/speicher';
import { tick, ton } from '@/lib/ton';
import { useUI } from '@/lib/ui';
import { figurBild, Kilo } from './figur';
import { LevelBalken } from './heute';
import { Button } from './ui/button';
import { Bild3D } from './ui/teile';
/* Der Moment nach dem letzten Satz. Kurz, laut, dann wieder Ruhe. */
export function Feier() { const f = useUI(u => u.feier); return <D.Root open={!!f} onOpenChange={o => !o && useUI.setState({ feier: null })}>{f && <D.Portal><D.Content aria-describedby={undefined} onOpenAutoFocus={e => e.preventDefault()} className="fixed inset-0 z-60 outline-none"><Inhalt {...f} /></D.Content></D.Portal>}</D.Root>; }
function Inhalt({ n, vol, saetze }: { n: number; vol: number; saetze: number }) {
  const { s, heute } = useForm(), figur = s.figur, [da, setDa] = useState(false), l = levelVon(n, figur), neu = LEVEL[levelIndex(n)].ab === n && n > 0, woche = Object.keys(s.workouts).filter(d => d >= montag(heute)).length, ruf = FIGUREN[figur].ruf?.[1];
  useEffect(() => { const t = setTimeout(() => { setDa(true); ton('fertig'); tick(30); }, 650); return () => clearTimeout(t); }, []);
  const schnipsel = useMemo(() => Array.from({ length: 44 }, (_, i) => ({ left: `${(i * 37 + 11) % 100}vw`, background: ['#ffc72e', '#f0432f', '#2a6bd0', '#35c77e'][i % 4], animationDuration: `${1.7 + (i * 7 % 17) / 10}s`, animationDelay: `${(i * 5 % 9) / 18}s` })), []);
  return <div className="flex h-full flex-col bg-wand" style={{ '--ton': l.ton } as CSSProperties}>{da && schnipsel.map((c, i) => <i key={i} className="konfetti z-10 motion-reduce:hidden" style={c} />)}
    <div className="flex min-h-0 flex-1 flex-col items-center justify-end px-6 pt-[calc(var(--oben)+20px)] text-center"><D.Title className="text-[32px]">{neu ? l.titel : 'Training geschafft'}</D.Title><p className="mt-1.5 text-[16px] font-semibold opacity-75">{ruf ? <><span lang="vi">{ruf[0]}</span> {ruf[1]}</> : neu ? l.text : `${broKilo(n, figur)} kg. So leicht war ${FIGUREN[figur].ruf ? FIGUREN[figur].name : 'dein Bro'} noch nie.`}</p>
      <div className="relative mt-2 min-h-0 flex-1"><img src={figurBild(figur, n, da ? '-jubel' : '')} alt={`${FIGUREN[figur].dein} jubelt`} className={da ? 'sprung h-full w-auto object-contain' : 'h-full w-auto object-contain'} />{neu && da && <div className="fund absolute right-[-18%] bottom-2 w-[38%]"><Bild3D n={`dinge/${l.ding}`} className="w-full" /></div>}</div></div>
    <div className="rounded-t-[28px] bg-grund px-5 pt-5 pb-[calc(16px+max(var(--unten),8px))]"><div className="text-center"><Kilo n={da ? n : n - 1} figur={figur} className="text-[46px] leading-none" /></div><LevelBalken n={da ? n : n - 1} className="mt-4" /><p className="mt-2.5 text-center text-[15px] text-leise">{neu ? `Neu in deiner Halle: ${l.dingName}` : l.nach ? `Noch ${mehrzahl(l.nach.ab - n, 'Training', 'Trainings')} bis „${l.nach.titel}“` : 'Mehr geht nicht.'}</p>
      <dl className="mt-5 grid grid-cols-3 text-center">{[[zahl(saetze), saetze === 1 ? 'Einheit' : 'Sätze'], [vol ? `${zahl(vol)} kg` : zahl(n), vol ? 'bewegt' : 'Trainings gesamt'], [zahl(woche), 'diese Woche']].map(([w, k]) => <div key={k}><dd className="zahl tab text-[22px]">{w}</dd><dt className="mt-1 text-[14px] text-leise">{k}</dt></div>)}</dl><D.Close asChild><Button art="haupt" mass="gross" className="mt-5">Weiter</Button></D.Close></div>
  </div>;
}
