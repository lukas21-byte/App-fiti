import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mindestGewicht, suche, GRUNDSTOCK, slotJetzt, suessHeute, summe, trend, zieleRechnen, zuckerRekord, zuckerSerie } from '@/lib/essen';
import { levelVon, LEVEL } from '@/lib/figur';
import { num, zahl } from '@/lib/format';
import { abhaken, boxRest, einkaufFertig, gekocht, liste, naehrwert, rezeptVon, zutatenVon } from '@/lib/kueche';
import { mensaSchaetzung } from '@/lib/mensa';
import { lesen } from '@/lib/off';
import { abgleichen, aendern, einlesen, KEY, laden, leer, schreiben, tagPruefen, useForm } from '@/lib/speicher';
import { einRM, exFinden, fortschritt, PLAN, rekord, saetzeVon, steigern, trainingPruefen, trainings, uebungenVon, verlaufSchreiben, wochenSerie } from '@/lib/training';

const HEUTE = '2027-01-04', speicher = new Map<string, string>(); /* ein Montag */
vi.stubGlobal('localStorage', { getItem: (k: string) => speicher.get(k) ?? null, setItem: (k: string, v: string) => void speicher.set(k, v), removeItem: (k: string) => void speicher.delete(k) });
beforeEach(() => { speicher.clear(); useForm.setState({ s: leer(), heute: HEUTE, bereit: true }); });
const press = exFinden('brustpresse')!;

