import plan from '@/daten/plan.json';
import bewegungZu from '@/daten/bewegung-zu.json';
import { montag, tag } from './datum';
import type { Plantag, Satz, Stand, Uebung } from './typen';

export const PLAN = plan as Plantag[];
const BEWEGUNG_ZU = bewegungZu as unknown as Record<string, [string, string]>;

export const exKey = (s: Stand, ex: Uebung) => ex.id + (s.tausch[ex.id] ? '~' : '');
export const exName = (s: Stand, ex: Uebung) => (s.tausch[ex.id] ? ex.alt : ex.name).replace(/\s*\((Maschine|KH\/Masch\.?|KH\/Maschine|alt\.[^)]*)\)/, '');
export const bewegungVon = (s: Stand, ex: { id: string }) => (BEWEGUNG_ZU[ex.id] ?? BEWEGUNG_ZU.tag)[s.tausch[ex.id] ? 1 : 0];
export const istGym = (di: number) => ['strength', 'cardio'].includes(PLAN[di].type);
export const titelVon = (p: Plantag) => ({ rest: 'Pause', steps: '10.000 Schritte', outdoor: 'Raus gehen' } as Record<string, string>)[p.type] ?? p.shortTitle;
export const trainings = (s: Stand) => s.alteTrainings + Object.keys(s.workouts).length;
/* Cardio-Tage haben im Plan keine Übungsliste. Für die Ansicht bekommen sie eine. */
export const uebungenVon = (di: number): Uebung[] => PLAN[di].exercises ?? (['cardio', 'outdoor'].includes(PLAN[di].type)
  ? [{ id: 'tag', name: PLAN[di].type === 'cardio' ? 'Fahrradergometer' : 'Gehen und Joggen im Wechsel', alt: '', area: 'Ausdauer', mode: 'cardio', targetMin: PLAN[di].targetMin ?? 30, tip: 'So schnell, dass du dich noch unterhalten kannst.' }] : []);

export function letztes(s: Stand, ex: Uebung, heute: string) { const v = s.verlauf[exKey(s, ex)] ?? {}, d = Object.keys(v).filter(x => x < heute).sort().pop(); return d ? { d, s: v[d] } : null; }
/* Letztes Mal überall das obere Ziel geschafft? Dann gibt es heute mehr Gewicht. */
export function steigern(s: Stand, ex: Uebung, heute: string) { const l = letztes(s, ex, heute); return !!l && !!ex.repMax && !ex.mode && l.s.length >= (ex.sets ?? 0) && l.s.every(x => (x.reps ?? 0) >= ex.repMax!); }
export const schrittKg = (ex: Uebung) => ((ex.defaultKg ?? 20) < 20 ? 1 : 2.5);
export const schritt = (ex: Uebung, k: 'kg' | 'reps' | 'sek') => (k === 'kg' ? schrittKg(ex) : k === 'sek' ? 5 : 1);
export const runden = (kg: number, ex: Uebung) => { const q = schrittKg(ex); return Math.max(q, Math.round(kg / q) * q); };
/* Vorsichtiger Startwert, bis das eigene Startgewicht gefunden ist */
export const startKg = (s: Stand, ex: Uebung) => s.startKg[exKey(s, ex)] ?? runden((ex.defaultKg ?? 20) * .5, ex);
export const kennt = (s: Stand, ex: Uebung, heute: string) => !!ex.mode || s.startKg[exKey(s, ex)] !== undefined || !!letztes(s, ex, heute);

