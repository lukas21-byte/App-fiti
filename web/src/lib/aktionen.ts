'use client';
import { toast } from 'sonner';
import { tag, wochentag } from './datum';
import { rundeWerte } from './essen';
import { uid, zahl } from './format';
import { abhaken as abhakenIm, gekocht as gekochtIm, naehrwert, rezeptVon } from './kueche';
import { aendern, useForm } from './speicher';
import { tick, ton } from './ton';
import { cardioKey, exFinden, exKey, fortschritt, rekord, saetzeVon, trainingPruefen, trainings, uebungenVon, verlaufSchreiben } from './training';
import type { Artikel, Naehrwerte, Satz, Slot, Stand, Uebung } from './typen';
import { schliessen, uhrStart, uhrWeg, useUI } from './ui';

/* ---------- Training ---------- */
const ueb = (di: number, id: string) => uebungenVon(di).find(e => e.id === id) ?? exFinden(id)!;
function eigeneSaetze(s: Stand, di: number, ex: Uebung, heute: string): Satz[] { const k = `${heute}_${di}`, id = exKey(s, ex); s.saetze[k] ??= {}; s.saetze[k][id] ??= saetzeVon(s, di, ex, heute).map(x => ({ ...x })); return s.saetze[k][id]; }
/* Nach jeder Änderung: Ist das Training jetzt komplett? Dann feiern. */
function feiern(neu: boolean, di: number) { if (!neu) return; const { s, heute } = useForm.getState(); uhrWeg('pause'); setTimeout(() => useUI.setState({ spieler: null, feier: { n: trainings(s), vol: s.workouts[heute]?.vol ?? 0, saetze: fortschritt(s, di, heute).n } }), 350); }
export function satzWert(di: number, id: string, i: number, k: 'kg' | 'reps' | 'sek', w: number) {
  aendern((s, heute) => { const ex = ueb(di, id), l = eigeneSaetze(s, di, ex, heute), alt = l[i][k]; l[i][k] = w; /* offene Sätze danach ziehen mit */ if (!l[i].ok) for (let j = i + 1; j < l.length; j++) if (!l[j].ok && l[j][k] === alt) l[j][k] = w; if (l[i].ok) { verlaufSchreiben(s, di, ex, heute); trainingPruefen(s, di, heute); } });
}
export function satzHaken(di: number, id: string, i: number) {
  const r = aendern((s, heute) => { const ex = ueb(di, id), l = eigeneSaetze(s, di, ex, heute), x = l[i]; x.ok = !x.ok; if (x.ok && !ex.mode) s.startKg[exKey(s, ex)] ??= x.kg ?? 0; verlaufSchreiben(s, di, ex, heute); return { ok: !!x.ok, rekord: !!x.ok && rekord(s, ex, x, heute), kg: x.kg, reps: x.reps, fertig: trainingPruefen(s, di, heute), pause: s.pause ? ex.restSec ?? 60 : 0, rest: l.some(y => !y.ok) }; });
  tick(); if (r.ok) { ton('satz'); if (r.pause && !r.fertig) uhrStart({ id: 'pause', name: 'Pause' }, r.pause); if (r.rekord) toast(`Neuer Rekord: ${zahl(r.kg, 1)} kg × ${r.reps}`); } else uhrWeg('pause'); feiern(r.fertig, di); return r;
}
export function satzAnzahl(di: number, id: string, plus: boolean) { const f = aendern((s, heute) => { const ex = ueb(di, id), l = eigeneSaetze(s, di, ex, heute); if (plus) { if (l.length < 12) l.push({ ...l[l.length - 1], ok: false }); } else if (l.length > 1) l.pop(); verlaufSchreiben(s, di, ex, heute); return trainingPruefen(s, di, heute); }); tick(); feiern(f, di); }
export function cardioHaken(di: number, id: string, an?: boolean) { const r = aendern((s, heute) => { const k = cardioKey(di, ueb(di, id), heute); if (an ?? !s.cardio[k]) s.cardio[k] = true; else delete s.cardio[k]; return { ok: !!s.cardio[k], fertig: trainingPruefen(s, di, heute) }; }); tick(); if (r.ok) ton('satz'); uhrWeg('cardio'); feiern(r.fertig, di); }
/* Startgewicht finden: leichter oder schwerer probieren, bis es passt */
export function startProbe(di: number, id: string, wie: 'leicht' | 'schwer', kg: number) { aendern((s, heute) => { const ex = ueb(di, id), q = (ex.defaultKg ?? 20) < 20 ? 1 : 2.5, r = (x: number) => Math.max(q, Math.round(x / q) * q), n = wie === 'leicht' ? Math.max(kg + q, r(kg * 1.25)) : Math.max(q, Math.min(kg - q, r(kg * .8))); eigeneSaetze(s, di, ex, heute).forEach(x => { if (!x.ok) x.kg = n; }); }); tick(); }
export const tauschen = (id: string) => aendern(s => { if (s.tausch[id]) delete s.tausch[id]; else s.tausch[id] = true; });
export const notiz = (id: string, t: string) => aendern(s => { if (t.trim()) s.notizen[id] = t.trim().slice(0, 300); else delete s.notizen[id]; });