describe('Daten lesen', () => {
  it('nimmt alte Daten und Backups unverändert', () => { const s = { ...leer(), alteTrainings: 7, tagebuch: { [HEUTE]: [{ id: 'a', slot: 'Mittag', name: 'Skyr', kcal: 158, p: 27, c: 10, f: 1 }] } }; expect(einlesen(JSON.parse(JSON.stringify(s)))).toEqual(s); });
  it('ergänzt fehlende Felder und repariert kaputte', () => { const s = einlesen({ ziel: { kcal: 'viel', p: 160 }, tagebuch: { x: 'kaputt' }, gewichte: 'nein', figur: 'linh' })!; expect(s.ziel.kcal).toBe(2100); expect(s.ziel.p).toBe(160); expect(s.gewichte).toEqual([]); expect(s.tagebuch).toEqual({}); expect(s.figur).toBe('linh'); });
  it('lehnt fremde Dateien ab', () => { for (const x of [null, [], 'text', {}, { ziel: {} }]) expect(einlesen(x)).toBeNull(); });
  it('hebt unlesbare Daten auf, statt sie zu überschreiben', () => { speicher.set(KEY, '{"ziel":1}'); expect(laden()).toEqual(leer()); expect(speicher.get(KEY + '_defekt')).toBe('{"ziel":1}'); });
  it('liest Zahlen, wie man sie tippt', () => { expect([num('1.250,5'), num('42.5'), num('42,5'), num(' 80 '), num('abc'), num('-5'), num('')]).toEqual([1250.5, 42.5, 42.5, 80, 0, 0, 0]); expect(zahl(1234.5, 1)).toBe('1.234,5'); });
});
describe('Speichern', () => {
  it('überschreibt nichts, was ein anderes Fenster gespeichert hat', () => { aendern(s => { s.wasser[HEUTE] = 250; }); schreiben(); const b = JSON.parse(speicher.get(KEY)!); b.wasser[HEUTE] = 750; speicher.set(KEY, JSON.stringify(b)); aendern(s => { s.schritte[HEUTE] = 5000; }); const s = useForm.getState().s; expect(s.wasser[HEUTE]).toBe(750); expect(s.schritte[HEUTE]).toBe(5000); schreiben(); abgleichen(); expect(useForm.getState().s.wasser[HEUTE]).toBe(750); });
  it('merkt, wenn über Nacht ein neuer Tag begonnen hat', () => { vi.useFakeTimers({ now: new Date('2027-01-05T00:10:00') }); expect(tagPruefen()).toBe(true); expect(useForm.getState().heute).toBe('2027-01-05'); expect(tagPruefen()).toBe(false); vi.useRealTimers(); });
});
describe('Training', () => {
  const alles = (s: ReturnType<typeof leer>, di: number, ohne = 0) => { uebungenVon(di).forEach(ex => { if (ex.mode === 'cardio') s.cardio[`${HEUTE}_${di}_${ex.id}`] = true; else { (s.saetze[`${HEUTE}_${di}`] ??= {})[ex.id] = saetzeVon(s, di, ex, HEUTE).map(x => ({ ...x, ok: true })); verlaufSchreiben(s, di, ex, HEUTE); } }); if (ohne) s.saetze[`${HEUTE}_${di}`].brustpresse[0].ok = false; };
  it('zählt nur, wenn wirklich jeder Satz geschafft ist, und nur einmal am Tag', () => { const s = leer(); alles(s, 0, 1); expect(trainingPruefen(s, 0, HEUTE)).toBe(false); expect(trainings(s)).toBe(0); alles(s, 0); expect(trainingPruefen(s, 0, HEUTE)).toBe(true); expect(trainingPruefen(s, 0, HEUTE)).toBe(false); expect(trainings(s)).toBe(1); const f = fortschritt(s, 0, HEUTE); expect(f.ok).toBe(f.n); });
  it('nimmt das Training zurück, wenn ein Haken wieder wegkommt', () => { const s = leer(); alles(s, 0); trainingPruefen(s, 0, HEUTE); s.saetze[`${HEUTE}_0`].brustpresse[0].ok = false; trainingPruefen(s, 0, HEUTE); expect(trainings(s)).toBe(0); });
  it('schlägt die Werte vom letzten Mal vor', () => { const s = leer(); s.verlauf.brustpresse = { '2026-12-28': [{ kg: 40, reps: 10 }, { kg: 40, reps: 9 }, { kg: 37.5, reps: 8 }] }; expect(saetzeVon(s, 0, press, HEUTE).map(x => [x.kg, x.reps])).toEqual([[40, 10], [40, 9], [37.5, 8]]); });
  it('erhöht um 2,5 kg, wenn überall das obere Ziel geschafft war', () => { const s = leer(); s.verlauf.brustpresse = { '2026-12-28': Array(3).fill({ kg: 40, reps: 12 }) }; expect(steigern(s, press, HEUTE)).toBe(true); expect(saetzeVon(s, 0, press, HEUTE)[0]).toMatchObject({ kg: 42.5, reps: 8 }); });
  it('erkennt einen Rekord am geschätzten Maximalgewicht', () => { const s = leer(); s.verlauf.brustpresse = { '2026-12-28': [{ kg: 40, reps: 10 }] }; expect(rekord(s, press, { kg: 42.5, reps: 10 }, HEUTE)).toBe(true); expect(rekord(s, press, { kg: 42.5, reps: 5 }, HEUTE)).toBe(false); expect(einRM({ kg: 60, reps: 30 })).toBe(120); });
  it('hält die Alternative getrennt vom Gerät', () => { const s = leer(); s.verlauf.brustpresse = { '2026-12-28': [{ kg: 60, reps: 10 }] }; s.tausch.brustpresse = true; expect(saetzeVon(s, 0, press, HEUTE)[0].kg).not.toBe(60); });
  it('zählt Wochen mit mindestens drei Trainings', () => { const s = leer(); for (const d of ['2026-12-21', '2026-12-22', '2026-12-24', '2026-12-28', '2026-12-29', '2026-12-31']) s.workouts[d] = { di: 0 }; expect(wochenSerie(s, HEUTE)).toBe(2); delete s.workouts['2026-12-29']; expect(wochenSerie(s, HEUTE)).toBe(0); });
  it('hat für jeden Wochentag einen Plan', () => { expect(PLAN).toHaveLength(7); expect(uebungenVon(3)[0].targetMin).toBeGreaterThan(0); });
  it('hat Level ohne Lücken bis 100', () => { expect(LEVEL.map(l => l.ab)).toEqual([0, 3, 8, 15, 25, 40, 55, 70, 85, 100]); expect(levelVon(14, 'bro').titel).toBe('Ein Loch enger'); expect(levelVon(15, 'bro').titel).toBe('Stammgast'); expect(levelVon(250, 'linh').nach).toBeUndefined(); });
});
describe('Essen', () => {
  it('findet Lebensmittel trotz Tippfehler', () => { expect(suche(GRUNDSTOCK, 'skyr')[0].name).toMatch(/Skyr/); expect(suche(GRUNDSTOCK, 'banae')[0].name).toMatch(/Banane/); expect(suche(GRUNDSTOCK, 'xqzz')).toEqual([]); });
  it('addiert den Tag', () => { const s = leer(); s.tagebuch[HEUTE] = [{ id: '1', slot: 'Mittag', name: 'A', kcal: 500, p: 30, c: 50, f: 10 }, { id: '2', slot: 'Abend', name: 'B', kcal: 300, p: 20, c: 20, f: 5 }]; expect(summe(s, HEUTE)).toEqual({ kcal: 800, p: 50, c: 70, f: 15 }); });
  it('ordnet die Uhrzeit der richtigen Mahlzeit zu', () => expect([8, 12, 16, 19, 23].map(slotJetzt)).toEqual(['Frühstück', 'Mittag', 'Snacks', 'Abend', 'Snacks']));
  it('zählt die zuckerfreie Serie, auch wenn heute noch offen ist', () => { const s = leer(); for (const d of ['2027-01-01', '2027-01-02', '2027-01-03']) s.zucker[d] = 'frei'; expect(zuckerSerie(s, HEUTE)).toBe(3); s.zucker[HEUTE] = 'doch'; expect(zuckerSerie(s, HEUTE)).toBe(0); expect(zuckerRekord(s)).toBe(3); });
  it('weist auf Süßes im Tagebuch hin, aber nicht auf Zero', () => { const s = leer(); s.tagebuch[HEUTE] = [{ id: '1', slot: 'Snacks', name: 'Cola Zero', kcal: 1, p: 0, c: 0, f: 0 }, { id: '2', slot: 'Snacks', name: 'Schokoriegel', kcal: 250, p: 3, c: 30, f: 12 }]; expect(suessHeute(s, HEUTE)).toEqual(['Schokoriegel']); });
  it('schlägt Minderjährigen und Leichten kein Abnehmen vor und nie unter 1.500 kcal', () => { const p = { sex: 'm', alltag: 1.4, ziel: 'ab', cm: 180, alter: 17, kg: 80 } as const; expect(zieleRechnen(p).sperre).toBe(true); expect(zieleRechnen({ ...p, alter: 25, kg: 60 }).sperre).toBe(true); expect(zieleRechnen({ ...p, sex: 'w', alter: 60, cm: 150, kg: 50 }).kcal).toBeGreaterThanOrEqual(1500); expect(mindestGewicht(180)).toBe(60); });
  it('glättet das Gewicht', () => { const s = leer(); s.gewichte = [{ d: '2027-01-01', kg: 90 }, { d: '2027-01-02', kg: 88 }]; expect(trend(s)[1].t).toBe(89.5); });
  it('schätzt Mensa-Gerichte nach dem Hauptwort', () => { expect(mensaSchaetzung('Seelachsfilet in Knusperpanade')?.name).toMatch(/Seelachsfilet/); expect(mensaSchaetzung('Spaghetti Bolognaise')?.name).toMatch(/Bolognese/); expect(mensaSchaetzung('Zzz')).toBeNull(); });
  it('prüft Antworten der Produktdatenbank', () => { expect(lesen({ code: 123, product_name: 'Skyr', brands: 'Arla, X', nutriments: { 'energy-kcal_100g': '63', proteins_100g: 11, sugars_100g: 4 } })).toMatchObject({ id: 'b:123', name: 'Arla Skyr', kcal: 63, p: 11, zucker: 4, g: 100 }); expect(lesen({ code: '1', product_name: 'Ohne Werte' })).toBeNull(); expect(lesen({ code: '1', product_name: 'X', nutriments: { 'energy-kcal_100g': 99999 } })).toBeNull(); expect(lesen('Unsinn')).toBeNull(); });
});
describe('Küche', () => {
  const r = rezeptVon('teriyaki')!;
  it('rechnet Packungen aus und merkt sich den Einkauf', () => { const s = leer(); s.plan = [{ id: 'p', r: 'teriyaki', n: 3, st: 'liste' }]; const z = liste(s).find(x => x.k === 'haehnchen')!; expect(z.packs).toBe(Math.max(1, Math.ceil(zutatenVon(r).haehnchen * 3 / 400 - .1))); abhaken(s, 'haehnchen', HEUTE); expect(s.vorrat.haehnchen).toBe(z.packs * 400); expect(s.buch).toHaveLength(1); abhaken(s, 'haehnchen', HEUTE); expect(s.vorrat.haehnchen).toBeUndefined(); expect(s.buch).toHaveLength(0); });
  it('zieht beim Kochen ab und stellt Boxen in den Kühlschrank', () => { const s = leer(); s.plan = [{ id: 'p', r: 'teriyaki', n: 2, st: 'liste' }]; liste(s).forEach(z => abhaken(s, z.k, HEUTE)); einkaufFertig(s); expect(s.plan[0].st).toBe('bereit'); const vor = s.vorrat.haehnchen; gekocht(s, r, 2, HEUTE); expect(s.vorrat.haehnchen ?? 0).toBe(vor - zutatenVon(r).haehnchen * 2); expect(s.boxen[0]).toMatchObject({ r: 'teriyaki', n: 2 }); expect(boxRest(s.boxen[0], '2027-01-07')).toBe(0); expect(s.plan).toHaveLength(0); });
  it('lässt Nicht-Gekauftes auf dem Zettel', () => { const s = leer(); s.plan = [{ id: 'p', r: 'teriyaki', n: 1, st: 'liste' }]; abhaken(s, 'haehnchen', HEUTE); einkaufFertig(s); expect(s.eigene.length).toBeGreaterThan(0); });
  it('hat plausible Nährwerte', () => expect(naehrwert(r).kcal).toBeGreaterThan(300));
});
