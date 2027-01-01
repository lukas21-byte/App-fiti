'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { broKilo, FIGUREN } from '@/lib/figur';
import { cn } from '@/lib/format';
import type { FigurName } from '@/lib/typen';

const FARBEN: Record<FigurName, { haut: string; dunkel: string; hemd: string; falte: string; hose: string; haar: string; band: string; stern?: boolean }> = {
  bro: { haut: '#F0BE94', dunkel: '#DB9F72', hemd: '#FFC83D', falte: '#D99F16', hose: '#17474C', haar: '#3B2418', band: '#FF6B4A' },
  minh: { haut: '#E9B88A', dunkel: '#CF9868', hemd: '#D8232A', falte: '#A3141B', hose: '#1B2F4B', haar: '#17110F', band: '#FFD52E', stern: true },
  linh: { haut: '#EDC097', dunkel: '#D3A074', hemd: '#D8232A', falte: '#A3141B', hose: '#1B2F4B', haar: '#17110F', band: '#FFD52E', stern: true }
};
const C = 170, TINTE = '#22150E';
const sternPfad = (x: number, y: number, g: number) => 'M' + Array.from({ length: 10 }, (_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * .4 : g; return `${(x + Math.cos(w) * q).toFixed(1)} ${(y + Math.sin(w) * q).toFixed(1)}`; }).join('L') + 'Z';
/* Jedes Maß gibt es zweimal, für den Anfang und für 100 Trainings. Dazwischen wird gemischt, so macht jedes Training die Figur ein Stück schmaler. */
function masse(n: number, w?: boolean) {
  const t = Math.min(1, Math.max(0, n / 100)), l = (a: number, b: number) => +(a + (b - a) * t).toFixed(1);
  return { t, l, s: w ? l(66, 50) : l(74, 66), b: w ? l(126, 34) : l(134, 41), by: l(212, 190), un: l(284, 246), arm: w ? l(43, 23) : l(47, 31), ell: w ? l(141, 68) : l(150, 84), kx: w ? l(51, 34) : l(54, 35), saum: l(222, 262), bein: l(62, 34), bx: l(44, 22) };
}
type Gesicht = '' | 'zu' | 'hoch' | 'lach';
type Teil = { n: number; figur: FigurName };
const ebene = 'absolute inset-0 size-full overflow-visible';

