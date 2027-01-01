'use client';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ComposedChart, Line, Tooltip, XAxis, YAxis } from 'recharts';
import { datum } from '@/lib/datum';
import { zahl } from '@/lib/format';
/* Eine Kurve, auf Wunsch mit Einzelwerten (Punkte) und Ziellinie. Recharts wird nur hier geladen. */
export default function Kurve({ punkte, einheit, name, ziel, hoehe = 170 }: { punkte: { d: string; a: number; b?: number }[]; einheit: string; name: string; ziel?: number; hoehe?: number }) {
  const w = punkte.flatMap(p => [p.a, p.b ?? p.a]), lo = Math.min(...w), hi = Math.max(...w), pad = Math.max(1, (hi - lo) * .18), nahe = ziel !== undefined && ziel > lo - pad * 4 && ziel < hi + pad * 4, von = Math.floor(Math.min(lo, nahe ? ziel : lo) - pad), bis = Math.ceil(Math.max(hi, nahe ? ziel : hi) + pad), mitPunkten = punkte.some(p => p.b !== undefined), K = mitPunkten ? ComposedChart : AreaChart;
  return <figure aria-label={`${name}: zuletzt ${zahl(punkte[punkte.length - 1].a, 1)} ${einheit}`}><div style={{ height: hoehe }}><ResponsiveContainer width="100%" height="100%"><K data={punkte} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
    <CartesianGrid vertical={false} stroke="var(--linie)" /><XAxis dataKey="d" tickFormatter={d => datum(d, 'd. MMM')} tick={{ fill: 'var(--leise)', fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={48} interval="preserveStartEnd" /><YAxis orientation="right" domain={[von, bis]} width={36} tick={{ fill: 'var(--leise)', fontSize: 12 }} tickLine={false} axisLine={false} tickCount={4} />
    <Tooltip cursor={{ stroke: 'var(--leise)' }} content={({ active, payload }) => { const p = active && payload?.[0]?.payload; return p ? <div className="tab rounded-xl bg-text px-3 py-2 text-[14px] font-semibold text-grund">{datum(p.d, 'd. MMMM')}<br />{p.b !== undefined ? `${zahl(p.b, 1)} ${einheit}, Trend ${zahl(p.a, 1)}` : `${zahl(p.a, 1)} ${einheit}`}</div> : null; }} />
    {nahe && <ReferenceLine y={ziel} stroke="var(--gruen)" strokeDasharray="5 5" strokeWidth={2} />}
    {mitPunkten ? <><Scatter dataKey="b" fill="var(--leise)" opacity={.55} isAnimationActive={false} shape={(p: { cx?: number; cy?: number }) => <circle cx={p.cx} cy={p.cy} r={2.6} fill="var(--leise)" />} /><Line dataKey="a" type="monotone" stroke="var(--blau)" strokeWidth={3} dot={false} isAnimationActive={false} /></> : <Area dataKey="a" type="monotone" stroke="var(--blau)" strokeWidth={3} fill="var(--blau)" fillOpacity={.1} dot={punkte.length < 12 ? { r: 3, fill: 'var(--blau)', strokeWidth: 0 } : false} isAnimationActive={false} />}
  </K></ResponsiveContainer></div><figcaption className="mt-1 text-[13px] text-leise">{name}{nahe ? `, grüne Linie ist dein Ziel (${zahl(ziel, 1)} ${einheit})` : ''}</figcaption></figure>;
}
