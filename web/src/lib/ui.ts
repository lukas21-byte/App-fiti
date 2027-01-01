'use client';
import { create } from 'zustand';
import type { Artikel, MensaGericht, Slot } from './typen';

export const TABS = ['heute', 'training', 'essen', 'kueche', 'bro'] as const;
export type Tab = (typeof TABS)[number];
/* Alles, was sich von unten öffnet. Liegt als Stapel übereinander, der Zurück-Pfeil nimmt das oberste weg. */
export type Blatt =
  | { art: 'suche'; slot: Slot } | { art: 'portion'; artikel: Artikel; slot: Slot; eintrag?: { id: string; g: number } } | { art: 'eintrag'; id: string } | { art: 'nurKcal'; slot: Slot } | { art: 'eigen'; name?: string; code?: string; slot: Slot }
  | { art: 'mahlMerken'; slot: Slot } | { art: 'scan'; slot?: Slot; zutat?: string } | { art: 'mensa' } | { art: 'teller'; name: string; gericht: MensaGericht; beilagen: string[] }
  | { art: 'rezept'; id: string; n?: number } | { art: 'box'; id: string } | { art: 'ware'; k: string } | { art: 'uebung'; id: string; di: number } | { art: 'verlauf' } | { art: 'zucker' } | { art: 'schritte' } | { art: 'wiegen' } | { art: 'ziele' } | { art: 'einstellungen' } | { art: 'abschluss' } | { art: 'level'; i: number };
export interface Uhr { id: 'pause' | 'halten' | 'cardio' | 'korb' | 'wenden'; name: string; ende: number; dauer: number; dann?: { art: 'cardio' | 'satz'; di: number; ex: string; i?: number } }
interface UI { tab: Tab; essenTag: string; plantag: number | null; kueche: 'rezepte' | 'einkauf' | 'vorrat'; stapel: Blatt[]; letztes: Blatt | null; q: string; spieler: { di: number; ex: string } | null; spielerZuletzt: { di: number; ex: string } | null; feier: { n: number; vol: number; saetze: number } | null; uhren: Uhr[]; start: boolean }
export const useUI = create<UI>()(() => ({ tab: 'heute', essenTag: '', plantag: null, kueche: 'rezepte', stapel: [], letztes: null, q: '', spieler: null, spielerZuletzt: null, feier: null, uhren: [], start: false }));

/* Die Trainingsansicht behält ihren Inhalt, während sie nach unten gleitet */
useUI.subscribe((u, v) => { if (u.spieler && u.spieler !== v.spieler) useUI.setState({ spielerZuletzt: u.spieler }); });
const rollen = new Map<Tab, number>();
export function geheZu(tab: Tab, mehr: Partial<UI> = {}) {
  const alt = useUI.getState().tab; rollen.set(alt, window.scrollY); useUI.setState({ tab, stapel: [], q: '', ...mehr }); history.replaceState(null, '', tab === 'heute' ? location.pathname : '#' + tab);
  requestAnimationFrame(() => window.scrollTo(0, alt === tab ? 0 : rollen.get(tab) ?? 0));
}
/* letztes bleibt stehen, solange das Sheet nach unten gleitet, damit der Inhalt nicht wegspringt */
export const oeffne = (b: Blatt) => useUI.setState(u => ({ stapel: [...u.stapel, b], letztes: b, ...(u.stapel.length ? {} : { q: '' }) }));
export const tausche = (b: Blatt) => useUI.setState(u => ({ stapel: [...u.stapel.slice(0, -1), b], letztes: b }));
export const zurueck = () => useUI.setState(u => ({ stapel: u.stapel.slice(0, -1), letztes: u.stapel[u.stapel.length - 2] ?? u.letztes }));
export const schliessen = () => useUI.setState({ stapel: [] });

/* Uhren überleben auch, wenn das iPhone die App im Hintergrund beendet */
const UKEY = 'form_uhren';
const merken = () => { try { localStorage.setItem(UKEY, JSON.stringify(useUI.getState().uhren)); } catch {} };
export function uhrStart(u: Omit<Uhr, 'ende' | 'dauer'>, sek: number) { useUI.setState(s => ({ uhren: [...s.uhren.filter(x => x.id !== u.id), { ...u, dauer: sek, ende: Date.now() + sek * 1000 }] })); merken(); }
export function uhrWeg(id: Uhr['id']) { useUI.setState(s => ({ uhren: s.uhren.filter(x => x.id !== id) })); merken(); }
export function uhrPlus(id: Uhr['id'], sek: number) { useUI.setState(s => ({ uhren: s.uhren.map(x => (x.id === id ? { ...x, ende: Math.max(Date.now() + 1000, x.ende + sek * 1000), dauer: Math.max(5, x.dauer + sek) } : x)) })); merken(); }
export function uhrenLaden() { try { const l = JSON.parse(localStorage.getItem(UKEY) ?? '[]') as Uhr[]; if (Array.isArray(l)) useUI.setState({ uhren: l.filter(u => typeof u?.ende === 'number' && u.ende > Date.now() - 36e5) }); } catch {} }