/* Sätze von heute. Noch keine da? Dann Vorschlag aus dem letzten Mal. Ändert nichts am Stand. */
export function saetzeVon(s: Stand, di: number, ex: Uebung, heute: string): Satz[] {
  const da = s.saetze[`${heute}_${di}`]?.[exKey(s, ex)]; if (da) return da;
  const l = letztes(s, ex, heute), plus = steigern(s, ex, heute) ? 2.5 : 0;
  return Array.from({ length: ex.sets ?? 1 }, (_, i) => {
    const v = l && (l.s[i] ?? l.s[l.s.length - 1]);
    return ex.mode === 'time' ? { sek: v?.sek ?? ex.secTarget ?? 30, ok: false } : { kg: v ? (v.kg ?? 0) + plus : startKg(s, ex), reps: plus ? ex.repMin : v?.reps ?? ex.repMin ?? 10, ok: false };
  });
}
export const cardioKey = (di: number, ex: Uebung, heute: string) => `${heute}_${di}_${ex.id}`;
export function offen(s: Stand, di: number, ex: Uebung, heute: string) { return ex.mode === 'cardio' ? (s.cardio[cardioKey(di, ex, heute)] ? 0 : 1) : saetzeVon(s, di, ex, heute).filter(x => !x.ok).length; }
export function fortschritt(s: Stand, di: number, heute: string) {
  const p = PLAN[di]; if (p.type === 'steps') return { ok: Math.min(s.schritte[heute] ?? 0, p.targetSteps ?? 10000), n: p.targetSteps ?? 10000 };
  let ok = 0, n = 0;
  uebungenVon(di).forEach(ex => { if (ex.mode === 'cardio') { n++; if (s.cardio[cardioKey(di, ex, heute)]) ok++; } else { const l = saetzeVon(s, di, ex, heute); n += l.length; ok += l.filter(x => x.ok).length; } });
  return { ok, n };
}
/* Die Figur nimmt nur ab, wenn wirklich alles abgehakt ist. Pro Tag zählt ein Training. Gibt true zurück, wenn es gerade fertig wurde. */
export function trainingPruefen(s: Stand, di: number, heute: string): boolean {
  if (!istGym(di)) return false; const f = fortschritt(s, di, heute), da = s.workouts[heute];
  if (f.n && f.ok === f.n) { let vol = 0; uebungenVon(di).forEach(ex => { if (!ex.mode) saetzeVon(s, di, ex, heute).forEach(x => { vol += (x.kg ?? 0) * (x.reps ?? 0); }); }); s.workouts[heute] = { di, vol: Math.round(vol) }; return !da; }
  if (da && da.di === di) delete s.workouts[heute];
  return false;
}
export const einRM = (x: Satz) => (x.kg ?? 0) * (1 + (x.reps ?? 0) / 30);
export function rekordVorher(s: Stand, ex: Uebung, heute: string) { const a = Object.entries(s.verlauf[exKey(s, ex)] ?? {}).filter(([d]) => d < heute).flatMap(([, l]) => l); return a.length ? a.reduce((m, x) => (einRM(x) > einRM(m) ? x : m)) : null; }
export function rekord(s: Stand, ex: Uebung, x: Satz, heute: string) { const r = rekordVorher(s, ex, heute); return !!r && !ex.mode && einRM(x) > einRM(r) + .01; }
export function wochenSerie(s: Stand, heute: string) { /* Wochen in Folge mit mindestens 3 Trainings. Die laufende Woche reißt die Serie nie. */
  const mo = montag(heute); let n = 0;
  for (let w = 0; w > -104; w--) { const a = tag(w * 7, mo), b = tag(w * 7 + 7, mo), z = Object.keys(s.workouts).filter(d => d >= a && d < b).length; if (z >= 3) n++; else if (w < 0) break; }
  return n;
}
export function verlaufSchreiben(s: Stand, di: number, ex: Uebung, heute: string) {
  const k = exKey(s, ex), o = saetzeVon(s, di, ex, heute).filter(x => x.ok).map(({ kg, reps, sek }) => (sek !== undefined ? { sek } : { kg, reps })); s.verlauf[k] ??= {};
  if (o.length) s.verlauf[k][heute] = o; else delete s.verlauf[k][heute];
}
export const exFinden = (id: string) => PLAN.flatMap(p => p.exercises ?? []).find(e => e.id === id);
