import rezepte from '@/daten/rezepte.json';
import zutaten from '@/daten/zutaten.json';
import marken from '@/daten/marken.json';
import maerkte from '@/daten/maerkte.json';
import gaenge from '@/daten/gaenge.json';
import { tageZwischen } from './datum';
import { uid, zufall } from './format';
import type { Box, Markt, Naehrwerte, Rezept, Stand, Zutat } from './typen';

export const REZEPTE = rezepte as unknown as Rezept[];
export const ZUTATEN = zutaten as unknown as Record<string, Zutat>;
export const MAERKTE = maerkte as Record<Markt, { name: string; farbe: string }>;
export const GAENGE = gaenge as string[];
const MARKEN = marken as unknown as Record<string, Record<Markt, [string, string]>>;
export const rezeptVon = (id: string) => REZEPTE.find(r => r.id === id);

export const FILTER: [string, (r: Rezept) => boolean][] = [
  ['Schnell', r => r.tags.includes('schnell')], ['Hähnchen', r => /gefluegel/.test(r.tags)], ['Asia', r => /asia|indien/.test(r.tags)], ['Unter 500 kcal', r => naehrwert(r).kcal < 500],
  ['Ohne Fleisch', r => r.tags.includes('veggie')], ['Fisch', r => r.tags.includes('fisch')], ['Mittelmeer', r => /italien|griechisch/.test(r.tags)], ['Burger und Tacos', r => /usa|mexiko/.test(r.tags) || r.id === 'burgerbowl'], ['Klassiker', r => r.tags.includes('klassiker')]
];
export function zutatenVon(r: Rezept) { const a: Record<string, number> = {}; [r.k1.i, r.k2.i, r.dazu].forEach(o => Object.entries(o).forEach(([k, g]) => { a[k] = (a[k] ?? 0) + g; })); return a; }
const werte = new Map<string, Naehrwerte>();
export function naehrwert(r: Rezept): Naehrwerte {
  const da = werte.get(r.id); if (da) return da; const s = { kcal: 0, p: 0, c: 0, f: 0 };
  Object.entries(zutatenVon(r)).forEach(([k, g]) => { const z = ZUTATEN[k]; (['kcal', 'p', 'c', 'f'] as const).forEach(n => { s[n] += z[n] * g / 100; }); });
  const o = { kcal: Math.round(s.kcal), p: Math.round(s.p), c: Math.round(s.c), f: Math.round(s.f) }; werte.set(r.id, o); return o;
}
export const minuten = (r: Rezept) => Math.max(r.k1.m, r.k2.m);
export const tipps = (heute: string, n = 5) => { const z = zufall(heute); return REZEPTE.map(r => [z(), r] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]); };
export const boxTage = (r: Rezept) => (zutatenVon(r).garnelen ? 2 : 3);
export const boxRest = (b: Box, heute: string) => { const r = rezeptVon(b.r); return r ? boxTage(r) - tageZwischen(b.d, heute) : 0; };

/* ---------- Einkauf ---------- */
export function ware(s: Stand, zid: string) { /* Produkt im gewählten Markt: gescannt oder typische Eigenmarke */
  const z = ZUTATEN[zid], p = s.produkte[`${s.markt}:${zid}`]; if (p) return { ...z, ...p, voll: p.name, echt: true };
  const m = MARKEN[z.marke][s.markt][s.bio ? 1 : 0]; return { ...z, voll: (m ? m + ' ' : '') + z.name, echt: false, code: undefined as string | undefined };
}
export interface Zeile { k: string; eigen: boolean; name: string; gang: string; ok: boolean; packs: number; zuhause: boolean; g: number; w?: ReturnType<typeof ware> }
export function liste(s: Stand): Zeile[] {
  const b: Record<string, number> = {};
  s.plan.filter(x => x.st === 'liste').forEach(x => { const r = rezeptVon(x.r); if (r) Object.entries(zutatenVon(r)).forEach(([k, g]) => { b[k] = (b[k] ?? 0) + g * x.n; }); });
  const z: Zeile[] = Object.entries(b).map(([k, g]) => { const w = ware(s, k), da = (s.vorrat[k] ?? 0) - (s.wagen[k]?.g ?? 0), fehlt = Math.max(0, g - Math.max(0, da)); return { k, g, w, eigen: false, name: w.voll, gang: w.gang, zuhause: fehlt === 0, packs: Math.max(1, Math.ceil(fehlt / w.pack - .1)), ok: !!s.wagen[k] }; });
  s.eigene.forEach(e => z.push({ k: e.id, eigen: true, name: e.name, gang: 'Eigene Artikel', ok: e.ok, packs: 1, zuhause: false, g: 0 }));
  return z.sort((x, y) => GAENGE.indexOf(x.gang) - GAENGE.indexOf(y.gang));
}
/* Die folgenden Funktionen verändern den Entwurf (Immer) */
export function abhaken(s: Stand, k: string, heute: string) {
  const z = liste(s).find(x => x.k === k); if (!z) return;
  if (z.eigen) { const e = s.eigene.find(x => x.id === k)!; e.ok = !e.ok; if (e.ok) { e.buch = uid(); s.buch.unshift({ id: e.buch, d: heute, markt: s.markt, name: e.name }); } else s.buch = s.buch.filter(b => b.id !== e.buch); return; }
  if (z.ok) { const w = s.wagen[k]; s.buch = s.buch.filter(b => b.id !== w.buch); s.vorrat[k] = Math.max(0, (s.vorrat[k] ?? 0) - w.g); if (!s.vorrat[k]) delete s.vorrat[k]; delete s.wagen[k]; return; }
  const w = z.w!, id = uid(), g = z.packs * w.pack, preis = s.preise[`${s.markt}:${k}`]; s.wagen[k] = { buch: id, g }; s.vorrat[k] = (s.vorrat[k] ?? 0) + g;
  s.buch.unshift({ id, d: heute, markt: s.markt, name: z.name, z: k, packs: z.packs, pack: w.pack, ...(preis ? { preis: preis * z.packs } : {}) });
  const aid = w.code ? 'b:' + w.code : `z:${s.markt}:${k}${s.bio ? ':bio' : ''}`; s.artikel[aid] = { n: 0, ...(s.artikel[aid] ?? {}), id: aid, name: z.name, kcal: w.kcal, p: w.p, c: w.c, f: w.f, g: 100, portion: '100 g', zuletzt: heute };
}
export function einkaufFertig(s: Stand) {
  liste(s).forEach(z => { if (!z.ok && !z.eigen && !z.zuhause) s.eigene.push({ id: uid(), name: `${z.packs}× ${z.name}`, ok: false }); });
  s.plan.forEach(x => { if (x.st === 'liste') x.st = 'bereit'; }); s.wagen = {}; s.eigene = s.eigene.filter(e => !e.ok);
}
export function gekocht(s: Stand, r: Rezept, n: number, heute: string) {
  Object.entries(zutatenVon(r)).forEach(([k, g]) => { if (s.vorrat[k]) { s.vorrat[k] = Math.round(s.vorrat[k] - g * n); if (s.vorrat[k] < 5) delete s.vorrat[k]; } });
  const i = s.plan.findIndex(x => x.r === r.id); if (i > -1) s.plan.splice(i, 1); s.boxen.push({ id: uid(), r: r.id, n, d: heute });
}
