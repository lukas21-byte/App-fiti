import gerichte from '@/daten/mensa-gerichte.json';
import beilagen from '@/daten/mensa-beilagen.json';
import { aehnlich, norm, suche } from './essen';
import type { MensaDaten, MensaGericht, MensaTag, Naehrwerte } from './typen';

export const MENSA_GERICHTE = gerichte as MensaGericht[];
export const MENSA_BEILAGEN = beilagen as (Naehrwerte & { name: string; worte: string[] })[];

const FUELL = /\b(mit|und|in|an|auf|dazu|aus|der|die|das|vom|von|zu|oder|vegan|klimateller|mensavital|biologischem|biologischer|anbau|hausgemachte?r?|art)\b/g;
const NEBEN = /^(gebacken|krauter|jager|senfsosse|rahmsosse|tomatensosse|chili$|mozzarella|gebraten|paniert|uberbacken|marinier|gemuse$|kraut|kase$|sosse|sahne|natur|scharf|bunt|frisch|vegan|veget|gerieben|grun|knoblauch|backteig|tempura|wiener|ungarisch|rumanisch|indisch)/;
const AKTION = /tagesessen|wahlessen|schnitzelwoche|low carb|mensavital|rein pflanzlich|orange day|weihnachtsessen|veggietag|klimateller|\d+ saarlandische hulsenfruchtewoche|aktion zu gut fur die tonne|jager art|pikante?r?|mini|hausgemachte?r?s?|biologisch\w*|anbau/g;
const worte = (t: string) => norm(t).replace(AKTION, ' ').replace(/(knusper)?panade|eihulle|kartoffelmantel/g, 'paniert').replace(/chilli/g, 'chili').replace(/linsenbolo\b/g, 'linsenbolognese').replace(/gemuse \w+ la creme/g, 'gemuse a la creme').replace(FUELL, ' ').replace(/\b(spaghetti|penne|rigatoni|rigate|fusilli|bandnudeln?|fagottoni|boccolotti|pastaboccolotti|makkaroni)\b/g, 'pasta').replace(/bolognaise/g, 'bolognese').replace(/pasta pasta/g, 'pasta').split(' ').filter(w => w.length > 2);
const paar = (w: string, x: string) => (w === x ? 1 : x.length > 4 && w.length > 4 && (w.includes(x) || x.includes(w)) ? .7 : w.length > 4 && aehnlich(w, x) > .74 ? .6 : 0);
const VORLAGEN = MENSA_GERICHTE.map(g => { const w = worte(g.name); return { g, w, kopf: w.find(x => !NEBEN.test(x)) ?? w[0] }; });
const gemerkt = new Map<string, MensaGericht | null>();
/* Das Hauptwort muss passen, Soßen und Zubereitung entscheiden nur bei Gleichstand */
export function mensaSchaetzung(text: string): MensaGericht | null {
  if (gemerkt.has(text)) return gemerkt.get(text)!;
  const t = worte(text), kopf = t.find(w => !NEBEN.test(w)); let best: MensaGericht | null = null, bw = 0;
  VORLAGEN.forEach(({ g, w, kopf: gk }) => { let p = 0; t.forEach(x => { const e = Math.max(0, ...w.map(y => paar(x, y))); p += e * (NEBEN.test(x) ? .35 : x === kopf ? 2 : 1); }); if (!t.some(x => paar(x, gk))) p *= .35; p -= w.length * .06; if (p > bw) { bw = p; best = g; } });
  const r = bw >= .85 ? best : null; gemerkt.set(text, r); return r;
}
const beilageZu = (t: string) => MENSA_BEILAGEN.map(b => [Math.max(0, ...b.worte.filter(w => norm(t).includes(norm(w))).map(w => w.length)), b] as const).filter(x => x[0]).sort((x, y) => y[0] - x[0])[0]?.[1];
export const beilagenVon = (g: MensaTag) => [...new Set((g.b ?? []).map(beilageZu).filter(b => !!b))];
export function mensaKcal(g: MensaTag) { const n = mensaSchaetzung(g.n); return n ? n.kcal + (n.extra ? beilagenVon(g).reduce((s, x) => s + x.kcal, 0) : 0) : 0; }
export interface Archiv { name: string; d: string; i: number; g: MensaTag }
export function mensaArchiv(m: MensaDaten, q: string, n: number, min: number): Archiv[] { /* neueste zuerst, jedes Gericht einmal */
  const s = new Set<string>(), l = Object.entries(m.tage).flatMap(([d, g]) => g.map((x, i) => ({ name: x.n, d, i, g: x }))).sort((a, b) => (a.d < b.d ? 1 : -1));
  return suche(l, q, 80, min).filter(x => !s.has(x.name) && s.add(x.name)).slice(0, n);
}
