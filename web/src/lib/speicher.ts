'use client';
import { produce } from 'immer';
import { create } from 'zustand';
import { tag } from './datum';
import { pfad, uid } from './format';
import type { Eintrag, MensaDaten, Slot, Stand } from './typen';

export const KEY = 'form_app_v5', KEY_V4 = 'form_app_v4_state';

export function leer(): Stand {
  return {
    ziel: { kcal: 2100, p: 150, c: 200, f: 65, wasser: 3000, schritte: 10000, kg: 73 }, gewichte: [], wasser: {}, schritte: {}, saetze: {}, cardio: {}, verlauf: {}, workouts: {}, alteTrainings: 0, notizen: {}, tausch: {},
    tagebuch: {}, artikel: {}, boxen: [], plan: [], wagen: {}, eigene: [], zucker: {}, figur: 'bro', abschluss: {}, creatin: {}, creatinAn: true, creatinTag: '', profil: null, startKg: {}, warm: {}, mahlzeiten: [], buch: [],
    vorrat: {}, produkte: {}, preise: {}, markt: 'rewe', bio: false, zitatTag: '', pause: true, health: ''
  };
}
const istObjekt = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
/* Liest gespeicherte Daten oder ein Backup. Felder mit falschem Typ werden durch den Standard ersetzt, statt die App abstürzen zu lassen. */
export function einlesen(roh: unknown): Stand | null {
  if (!istObjekt(roh) || !istObjekt(roh.ziel) || !istObjekt(roh.tagebuch)) return null; const d = leer(), o: Record<string, unknown> = { ...d };
  for (const [k, v] of Object.entries(roh)) { const s = (d as unknown as Record<string, unknown>)[k]; if (s === undefined || k === 'profil' ? true : Array.isArray(s) ? Array.isArray(v) : istObjekt(s) ? istObjekt(v) : typeof s === typeof v) o[k] = v; }
  const ziel = { ...d.ziel }; for (const k of Object.keys(ziel) as (keyof typeof ziel)[]) { const v = Number(roh.ziel[k]); if (isFinite(v) && v > 0) ziel[k] = v; } o.ziel = ziel; if (o.profil !== null && !istObjekt(o.profil)) o.profil = null;
  for (const [t, l] of Object.entries(o.tagebuch as Record<string, unknown>)) if (!Array.isArray(l)) delete (o.tagebuch as Record<string, unknown>)[t];
  return o as unknown as Stand;
}
/* Daten aus der allerersten HTML-Version */
function ausV4(a: Record<string, never>): Stand {
  const d = leer(), r = a as Record<string, never> & { weights?: { date: string; kg: number }[]; diary?: Record<string, Record<string, { name: string; kcal: number; p: number; c: number; f: number }[]>> };
  d.gewichte = (r.weights ?? []).filter(w => /^\d{4}-/.test(w.date)).map(w => ({ d: w.date, kg: w.kg })); d.alteTrainings = r.workoutsCompleted ?? 0; d.schritte = r.stepsByDate ?? {}; d.wasser = r.waterByDate ?? {}; d.notizen = r.notes ?? {};
  Object.assign(d.ziel, { kcal: r.kcalTarget ?? 2100, p: r.proteinTarget ?? 150, kg: r.goalWeight ?? 73 }); const sl: Record<string, Slot> = { fruehstueck: 'Frühstück', mittag: 'Mittag', abend: 'Abend', snacks: 'Snacks' };
  Object.entries(r.diary ?? {}).forEach(([k, v]) => { d.tagebuch[k] = Object.entries(sl).flatMap(([s, n]) => (v[s] ?? []).map((x): Eintrag => ({ id: uid(), slot: n, name: x.name, kcal: +x.kcal || 0, p: +x.p || 0, c: +x.c || 0, f: +x.f || 0 }))); });
  return d;
}
let stand: string | null = null; /* zuletzt gelesener oder geschriebener Text */
export function laden(): Stand {
  try { const r = localStorage.getItem(KEY); stand = r; if (r) { const s = einlesen(JSON.parse(r)); if (s) return s; localStorage.setItem(KEY + '_defekt', r); } } catch {}
  try { const a = localStorage.getItem(KEY_V4); if (a) return ausV4(JSON.parse(a)); } catch {}
  return leer();
}

interface Laden { s: Stand; heute: string; bereit: boolean; mensa: MensaDaten; speicherFehler: boolean }
export const useForm = create<Laden>()(() => ({ s: leer(), heute: '2000-01-01', bereit: false, mensa: { tage: {} }, speicherFehler: false }));
export const stand_ = () => useForm.getState();

let uhr: ReturnType<typeof setTimeout> | undefined;
export function schreiben() { clearTimeout(uhr); uhr = undefined; try { const r = JSON.stringify(useForm.getState().s); localStorage.setItem(KEY, r); stand = r; if (useForm.getState().speicherFehler) useForm.setState({ speicherFehler: false }); } catch { useForm.setState({ speicherFehler: true }); } }
/* Die einzige Stelle, an der sich Daten ändern. f bekommt einen Entwurf und darf ihn direkt verändern. */
export function aendern<T>(f: (s: Stand, heute: string) => T): T {
  abgleichen(); let r!: T; const { s, heute } = useForm.getState(), neu = produce(s, d => { r = f(d as Stand, heute); });
  if (neu !== s) { useForm.setState({ s: neu }); clearTimeout(uhr); uhr = setTimeout(schreiben, 80); } return r;
}
export function ersetzen(s: Stand) { useForm.setState({ s }); schreiben(); }
/* Hat ein anderes Fenster gespeichert? Dann dessen Stand übernehmen, statt ihn zu überschreiben. */
export function abgleichen() { if (uhr) return; try { const r = localStorage.getItem(KEY); if (r && r !== stand) { stand = r; const s = einlesen(JSON.parse(r)); if (s) useForm.setState({ s }); } } catch {} }
/* Neuer Tag? Die App bleibt auf dem Handy oft über Nacht offen. Gibt true zurück, wenn der Tag gewechselt hat. */
export function tagPruefen() { const t = tag(); if (t === useForm.getState().heute) return false; useForm.setState({ heute: t }); return true; }

export function starten() {
  const s = laden(); useForm.setState({ s, heute: tag(), bereit: true });
  const sichern = () => { if (uhr) schreiben(); }; window.addEventListener('pagehide', sichern); document.addEventListener('visibilitychange', () => { if (document.hidden) sichern(); else { abgleichen(); tagPruefen(); } });
  window.addEventListener('storage', e => { if (e.key === KEY) abgleichen(); }); window.addEventListener('pageshow', () => { abgleichen(); tagPruefen(); }); setInterval(() => { if (!document.hidden) tagPruefen(); }, 20000);
  navigator.storage?.persist?.().catch(() => {});
  fetch(pfad('data/mensa.json')).then(r => (r.ok ? r.json() : null)).then((m: MensaDaten | null) => { if (m?.tage) useForm.setState({ mensa: m }); }).catch(() => {});
}
