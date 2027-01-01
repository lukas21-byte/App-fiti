'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import karteRoh from '@/daten/figur-karte.json';
import { broKilo, FIGUREN, stufe } from '@/lib/figur';
import { cn, pfad } from '@/lib/format';
import type { FigurName } from '@/lib/typen';

const KARTE = karteRoh as unknown as Record<FigurName, Record<string, { g: number[]; b: number[] }>>;
const lage = ([x, y, w, h]: number[]): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
export const figurBild = (f: FigurName, n: number, art = '') => pfad(`img/figur/${f}-${stufe(n)}${art}.webp`);
type Gesicht = '' | 'zu' | 'hoch' | 'lach';

/* Die Figur aus fertigen Bildern: Körper, Bauch (atmet) und Gesicht (blinzelt, zieht die Augenbraue hoch) */
export function Figur({ n, figur, tipp, className, laut }: { n: number; figur: FigurName; tipp?: () => void; className?: string; laut?: boolean }) {
  const [gesicht, setGesicht] = useState<Gesicht>(''), [huepf, setHuepf] = useState(0), uhr = useRef<ReturnType<typeof setTimeout>>(undefined), k = KARTE[figur][stufe(n)], zwischen = Math.min(100, n) - stufe(n);
  const zeige = (g: Gesicht, ms: number) => { clearTimeout(uhr.current); setGesicht(g); uhr.current = setTimeout(() => setGesicht(''), ms); };
  useEffect(() => { let t: ReturnType<typeof setTimeout>, i = 0; const leben = () => { t = setTimeout(() => { if (!document.hidden) { if (i++ % 3 === 2) zeige('hoch', 1500); else zeige('zu', 130); } leben(); }, 2500 + Math.random() * 2300); }; leben(); return () => { clearTimeout(t); clearTimeout(uhr.current); }; }, []);
  const koerper = <span key={huepf} className={cn('absolute inset-0', huepf > 0 && 'huepf')}><span className="absolute inset-0 origin-bottom" style={{ transform: `scaleX(${1 - zwischen * .004})` }}>
    <img src={figurBild(figur, n)} alt="" className="absolute inset-0 size-full" /><img src={figurBild(figur, n, '-bauch')} alt="" className="fig-bauch absolute" style={lage(k.b)} /><span className="fig-gesicht absolute" data-art={gesicht || (laut ? 'lach' : undefined)} style={{ ...lage(k.g), backgroundImage: `url(${figurBild(figur, n, '-gesicht')})` }} />
  </span></span>;
  const schatten = <span className="absolute inset-x-[19%] bottom-[4.6%] h-[5%] rounded-[50%] bg-[#0b1a33]/15 dunkel:bg-black/35" />, name = `${FIGUREN[figur].dein}, ${broKilo(n, figur)} Kilo`, stil = cn('relative block aspect-[4/5]', className);
  return tipp ? <button type="button" className={stil} aria-label={`${name}. Antippen`} onClick={() => { zeige('lach', 1200); setHuepf(x => x + 1); tipp(); }}>{schatten}{koerper}</button> : <span role="img" aria-label={name} className={stil}>{schatten}{koerper}</span>;
}

const BREITEN = [150, 130, 112, 96, 84, 74];
/* Die Kilozahl ist am Anfang so breit wie die Figur und wird mit ihr schmaler */
export function Kilo({ n, figur, className }: { n: number; figur: FigurName; className?: string }) { const b = BREITEN[Math.min(5, Math.round(Math.min(100, n) / 20))]; return <span className={cn('tab whitespace-nowrap', className)} style={{ fontFamily: `Kilo${b}, Halle, system-ui` }}>{broKilo(n, figur)} kg</span>; }