/* Beine, Arme und Hantel */
function Hinten({ n, figur, jubel }: Teil & { jubel?: boolean }) {
  const F = FARBEN[figur], w = FIGUREN[figur].w, { l, s, arm, ell, kx, bein, bx } = masse(n, w), hand = jubel ? [C + s + l(46, 30), l(56, 42)] : [C + ell - l(4, 0), l(222, 214)];
  return <svg viewBox="0 0 340 340" className={ebene} aria-hidden="true">
    <g strokeLinecap="round" fill="none"><path d={`M${C - bx} 262V318M${C + bx} 262V318`} strokeLinecap="butt" stroke={F.haut} strokeWidth={bein} /><path d={`M${C - bx} 246V280M${C + bx} 246V280`} stroke={F.hose} strokeWidth={bein + 10} /><path d={`M${C - bx - bein / 2 + 4} 317H${C - bx + bein / 2 - 8}M${C + bx - bein / 2 + 8} 317H${C + bx + bein / 2 - 4}`} stroke="#F4FAF6" strokeWidth={l(22, 18)} /></g>
    {w && <path d={`M${C - kx - 3} 58Q${C} -4 ${C + kx + 3} 58L${C + kx + 15} ${l(168, 158)}Q${C + kx - 2} ${l(184, 172)} ${C + kx - 18} 158H${C - kx + 18}Q${C - kx + 2} ${l(184, 172)} ${C - kx - 15} ${l(168, 158)}Z`} fill={F.haar} />}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">{jubel ? [-1, 1].map(r => <g key={r}><path d={`M${C + r * (s - 4)} 134Q${C + r * (s + l(58, 40))} ${l(128, 124)} ${hand[0] * (r + 1) / 2 + (2 * C - hand[0]) * (1 - r) / 2} ${hand[1]}`} stroke={F.dunkel} strokeWidth={arm} /><path d={`M${C + r * (s - 4)} 134L${C + r * (s + l(30, 14))} ${l(122, 120)}`} stroke={F.hemd} strokeWidth={arm + 6} /></g>)
      : <><path d={`M${C - s + 4} 134Q${C - ell} ${l(160, 150)} ${C - ell + l(4, 0)} ${l(212, 204)}M${C + s - 4} 134Q${C + ell} ${l(160, 150)} ${C + ell - l(4, 0)} ${l(212, 204)}`} stroke={F.dunkel} strokeWidth={arm} /><path d={`M${C - s + 4} 132L${C - s - l(38, 10)} ${l(150, 152)}M${C + s - 4} 132L${C + s + l(38, 10)} ${l(150, 152)}`} stroke={F.hemd} strokeWidth={arm + 6} /></>}</g>
    {n >= 20 && <g transform={`translate(${hand[0]} ${hand[1]})`}><rect x="-26" y="-4" width="52" height="8" rx="4" fill="#9FB0B2" /><rect x="-34" y="-15" width="13" height="30" rx="4" fill="#FF6B4A" /><rect x="21" y="-15" width="13" height="30" rx="4" fill="#FF6B4A" /></g>}
  </svg>;
}
/* Bauch, Shirt und später das Sixpack */
function Bauch({ n, figur }: Teil) {
  const id = useId(), F = FARBEN[figur], { t, l, s, b, by, un, saum } = masse(n, FIGUREN[figur].w);
  const rumpf = `M${C - s} 118C${C - s - l(30, 12)} 126 ${C - b} ${l(150, 148)} ${C - b} ${by}C${C - b} ${un - 8} ${C - b * .5} ${un} ${C} ${un}C${C + b * .5} ${un} ${C + b} ${un - 8} ${C + b} ${by}C${C + b} ${l(150, 148)} ${C + s + l(30, 12)} 126 ${C + s} 118Q${C} ${l(96, 104)} ${C - s} 118Z`;
  return <svg viewBox="0 0 340 340" className={cn(ebene, 'fig-bauch')} aria-hidden="true"><defs><clipPath id={id}><rect x="-20" width="380" height={saum} /></clipPath><clipPath id={`${id}u`}><rect x="-20" y={saum - 1} width="380" height="120" /></clipPath></defs><path d={rumpf} fill={F.haut} clipPath={`url(#${id}u)`} /><path d={rumpf} fill={F.hemd} clipPath={`url(#${id})`} />
    <g fill="none" stroke={F.falte} strokeLinecap="round">{t < .55 ? <><path d={`M${C - b * .8} ${saum}Q${C} ${saum + 16} ${C + b * .8} ${saum}`} strokeWidth="5" strokeLinecap="butt" /><path d={`M${C - 52} 163Q${C - 28} 180 ${C - 6} 164M${C + 52} 163Q${C + 28} 180 ${C + 6} 164`} strokeWidth={l(5, 3)} /></> : <path d={`M${C - 40} 152Q${C - 20} 164 ${C - 2} 153M${C + 40} 152Q${C + 20} 164 ${C + 2} 153M${C} 158V222M${C - 18} 178H${C + 18}M${C - 17} 198H${C + 17}`} strokeWidth="4" opacity={((t - .5) * 2).toFixed(2)} />}</g>
    {t < .35 && <ellipse cx={C} cy={l(254, 250)} rx="6" ry={l(8, 3)} fill={F.dunkel} />}{F.stern && <path d={sternPfad(C, l(203, 139), l(20, 11))} fill="#FFD52E" />}</svg>;
}
/* Kopf mit Gesicht. Die rechte Augenbraue steht immer etwas höher, ab und zu geht sie ganz hoch. */
export function KopfTeile({ n, figur, gesicht = '', froh }: Teil & { gesicht?: Gesicht; froh?: boolean }) {
  const F = FARBEN[figur], w = FIGUREN[figur].w, { t, l, kx } = masse(n, w), lacht = froh || gesicht === 'lach', hoch = gesicht === 'hoch', h = l(51, 33), bd = l(52, 34), wange = 32 * l(1, .7);
  return <>{t < .7 ? <ellipse cx={C} cy={l(106, 92)} rx={l(56, 26)} ry={l(23, 12)} fill={F.dunkel} /> : <rect x={C - 17} y="88" width="34" height="28" rx="10" fill={F.dunkel} />}
    <ellipse cx={C} cy="68" rx={kx} ry={l(44, 40)} fill={F.haut} /><path d={`M${C - h} 54Q${C - 30} 16 ${C} 18T${C + h} 54Q${C} 36 ${C - h} 54Z`} fill={F.haar} /><path d={`M${C - bd} 56Q${C} 40 ${C + bd} 56`} stroke={F.band} strokeWidth="10" fill="none" />
    {w && <path d={`M${C - kx + 2} 50C${C - kx - 14} 84 ${C - kx - 4} 112 ${C - kx - 12} ${l(158, 148)}Q${C - kx + 10} ${l(150, 140)} ${C - kx + l(8, 4)} 106Q${C - kx + l(2, -1)} 78 ${C - kx + l(17, 11)} 54ZM${C + kx - 2} 50C${C + kx + 14} 84 ${C + kx + 4} 112 ${C + kx + 12} ${l(158, 148)}Q${C + kx - 10} ${l(150, 140)} ${C + kx - l(8, 4)} 106Q${C + kx - l(2, -1)} 78 ${C + kx - l(17, 11)} 54Z`} fill={F.haar} />}
    <ellipse cx={C - wange} cy="83" rx="8" ry="5" fill="#EE8465" opacity={l(.75, .25)} /><ellipse cx={C + wange} cy="83" rx="8" ry="5" fill="#EE8465" opacity={l(.75, .25)} />
    {gesicht === 'zu' ? <path d={`M${C - 22} 72h10M${C + 12} 72h10`} stroke={TINTE} strokeWidth="3.4" strokeLinecap="round" /> : <><circle cx={C - 17} cy="72" r="4.5" fill={TINTE} /><circle cx={C + 17} cy="72" r="4.5" fill={TINTE} />{w && <path d={`M${C - 24} 71q1-6 7-6M${C + 24} 71q-1-6-7-6`} stroke={TINTE} strokeWidth="2.2" strokeLinecap="round" fill="none" />}</>}
    <g fill="none" stroke={F.haar} strokeWidth={w ? 3.6 : 5.2} strokeLinecap="round" strokeLinejoin="round"><path d={`M${C - 27} 61Q${C - 18} 58 ${C - 8} 62.5`} transform={hoch ? 'translate(0 2)' : undefined} /><path d={hoch ? `M${C + 7} 55Q${C + 17} 36 ${C + 29} 51` : `M${C + 8} 59Q${C + 18} 47 ${C + 28} 56`} /></g>
    <path d={lacht ? `M${C - 17} 86Q${C} 111 ${C + 17} 86Z` : hoch ? `M${C - 10} 92Q${C + 3} 94 ${C + 13} 87` : t < .15 ? `M${C - 11} 94Q${C} 88 ${C + 11} 94` : `M${C - 13} 89Q${C} ${l(95, 103)} ${C + 13} 89`} stroke={TINTE} strokeWidth="4" fill={lacht ? '#FFF' : 'none'} strokeLinecap="round" strokeLinejoin="round" />
    {t < .3 && !lacht && <><path d={`M${C + 60} 40q-9 13 0 17 9-4 0-17Z`} fill="#4FA8DC" /><path d={`M${C - 66} 62q-7 10 0 13 7-3 0-13Z`} fill="#4FA8DC" /></>}</>;
}
/* Nur der Kopf, für Menü und Auswahl */
export const Kopf = ({ n, figur, className }: Teil & { className?: string }) => <svg viewBox={FIGUREN[figur].w ? '92 8 156 156' : '106 6 128 128'} className={className} aria-hidden="true"><KopfTeile n={n} figur={figur} froh /></svg>;

