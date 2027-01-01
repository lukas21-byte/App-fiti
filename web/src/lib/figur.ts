import { boxRest, rezeptVon } from './kueche';
import { mehrzahl } from './format';
import { fortschritt, istGym, PLAN, titelVon, trainings, uebungenVon } from './training';
import { datum, wochentag } from './datum';
import type { FigurName, MensaDaten, Stand } from './typen';
import type { Blatt } from './ui';

interface Figur { name: string; dein: string; kilo: [number, number]; w?: boolean; ruf?: [string, string][] }
/* ruf = Zuruf auf Vietnamesisch mit Übersetzung */
export const FIGUREN: Record<FigurName, Figur> = {
  bro: { name: 'Bro', dein: 'Dein Bro', kilo: [205, 83] },
  minh: { name: 'Minh', dein: 'Minh', kilo: [205, 74], ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] },
  linh: { name: 'Linh', dein: 'Linh', w: true, kilo: [165, 58], ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] }
};
export const broKilo = (n: number, f: FigurName) => { const [a, b] = FIGUREN[f].kilo; return Math.round(a - (a - b) * Math.min(1, n / 100)); };

/* Zehn Level. Jedes bringt ein neues Teil für die Halle und eine neue Wandfarbe (Farbton in Grad). */
export type Sammelstueck = 'pizza' | 'ball' | 'uhr' | 'kasten' | 'kugel' | 'sack' | 'bank' | 'langhantel' | 'ringe' | 'pokal';
export interface Level { ab: number; titel: string; text: string; textW?: string; titelW?: string; ding: Sammelstueck; dingName: string; ton: number }
export const LEVEL: Level[] = [
  { ab: 0, titel: 'Der Feldsack', titelW: 'Ganz am Anfang', text: 'Er schwitzt schon beim Schuhebinden. Hol ihn da raus.', textW: 'Sie schwitzt schon beim Schuhebinden. Hol sie da raus.', ding: 'pizza', dingName: 'Letzte Pizza', ton: 255 },
  { ab: 3, titel: 'Treppen gehen wieder', text: 'Zweiter Stock ohne Pause. Fast.', ding: 'ball', dingName: 'Basketball', ton: 222 },
  { ab: 8, titel: 'Ein Loch enger', text: 'Der Gürtel merkt es zuerst.', ding: 'uhr', dingName: 'Stoppuhr', ton: 190 },
  { ab: 15, titel: 'Stammgast', text: 'Am Tresen grüßen sie ihn mit Namen.', textW: 'Am Tresen grüßen sie sie mit Namen.', ding: 'kasten', dingName: 'Turnkasten', ton: 160 },
  { ab: 25, titel: 'Hantel in der Hand', text: 'Und er lässt sie nicht mehr fallen.', textW: 'Und sie lässt sie nicht mehr fallen.', ding: 'kugel', dingName: 'Kugelhanteln', ton: 138 },
  { ab: 40, titel: 'Das Shirt passt', text: 'Der Bauch bleibt endlich drin.', ding: 'sack', dingName: 'Boxsack', ton: 285 },
  { ab: 55, titel: 'Kanten in Sicht', text: 'Jemand hat nach seinem Plan gefragt.', textW: 'Jemand hat nach ihrem Plan gefragt.', ding: 'bank', dingName: 'Hantelbank', ton: 312 },
  { ab: 70, titel: 'Breites Kreuz', text: 'Türen werden langsam zum Thema.', ding: 'langhantel', dingName: 'Langhantel', ton: 342 },
  { ab: 85, titel: 'Fast fertig', text: 'Montag ist sein Lieblingstag.', textW: 'Montag ist ihr Lieblingstag.', ding: 'ringe', dingName: 'Turnringe', ton: 205 },
  { ab: 100, titel: 'Die Maschine', text: 'Hundert Trainings. Kein einziges geschenkt.', ding: 'pokal', dingName: 'Pokal', ton: 85 }
];
export const levelIndex = (n: number) => LEVEL.findLastIndex(l => n >= l.ab);
export function levelVon(n: number, f: FigurName) { const i = levelIndex(n), l = LEVEL[i], w = FIGUREN[f].w; return { ...l, i, titel: (w && l.titelW) || l.titel, text: (w && l.textW) || l.text, nach: LEVEL[i + 1] as Level | undefined }; }

