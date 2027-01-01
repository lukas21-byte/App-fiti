/* Das Datenformat ist dasselbe wie in der ersten Version der App (localStorage "form_app_v5").
   So sind alle alten Einträge sofort da, und ein altes Backup lässt sich weiter laden. */
export const SLOTS = ['Frühstück', 'Mittag', 'Abend', 'Snacks'] as const;
export type Slot = (typeof SLOTS)[number];
export type FigurName = 'bro' | 'minh' | 'linh';
export type Markt = 'rewe' | 'edeka' | 'netto' | 'aldi' | 'lidl';

export interface Naehrwerte { kcal: number; p: number; c: number; f: number }
export interface Eintrag extends Naehrwerte { id: string; slot: Slot; name: string; g?: number; ref?: string }
export interface Artikel extends Naehrwerte { id: string; name: string; g: number; portion?: string; n?: number; zuletzt?: string; zucker?: number; code?: string; packung?: number }
export interface Satz { kg?: number; reps?: number; sek?: number; ok?: boolean }
export interface Mahlzeit { id: string; name: string; l: Omit<Eintrag, 'id' | 'slot'>[] }
export interface Ziele { kcal: number; p: number; c: number; f: number; wasser: number; schritte: number; kg: number }
export interface Profil { sex: 'm' | 'w' | 'x'; alltag: number; ziel: 'ab' | 'halten' | 'auf'; cm: number; alter: number; kg: number }
export interface Box { id: string; r: string; n: number; d: string }
export interface PlanRezept { id: string; r: string; n: number; st: 'liste' | 'bereit' }
export interface BuchZeile { id: string; d: string; markt: Markt; name: string; z?: string; packs?: number; pack?: number; preis?: number }
export interface Produkt extends Naehrwerte { code: string; name: string; pack: number; packText: string }

export interface Stand {
  ziel: Ziele; gewichte: { d: string; kg: number }[]; wasser: Record<string, number>; schritte: Record<string, number>;
  saetze: Record<string, Record<string, Satz[]>>; cardio: Record<string, boolean>; verlauf: Record<string, Record<string, Satz[]>>;
  workouts: Record<string, { di: number; vol?: number }>; alteTrainings: number; notizen: Record<string, string>; tausch: Record<string, boolean>;
  tagebuch: Record<string, Eintrag[]>; artikel: Record<string, Artikel>; boxen: Box[]; plan: PlanRezept[];
  wagen: Record<string, { buch: string; g: number }>; eigene: { id: string; name: string; ok: boolean; buch?: string }[];
  zucker: Record<string, 'frei' | 'doch'>; figur: FigurName; abschluss: Record<string, boolean>; creatin: Record<string, boolean>; creatinAn: boolean; creatinTag: string;
  profil: Profil | null; startKg: Record<string, number>; warm: Record<string, boolean>; mahlzeiten: Mahlzeit[]; buch: BuchZeile[]; vorrat: Record<string, number>;
  produkte: Record<string, Produkt>; preise: Record<string, number>; markt: Markt; bio: boolean; zitatTag: string; pause: boolean; health: string;
  /* seit Version 6 */
  tonAus?: boolean; look?: 'system' | 'hell' | 'dunkel'; level?: number;
}

export interface Uebung {
  id: string; name: string; alt: string; area: string; tip: string; sets?: number; reps?: string; repMin?: number; repMax?: number;
  restSec?: number; defaultKg?: number; mode?: 'time' | 'cardio'; secTarget?: number; targetMin?: number;
}
export interface Plantag {
  idx: number; short: string; label: string; shortTitle: string; type: 'strength' | 'cardio' | 'steps' | 'rest' | 'outdoor';
  duration: string; location: string; note: string; exercises?: Uebung[]; targetMin?: number; targetSteps?: number;
}
export interface Zutat extends Naehrwerte { id: string; name: string; marke: string; gang: string; pack: number; packText: string; form: string; farbe: string }
export interface KorbSeite { t: number; m: number; i: Record<string, number>; s?: string }
export interface Rezept { id: string; name: string; farbe: string; tags: string; k1: KorbSeite; k2: KorbSeite; dazu: Record<string, number>; schritte: string[] }
export interface MensaGericht extends Naehrwerte { id: string; name: string; extra: boolean; unsicher?: boolean }
export interface MensaTag { l?: string; n: string; b?: string[] }
export interface MensaDaten { stand?: string; tage: Record<string, MensaTag[]> }