/* Die Figur. Drei Ebenen übereinander, bewegt werden nur ganze Ebenen mit transform. Antippen lässt sie hüpfen und lachen. */
export function Figur({ n, figur, tipp, className, froh, jubel, still }: Teil & { tipp?: () => void; className?: string; froh?: boolean; jubel?: boolean; still?: boolean }) {
  const [gesicht, setGesicht] = useState<Gesicht>(''), [huepf, setHuepf] = useState(0), uhr = useRef<ReturnType<typeof setTimeout>>(undefined);
  const zeige = (g: Gesicht, ms: number) => { clearTimeout(uhr.current); setGesicht(g); uhr.current = setTimeout(() => setGesicht(''), ms); };
  useEffect(() => { if (still) return; let t: ReturnType<typeof setTimeout>, i = 0; const leben = () => { t = setTimeout(() => { if (!document.hidden) { if (i++ % 3 === 2) zeige('hoch', 1500); else zeige('zu', 130); } leben(); }, 2500 + Math.random() * 2300); }; leben(); return () => { clearTimeout(t); clearTimeout(uhr.current); }; }, [still]);
  const koerper = <span key={huepf} className={cn('absolute inset-0', huepf > 0 && 'huepf', !still && 'lebt')}><Hinten n={n} figur={figur} jubel={jubel} /><Bauch n={n} figur={figur} /><svg viewBox="0 0 340 340" className={cn(ebene, 'fig-kopf')} aria-hidden="true"><KopfTeile n={n} figur={figur} gesicht={gesicht} froh={froh || jubel} /></svg></span>;
  const { l } = masse(n), schatten = <svg viewBox="0 0 340 340" className={ebene} aria-hidden="true"><ellipse cx={C} cy="327" rx={l(120, 66)} ry="9" className="fill-[#0b1a33]/18 dunkel:fill-black/35" /></svg>, name = `${FIGUREN[figur].dein}, ${broKilo(n, figur)} Kilo`, stil = cn('relative block aspect-square', className);
  return tipp ? <button type="button" className={stil} aria-label={`${name}. Antippen`} onClick={() => { zeige('lach', 1200); setHuepf(x => x + 1); tipp(); }}>{schatten}{koerper}</button> : <span role="img" aria-label={name} className={stil}>{schatten}{koerper}</span>;
}

const BREITEN = [150, 130, 112, 96, 84, 74];
/* Die Kilozahl ist am Anfang so breit wie die Figur und wird mit ihr schmaler */
export function Kilo({ n, figur, className }: { n: number; figur: FigurName; className?: string }) { const b = BREITEN[Math.min(5, Math.round(Math.min(100, n) / 20))]; return <span className={cn('tab whitespace-nowrap', className)} style={{ fontFamily: `Kilo${b}, Halle, system-ui` }}>{broKilo(n, figur)} kg</span>; }