const SPRUECHE = {
  anfang: ['Ey, nicht kitzeln!', 'Das ist alles Speicher.', 'Ich war gerade erst sitzen.', 'Heute Gym? Echt jetzt?', 'Die Pizza war schon auf.', 'Mein Bauch hat Nachhall.'],
  mitte: ['Merkst du das? Weniger Wackeln.', 'Die Hose rutscht. Geil.', 'Ein Satz geht noch.', 'Ich hab heute Treppe genommen.', 'Wo ist eigentlich die Pizza hin?'],
  ende: ['Fass mal an. Beton.', 'Aufwärmen? Ich bin warm.', 'Ich passe in meine alte Jeans.', 'Wer hat hier die Hanteln leicht gemacht?'],
  fertig: ['Für heute sind wir durch.', 'Duschen wäre jetzt gut.', 'Morgen spür ich das.']
};
export function spruch(s: Stand, heute: string, vorher?: string) { const n = trainings(s), l = SPRUECHE[s.workouts[heute] ? 'fertig' : n < 15 ? 'anfang' : n < 60 ? 'mitte' : 'ende'].filter(x => x !== vorher); return l[Math.floor(Math.random() * l.length)]; }

/* Was gerade am wichtigsten ist, sagt die Figur. Antippen führt direkt hin. */
export interface Hinweis { text: string; auf?: Blatt; tab?: 'training' | 'kueche' | 'essen' }
export function hinweis(s: Stand, heute: string, mensa: MensaDaten, stunde: number): Hinweis {
  const di = wochentag(heute), p = PLAN[di], f = fortschritt(s, di, heute), fertig = !!s.workouts[heute], n = trainings(s), l = levelVon(n, s.figur), m = mensa.tage[heute];
  const box = s.boxen.find(b => boxRest(b, heute) === 0); if (box) return { text: `Die Box „${rezeptVon(box.r)?.name}“ muss heute weg.`, auf: { art: 'box', id: box.id } };
  if (stunde >= 20 && !s.abschluss[heute]) return { text: 'Kurz den Tag abschließen?', auf: { art: 'abschluss' } };
  if (stunde >= 10 && stunde < 14 && m?.length && !(s.tagebuch[heute] ?? []).some(e => e.slot === 'Mittag')) return { text: `Mensa heute: ${m[0].n}.`, auf: { art: 'mensa' } };
  if (fertig) return { text: l.nach ? `Stark. Noch ${l.nach.ab - n} bis „${l.nach.titel}“.` : 'Mehr geht nicht. Jetzt halten.' };
  if (istGym(di) && f.ok) return { text: `Noch ${mehrzahl(f.n - f.ok, 'Satz', 'Sätze')}. Komm, das ziehen wir durch.`, tab: 'training' };
  if (!s.profil) return { text: 'Sag mir Größe und Gewicht, dann rechne ich dir eigene Ziele aus.', auf: { art: 'ziele' } };
  if (istGym(di)) return { text: n === 0 ? 'Erstes Training heute. Ich bin dabei.' : p.type === 'cardio' ? 'Heute Ausdauer. Ich komm ins Schwitzen.' : `Heute ${titelVon(p)}. ${uebungenVon(di).length} Übungen, dann ist Ruhe.`, tab: 'training' };
  if (p.type === 'steps') return { text: 'Heute nur laufen. Treppe statt Aufzug?' };
  if (!s.boxen.length && !s.plan.length) return { text: `${datum(heute, 'EEEE')} ist Kochtag. Was gibt es?`, tab: 'kueche' };
  return { text: 'Heute wächst der Muskel. Chill.' };
}