/* ---------- Essen ---------- */
export function eintragen(d: string, slot: Slot, e: Naehrwerte & { name: string; g?: number; ref?: string }, still = false) {
  const id = uid(); aendern(s => { (s.tagebuch[d] ??= []).push({ ...rundeWerte({ kcal: e.kcal, p: e.p, c: e.c, f: e.f }), id, slot, name: e.name, ...(e.g ? { g: e.g } : {}), ...(e.ref ? { ref: e.ref } : {}) }); });
  tick(); ton('tipp'); if (!still) toast(`${e.name} eingetragen`, { action: { label: 'Rückgängig', onClick: () => loeschen(d, id) } }); return id;
}
export function loeschen(d: string, id: string) { aendern(s => { s.tagebuch[d] = (s.tagebuch[d] ?? []).filter(x => x.id !== id); }); }
export function mehrereEintragen(d: string, slot: Slot, l: (Naehrwerte & { name: string; g?: number; ref?: string })[], name: string) { const ids = l.map(e => eintragen(d, slot, e, true)); toast(`${name} eingetragen`, { action: { label: 'Rückgängig', onClick: () => aendern(s => { s.tagebuch[d] = s.tagebuch[d].filter(x => !ids.includes(x.id)); }) } }); }
export const artikelMerken = (a: Artikel, mal = 0) => aendern((s, heute) => { const da = s.artikel[a.id]; s.artikel[a.id] = { ...a, n: (da?.n ?? 0) + mal, zuletzt: heute }; });
export const wasser = (d: string, ml: number) => { aendern(s => { s.wasser[d] = Math.max(0, Math.min(15000, (s.wasser[d] ?? 0) + ml)); }); tick(); ton('tipp'); };
/* Ohne Angabe wird weitergeschaltet: leer, ohne Zucker, Zucker gegessen, leer */
export function zucker(d: string, w?: 'frei' | 'doch') { aendern(s => { const alt = s.zucker[d], neu = w ? (alt === w ? undefined : w) : alt === undefined ? 'frei' : alt === 'frei' ? 'doch' : undefined; if (neu) s.zucker[d] = neu; else delete s.zucker[d]; }); tick(); ton('tipp'); }
export function creatin() { const an = aendern((s, heute) => { if (s.creatin[heute]) delete s.creatin[heute]; else s.creatin[heute] = true; return !!s.creatin[heute]; }); tick(); if (an) ton('satz'); }
export const gewicht = (kg: number, d: string) => aendern(s => { const e = s.gewichte.find(x => x.d === d); if (e) e.kg = kg; else { s.gewichte.push({ d, kg }); s.gewichte.sort((a, b) => (a.d < b.d ? -1 : 1)); } });

/* ---------- Küche ---------- */
export function aufZettel(id: string, n: number) { aendern(s => { const p = s.plan.find(x => x.r === id && x.st === 'liste'); if (p) p.n = n; else s.plan.push({ id: uid(), r: id, n, st: 'liste' }); }); tick(); ton('tipp'); }
export const planPortion = (id: string, o: number) => aendern(s => { const p = s.plan.find(x => x.id === id); if (!p) return; p.n = Math.min(4, p.n + o); if (p.n < 1) s.plan = s.plan.filter(x => x.id !== id); });
export const abhaken = (k: string) => { aendern((s, heute) => abhakenIm(s, k, heute)); tick(); ton('tipp'); };
export function gekocht(id: string, n: number) { const r = rezeptVon(id)!; aendern((s, heute) => gekochtIm(s, r, n, heute)); uhrWeg('korb'); uhrWeg('wenden'); ton('fertig'); schliessen(); toast(`${n} ${n === 1 ? 'Box steht' : 'Boxen stehen'} im Kühlschrank`); }
export function boxEssen(id: string, slot: Slot) { const { s, heute } = useForm.getState(), b = s.boxen.find(x => x.id === id), r = b && rezeptVon(b.r); if (!b || !r) return; eintragen(heute, slot, { name: r.name, ...naehrwert(r) }); boxWeg(id); }
export const boxWeg = (id: string) => aendern(s => { const b = s.boxen.find(x => x.id === id); if (b && --b.n < 1) s.boxen = s.boxen.filter(x => x.id !== id); });

/* ---------- Apple Health über Kurzbefehle: ?steps=8500&weight=90.5 ---------- */
export function ausAdresse() {
  const p = new URLSearchParams(location.search); if (!p.has('weight') && !p.has('steps')) return; const w = parseFloat((p.get('weight') ?? '').replace(',', '.')), st = Math.round(parseFloat(p.get('steps') ?? ''));
  if (w > 35 && w < 300) gewicht(Math.round(w * 10) / 10, tag()); if (st > 0 && st < 150000) aendern((s, heute) => { s.schritte[heute] = st; }); history.replaceState(null, '', location.pathname + location.hash); toast('Werte aus Apple Health übernommen');
}
export const heuteDi = () => wochentag(useForm.getState().heute);
