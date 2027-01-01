import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...k: ClassValue[]) => twMerge(clsx(k));
export const BASIS = process.env.NEXT_PUBLIC_BASIS ?? '';
export const pfad = (p: string) => `${BASIS}/${p}`;
export const zahl = (n: number | undefined, k = 0) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: k });
export const euro = (n: number) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
/* "1.250,5" und "1250.5" werden beide richtig gelesen. Unsinn wird 0. */
export const num = (s: unknown) => { const n = parseFloat(String(s ?? '').trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
export const mehrzahl = (n: number, eins: string, viele: string) => `${zahl(n)} ${n === 1 ? eins : viele}`;
/* Immer derselbe Zufall für denselben Text, damit die Vorschläge den ganzen Tag gleich bleiben */
export function zufall(seed: string) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }
