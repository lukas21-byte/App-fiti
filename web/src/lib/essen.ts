import grundstock from '@/daten/grundstock.json';
import { tag } from './datum';
import { SLOTS, type Artikel, type Eintrag, type Naehrwerte, type Profil, type Slot, type Stand } from './typen';

export const GRUNDSTOCK = grundstock as Artikel[];
export const slotJetzt = (h = new Date().getHours()): Slot => (h < 11 ? SLOTS[0] : h < 15 ? SLOTS[1] : h < 17 ? SLOTS[3] : h < 22 ? SLOTS[2] : SLOTS[3]);
export const plusWerte = (a: Naehrwerte, b: Naehrwerte, x = 1): Naehrwerte => ({ kcal: a.kcal + b.kcal * x, p: a.p + b.p * x, c: a.c + b.c * x, f: a.f + b.f * x });
export const NULL: Naehrwerte = { kcal: 0, p: 0, c: 0, f: 0 };
export const summe = (s: Stand, d: string) => (s.tagebuch[d] ?? []).reduce((a, m) => plusWerte(a, m), NULL);
export const fuerMenge = (x: Naehrwerte, g: number): Naehrwerte => plusWerte(NULL, x, g / 100);
const r1 = (n: number) => Math.round(n * 10) / 10;
export const rundeWerte = <T extends Naehrwerte>(e: T): T => ({ ...e, kcal: Math.round(e.kcal), p: r1(e.p), c: r1(e.c), f: r1(e.f) });

/* ---------- Suche, die Tippfehler verzeiht ---------- */
export const norm = (s: string) => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/broccoli/g, 'brokkoli').replace(/[^a-z0-9]+/g, ' ').trim();
const paare = (a: string) => { const s = new Set<string>(); for (let i = 0; i < a.length - 1; i++) s.add(a.slice(i, i + 2)); return s; };
export function aehnlich(a: string, b: string) { const x = paare(a), y = paare(b); if (!x.size || !y.size) return 0; let n = 0; x.forEach(g => { if (y.has(g)) n++; }); return 2 * n / (x.size + y.size); }
function einTippfehler(a: string, b: string) { /* höchstens ein Buchstabe anders, zu viel oder zu wenig */
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}
function wertung(q: string, name: string) {
  const w = norm(q).split(' ').filter(x => x.length > 1), nn = norm(name), nw = nn.split(' '); if (!w.length) return 0; let p = 0;
  for (const t of w) { const e = nw.some(x => x === t) ? 1 : nw.some(x => x.startsWith(t)) ? .92 : nn.includes(t) ? .8 : Math.max(0, ...nw.map(x => (einTippfehler(t, x) ? .85 : aehnlich(t, x)))); if (e >= .55) p += e; }
  return p / w.length;
}
export const suche = <T extends { name: string }>(liste: readonly T[], q: string, n = 8, min = .7): T[] => liste.map(x => [wertung(q, x.name), x] as const).filter(x => x[0] >= min).sort((a, b) => b[0] - a[0] || a[1].name.length - b[1].name.length).slice(0, n).map(x => x[1]);

/* ---------- Mahlzeiten wiederholen ---------- */
export const slotEintraege = (s: Stand, d: string, sl: Slot): Eintrag[] => (s.tagebuch[d] ?? []).filter(x => x.slot === sl);
export function letzteMahlzeit(s: Stand, d: string, sl: Slot) { for (let i = 1; i <= 7; i++) { const t = tag(-i, d), l = slotEintraege(s, t, sl); if (l.length) return { t, l, kcal: l.reduce((a, x) => a + x.kcal, 0) }; } return null; }

/* ---------- Ohne Zucker ---------- */
export const ZUCKER_ZIELE = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
/* Heute darf noch offen sein, ohne dass die Serie reißt. */
export function zuckerSerie(s: Stand, heute: string) { let n = 0, o = s.zucker[heute] ? 0 : -1; while (s.zucker[tag(o, heute)] === 'frei') { n++; o--; } return n; }
export function zuckerRekord(s: Stand) { let m = 0, n = 0, v = ''; Object.keys(s.zucker).filter(d => s.zucker[d] === 'frei').sort().forEach(d => { n = v && tag(1, v) === d ? n + 1 : 1; v = d; m = Math.max(m, n); }); return m; }
const SUESS = /\bcola\b|schoko|gummib|eistee|energydrink|limo|fanta|sprite|nuss nougat|nutella|marmelade|honig|keks|kuchen|\beis\b|croissant|milchreis|fruchtjoghurt|radler|saft|schorle|waffel|germknodel|crepes|pudding|ketchup|cornflakes|donut|bonbon/;
export const suessHeute = (s: Stand, d: string) => [...new Set((s.tagebuch[d] ?? []).filter(e => { const n = norm(e.name); return SUESS.test(n) && !/zuckerfrei|ohne zucker|zuckerarm|\bzero\b|light|protein|ungesusst/.test(n); }).map(e => e.name))];

/* ---------- Persönliche Ziele: Grundumsatz nach Mifflin-St Jeor mal Alltag ---------- */
export function zieleRechnen(p: Profil) {
  const grund = 10 * p.kg + 6.25 * p.cm - 5 * p.alter + (p.sex === 'm' ? 5 : p.sex === 'w' ? -161 : -78), umsatz = grund * p.alltag, bmi = p.kg / (p.cm / 100) ** 2;
  /* Unter 18 oder bei niedrigem Gewicht gibt es hier kein Ziel zum Abnehmen */
  const sperre = p.ziel === 'ab' && (p.alter < 18 || bmi < 20), z = sperre ? 'halten' : p.ziel, kcal = Math.max(1500, Math.round(umsatz * (z === 'ab' ? .85 : z === 'auf' ? 1.08 : 1) / 50) * 50);
  const bezug = Math.min(p.kg, 27 * (p.cm / 100) ** 2), eiweiss = Math.round(bezug * 1.8 / 5) * 5, fett = Math.round(kcal * .28 / 9 / 5) * 5;
  return { kcal, p: eiweiss, f: fett, c: Math.max(50, Math.round((kcal - eiweiss * 4 - fett * 9) / 4 / 5) * 5), umsatz: Math.round(umsatz / 50) * 50, sperre };
}
export const mindestGewicht = (cm: number) => Math.ceil(18.5 * (cm / 100) ** 2);

/* ---------- Gewicht ---------- */
export function trend(s: Stand) { let t: number | null = null; return s.gewichte.map(g => { t = t === null ? g.kg : t + (g.kg - t) * .25; return { ...g, t: Math.round(t * 100) / 100 }; }); }
export function verbrauch(s: Stand, heute: string) { /* geschätzter Tagesverbrauch aus Essen und Gewichtstrend, ab 14 Tagen mit genug Daten */
  const ab = tag(-28, heute), tage = Object.keys(s.tagebuch).filter(d => d >= ab && d < heute && summe(s, d).kcal > 800), t = trend(s).filter(g => g.d >= ab);
  if (tage.length < 10 || t.length < 4) return null; const a = t[0], b = t[t.length - 1], dt = (Date.parse(b.d) - Date.parse(a.d)) / 864e5; if (dt < 13) return null;
  return Math.round((tage.reduce((q, d) => q + summe(s, d).kcal, 0) / tage.length - (b.t - a.t) * 7700 / dt) / 10) * 10;
}
