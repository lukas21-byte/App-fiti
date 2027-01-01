'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, ScanBarcode, Search, Trash2, UtensilsCrossed } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm as useFormular } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { artikelMerken, eintragen, loeschen, mehrereEintragen } from '@/lib/aktionen';
import { datum, relativ } from '@/lib/datum';
import { fuerMenge, GRUNDSTOCK, letzteMahlzeit, norm, slotEintraege, suche } from '@/lib/essen';
import { cn, num, uid, zahl } from '@/lib/format';
import { MAERKTE, naehrwert, REZEPTE, rezeptVon, ZUTATEN } from '@/lib/kueche';
import { beilagenVon, mensaArchiv, mensaKcal, mensaSchaetzung, MENSA_BEILAGEN, MENSA_GERICHTE } from '@/lib/mensa';
import { offCode, offSuche } from '@/lib/off';
import { aendern, useForm } from '@/lib/speicher';
import { tick } from '@/lib/ton';
import { SLOTS, type Artikel, type MensaGericht, type MensaTag, type Slot } from '@/lib/typen';
import { oeffne, schliessen, tausche, useUI, zurueck } from '@/lib/ui';
import { Button } from '../ui/button';
import { Chip, Chips } from '../ui/wahl';
import { Leer, Werte } from '../ui/teile';

/* Eingetragen wird immer in den Tag, der gerade zu sehen ist */
export const useEssTag = () => { const heute = useForm(f => f.heute), { tab, essenTag } = useUI(); return tab === 'essen' && essenTag ? essenTag : heute; };
const Zeile = ({ titel, unter, wert, tun, neben }: { titel: string; unter?: string; wert: string; tun: () => void; neben?: React.ReactNode }) => <li className="flex items-center"><button type="button" onClick={tun} className="flex min-h-15 min-w-0 flex-1 items-center gap-3 py-2 text-left active:opacity-60"><span className="min-w-0 flex-1"><b className="block leading-tight font-semibold">{titel}</b>{unter && <span className="tab mt-0.5 block truncate text-[14px] text-leise">{unter}</span>}</span><span className="tab shrink-0 font-halle text-[18px]">{wert}</span></button>{neben}</li>;
const Gruppe = ({ titel, children }: { titel: string; children: React.ReactNode[] }) => children.length ? <section className="mt-5 first:mt-1"><h3 className="text-[15px] text-leise">{titel}</h3><ul className="zeilen">{children}</ul></section> : null;
const portion = (a: Artikel) => `${a.portion || '100 g'}${a.g !== 100 ? `, ${zahl(a.g)} g` : ''}`;

export function SucheKopf({ q, setQ, slot }: { q: string; setQ: (s: string) => void; slot: Slot }) {
  const f = useRef<HTMLInputElement>(null); useEffect(() => { const t = setTimeout(() => f.current?.focus(), 260); return () => clearTimeout(t); }, []);
  return <div className="flex gap-2 pb-3"><label className="relative flex-1"><Search className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-leise" aria-hidden="true" /><input ref={f} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Was gab es?" autoComplete="off" autoCorrect="off" enterKeyHint="search" aria-label="Lebensmittel suchen" className="feld pl-11" /></label><Button className="size-13 px-0" onClick={() => oeffne({ art: 'scan', slot })} aria-label="Barcode scannen"><ScanBarcode className="size-6" /></Button></div>;
}
export function Suche({ slot, q }: { slot: Slot; q: string }) {
  const { s, mensa } = useForm(), d = useEssTag(), t = q.trim(), [netz, setNetz] = useState<{ q: string; l: Artikel[] | 'laedt' | 'fehler' } | null>(null), on = netz?.q === t ? netz.l : null;
  const lokal = useMemo(() => { const eig = Object.values(s.artikel); return t ? { eig: suche(eig, t, 6), grund: suche(GRUNDSTOCK, t, 8), mahl: suche(s.mahlzeiten, t, 4), mensa: suche(MENSA_GERICHTE, t, 5), archiv: mensaArchiv(mensa, t, 3, .85), rez: suche(REZEPTE, t, 3) } : null; }, [t, s.artikel, s.mahlzeiten, mensa]);
  const artikel = (a: Artikel) => <Zeile key={a.id} titel={a.name} unter={`${portion(a)}, ${zahl(a.p * a.g / 100)} g Protein`} wert={zahl(a.kcal * a.g / 100)} tun={() => oeffne({ art: 'portion', artikel: a, slot })} />, geschafft = (name: string, l: Parameters<typeof mehrereEintragen>[2]) => { mehrereEintragen(d, slot, l, name); schliessen(); };
  const mahl = (m: (typeof s.mahlzeiten)[number]) => <Zeile key={m.id} titel={m.name} unter={m.l.map(x => x.name).join(', ')} wert={zahl(m.l.reduce((a, x) => a + x.kcal, 0))} tun={() => geschafft(m.name, m.l)} neben={<button type="button" className="druck ml-1 grid size-11 place-items-center text-leise" aria-label={`${m.name} löschen`} onClick={() => aendern(x => { x.mahlzeiten = x.mahlzeiten.filter(y => y.id !== m.id); })}><Trash2 className="size-5" /></button>} />;
  const online = () => { setNetz({ q: t, l: 'laedt' }); offSuche(t).then(l => setNetz(n => (n?.q === t ? { q: t, l } : n))).catch(() => setNetz(n => (n?.q === t ? { q: t, l: 'fehler' } : n))); };
  if (!lokal) {
    const vor = letzteMahlzeit(s, d, slot), oft = Object.values(s.artikel).filter(x => x.n).sort((a, b) => (b.n ?? 0) - (a.n ?? 0) || ((a.zuletzt ?? '') < (b.zuletzt ?? '') ? 1 : -1)).slice(0, 12);
    return <><div className="grid grid-cols-2 gap-2"><Button mass="klein" onClick={() => oeffne({ art: 'mensa' })}><UtensilsCrossed className="size-5" />Mensa</Button><Button mass="klein" onClick={() => oeffne({ art: 'nurKcal', slot })}>Nur Kalorien</Button></div>
      <Gruppe titel="Wie letztes Mal">{vor ? [<Zeile key="v" titel={vor.l.map(x => x.name).join(', ')} unter={datum(vor.t, 'EEEE, d. MMMM')} wert={zahl(vor.kcal)} tun={() => geschafft(slot, vor.l)} />] : []}</Gruppe>
      <Gruppe titel="Boxen im Kühlschrank">{s.boxen.flatMap(b => { const r = rezeptVon(b.r); return r ? [<Zeile key={b.id} titel={r.name} unter={`${b.n} übrig, ${naehrwert(r).p} g Protein`} wert={zahl(naehrwert(r).kcal)} tun={() => tausche({ art: 'box', id: b.id })} />] : []; })}</Gruppe>
      <Gruppe titel="Meine Mahlzeiten">{s.mahlzeiten.map(mahl)}</Gruppe><Gruppe titel="Isst du oft">{oft.map(artikel)}</Gruppe>
      <Gruppe titel="Schnell dabei">{GRUNDSTOCK.filter(x => /^(Skyr natur|Whey|Banane|Ei Größe|Magerquark|Haferflocken|Brötchen|Kaffee)/.test(x.name) && !oft.some(o => o.id === x.id)).map(artikel)}</Gruppe></>;
  }
  const leer = !Object.values(lokal).some(l => l.length);
  return <>{leer && !on && <p className="py-2">Dazu habe ich nichts gespeichert. Die Online-Datenbank kennt Millionen Produkte.</p>}
    <Gruppe titel="Meine Mahlzeiten">{lokal.mahl.map(mahl)}</Gruppe><Gruppe titel="Meine Artikel">{lokal.eig.map(artikel)}</Gruppe><Gruppe titel="Lebensmittel">{lokal.grund.map(artikel)}</Gruppe>
    <Gruppe titel="Gab es am Campus Rotenbühl">{lokal.archiv.map(a => <MensaZeile key={a.d + a.i} g={a.g} d={a.d} />)}</Gruppe>
    <Gruppe titel="Mensa, geschätzt">{lokal.mensa.map(g => <Zeile key={g.id} titel={g.name} unter={g.extra ? 'ohne Beilagen' : 'komplettes Gericht'} wert={`ca. ${g.kcal}`} tun={() => oeffne({ art: 'teller', name: g.name, gericht: g, beilagen: [] })} />)}</Gruppe>
    <Gruppe titel="Rezepte">{lokal.rez.map(r => <Zeile key={r.id} titel={r.name} unter={`1 Portion, ${naehrwert(r).p} g Protein`} wert={zahl(naehrwert(r).kcal)} tun={() => { eintragen(d, slot, { name: r.name, ...naehrwert(r) }); schliessen(); }} />)}</Gruppe>
    {on === 'laedt' ? <div className="mt-5 grid gap-3" aria-label="Suche läuft">{[0, 1, 2].map(i => <div key={i} className="h-13 animate-pulse rounded-2xl bg-flaeche" />)}</div> : on === 'fehler' ? <p className="mt-5">{navigator.onLine ? 'Die Online-Datenbank antwortet gerade nicht.' : 'Du bist offline.'} Deine gespeicherten Artikel gehen trotzdem.</p> : on ? (on.length ? <Gruppe titel="Online gefunden">{on.map(artikel)}</Gruppe> : <p className="mt-5">Online gibt es dazu auch nichts. Scann den Barcode oder tipp die Werte ab.</p>) : null}
    <div className="mt-6 grid gap-2.5">{!Array.isArray(on) && on !== 'laedt' && <Button art={leer ? 'haupt' : 'zweit'} onClick={online}>{on === 'fehler' ? 'Noch mal versuchen' : `„${t}“ online suchen`}</Button>}<Button onClick={() => oeffne({ art: 'eigen', name: t, slot })}>Werte selbst eintippen</Button></div></>;
}
/* Menge wählen. Zucker steht dabei, weil der Anti-Zucker-Tracker danach fragt. */
export function Portion({ artikel: a, slot: sl, eintrag }: { artikel: Artikel; slot: Slot; eintrag?: { id: string; g: number } }) {
  const d = useEssTag(), [g, setG] = useState(String(eintrag?.g ?? a.g ?? 100)), [slot, setSlot] = useState(sl), menge = num(g), w = fuerMenge(a, menge), mein = useForm(f => !!f.s.artikel[a.id]);
  const fertig = () => { if (!(menge > 0) || menge > 10000) { toast('Wie viel Gramm waren es?'); return; } if (eintrag) loeschen(d, eintrag.id); eintragen(d, slot, { name: a.name, ...w, g: menge, ref: a.id }); artikelMerken(a, eintrag ? 0 : 1); schliessen(); };
  return <form onSubmit={e => { e.preventDefault(); fertig(); }}><Werte n={w} /><p className="tab mt-2.5 text-[14px] text-leise">Je 100 g: {zahl(a.kcal)} kcal{a.zucker !== undefined && <>, <b className={a.zucker > 5 ? 'text-rot' : 'text-gruen'}>{zahl(a.zucker, 1)} g Zucker</b></>}</p>
    <div className="mt-5 flex gap-2"><label className="relative flex-1"><input inputMode="decimal" enterKeyHint="done" value={g} onFocus={e => e.target.select()} onChange={e => setG(e.target.value)} aria-label="Menge in Gramm" className="feld zahl tab h-15 pr-10 text-[26px]" /><span className="absolute top-1/2 right-4 -translate-y-1/2 font-semibold text-leise">g</span></label><Button className="size-15 px-0" onClick={() => setG(zahl(menge / 2).replace('.', ''))} aria-label="Halbe Menge">½</Button><Button className="size-15 px-0" onClick={() => setG(String(Math.round(menge * 2)))} aria-label="Doppelte Menge">×2</Button></div>
    <div className="mt-3"><Chips name="Menge" wert={menge} setze={n => setG(String(n))} teile={[...(a.g !== 100 ? [[a.g, a.portion || 'Portion'] as const] : []), [100, '100 g'], ...(a.packung ? [[a.packung, 'Ganze Packung'] as const] : [])]} /></div><div className="mt-3"><Chips name="Mahlzeit" wert={slot} setze={setSlot} teile={SLOTS.map(x => [x, x] as const)} /></div>
    <Button type="submit" art="haupt" mass="gross" className="mt-6">{eintrag ? 'Änderung speichern' : 'Eintragen'}</Button>{eintrag ? <Button art="weg" className="mt-1 w-full" onClick={() => { loeschen(d, eintrag.id); schliessen(); }}>Eintrag löschen</Button> : mein && <Button art="weg" className="mt-1 w-full" onClick={() => { aendern(s => { delete s.artikel[a.id]; }); zurueck(); }}>Aus meinen Artikeln löschen</Button>}</form>;
}
export function EintragBlatt({ id }: { id: string }) { const d = useEssTag(), e = useForm(f => (f.s.tagebuch[d] ?? []).find(x => x.id === id)); return e ? <><Werte n={e} /><p className="mt-3 text-leise">{e.slot}, {relativ(d, useForm.getState().heute)}</p><Button art="weg" className="mt-4 w-full" onClick={() => { loeschen(d, id); schliessen(); }}>Eintrag löschen</Button></> : null; }
export function NurKcal({ slot }: { slot: Slot }) {
  const d = useEssTag(), [k, setK] = useState(''), [p, setP] = useState(''), [n, setN] = useState('');
  return <form onSubmit={e => { e.preventDefault(); const w = num(k); if (!w || w > 6000) { toast('Wie viele Kalorien waren es?'); return; } eintragen(d, slot, { name: n.trim() || 'Schnell eingetragen', kcal: w, p: num(p), c: 0, f: 0 }); schliessen(); }} className="grid gap-3"><input autoFocus inputMode="numeric" value={k} onChange={e => setK(e.target.value)} placeholder="500 kcal" aria-label="Kalorien" className="feld zahl tab h-16 text-[28px]" /><div className="grid grid-cols-2 gap-3"><input inputMode="decimal" value={p} onChange={e => setP(e.target.value)} placeholder="Protein in g" aria-label="Protein in Gramm" className="feld" /><input value={n} onChange={e => setN(e.target.value)} placeholder="Name" maxLength={80} autoComplete="off" aria-label="Name" className="feld" /></div><Button type="submit" art="haupt" mass="gross" className="mt-2">Eintragen</Button></form>;
}
const zahlFeld = (max: number, pflicht = false) => z.string().refine(t => (pflicht ? t.trim() !== '' : true), 'Fehlt noch').refine(t => num(t) <= max, `Höchstens ${max}`);
const Eigen = z.object({ name: z.string().trim().min(1, 'Wie heißt es?').max(100, 'Etwas kürzer, bitte'), kcal: zahlFeld(950, true), p: zahlFeld(100), c: zahlFeld(100), f: zahlFeld(100), g: zahlFeld(5000) }).refine(w => num(w.p) + num(w.c) + num(w.f) <= 101, { path: ['f'], message: 'Zusammen sind das mehr als 100 g' });
export function EigenBlatt({ name = '', code, slot }: { name?: string; code?: string; slot: Slot }) {
  const { register, handleSubmit, formState: { errors: e } } = useFormular({ resolver: zodResolver(Eigen), defaultValues: { name, kcal: '', p: '', c: '', f: '', g: '100' } });
  const ab = handleSubmit(w => { const a: Artikel = { id: code ? 'b:' + code : 'e:' + uid(), name: w.name, kcal: num(w.kcal), p: num(w.p), c: num(w.c), f: num(w.f), g: num(w.g) || 100, portion: '1 Portion', ...(code ? { code } : {}) }; artikelMerken(a); tausche({ art: 'portion', artikel: a, slot }); });
  const feld = (k: 'kcal' | 'p' | 'c' | 'f' | 'g', n: string) => <label className="text-[14px] font-semibold text-leise">{n}<input {...register(k)} inputMode="decimal" placeholder="0" aria-invalid={!!e[k]} className="feld mt-1 text-text" />{e[k] && <span role="alert" className="mt-1 block text-rot">{e[k].message}</span>}</label>;
  return <form onSubmit={ab} noValidate className="grid gap-4"><p className="text-leise">Die Werte stehen auf der Packung. Danach findest du den Artikel immer wieder.</p><label className="text-[14px] font-semibold text-leise">Name<input {...register('name')} autoComplete="off" aria-invalid={!!e.name} className="feld mt-1 text-text" />{e.name && <span role="alert" className="mt-1 block text-rot">{e.name.message}</span>}</label><h3>Pro 100 g</h3><div className="grid grid-cols-2 gap-3">{feld('kcal', 'Kalorien')}{feld('p', 'Protein (g)')}{feld('c', 'Carbs (g)')}{feld('f', 'Fett (g)')}</div>{feld('g', 'Eine Portion wiegt (g)')}<Button type="submit" art="haupt" mass="gross">Artikel speichern</Button></form>;
}
export function MahlMerken({ slot }: { slot: Slot }) {
  const d = useEssTag(), l = slotEintraege(useForm.getState().s, d, slot), [n, setN] = useState(`Mein ${{ Frühstück: 'Frühstück', Mittag: 'Mittagessen', Abend: 'Abendessen', Snacks: 'Snack' }[slot]}`);
  return <form onSubmit={e => { e.preventDefault(); const t = n.trim(); if (!t) return; aendern(s => { s.mahlzeiten = [{ id: uid(), name: t, l: l.map(({ name, kcal, p, c, f, g, ref }) => ({ name, kcal, p, c, f, ...(g ? { g } : {}), ...(ref ? { ref } : {}) })) }, ...s.mahlzeiten.filter(m => m.name !== t)]; }); schliessen(); toast('Gemerkt. Steht beim Eintragen ganz oben.'); }}><p className="text-leise">{l.map(x => x.name).join(', ')}</p><input value={n} onChange={e => setN(e.target.value)} onFocus={e => e.target.select()} maxLength={60} aria-label="Name der Mahlzeit" className="feld mt-4" /><Button type="submit" art="haupt" mass="gross" className="mt-4">Mahlzeit speichern</Button></form>;
}

/* ---------- Mensa ---------- */
const DURCHSCHNITT = (name: string): MensaGericht => ({ id: 'm:?', name, kcal: 550, p: 22, c: 62, f: 23, extra: false, unsicher: true });
export function MensaZeile({ g, d }: { g: MensaTag; d: string }) { const k = mensaKcal(g), heute = useForm(f => f.heute); return <Zeile titel={g.n} unter={[d === heute ? g.l : datum(d, 'd. MMM'), ...(g.b ?? [])].filter(Boolean).join(', ')} wert={k ? `ca. ${zahl(k)}` : 'wählen'} tun={() => { const n = mensaSchaetzung(g.n); oeffne({ art: 'teller', name: g.n, gericht: n ?? DURCHSCHNITT(g.n), beilagen: n?.extra ? beilagenVon(g).map(b => b.name) : [] }); }} />; }
export function MensaBlatt({ q }: { q: string }) {
  const { mensa } = useForm(), d = useEssTag(), t = q.trim(), plan = mensa.tage[d] ?? [], arch = t ? mensaArchiv(mensa, t, 8, .8) : [], typ = t ? suche(MENSA_GERICHTE, t, 14, .6) : MENSA_GERICHTE.slice(0, 12);
  return <>{!t && !plan.length && <p className="text-leise">Für {relativ(d, useForm.getState().heute).toLowerCase() === 'heute' ? 'heute' : datum(d, 'EEEE')} gibt es keinen Speiseplan. Tipp einfach ein, was es gab.</p>}<Gruppe titel={`Speiseplan ${datum(d, 'EEEE, d. MMMM')}`}>{t ? [] : plan.map((g, i) => <MensaZeile key={i} g={g} d={d} />)}</Gruppe><Gruppe titel="Gab es am Campus Rotenbühl">{arch.map(a => <MensaZeile key={a.d + a.i} g={a.g} d={a.d} />)}</Gruppe>
    <Gruppe titel="Typische Gerichte">{typ.map(g => <Zeile key={g.id} titel={g.name} unter={g.extra ? 'ohne Beilagen' : 'komplettes Gericht'} wert={`ca. ${g.kcal}`} tun={() => oeffne({ art: 'teller', name: g.name, gericht: g, beilagen: [] })} />)}</Gruppe>{t && !arch.length && !typ.length && <Leer bild="icons/teller" titel="Kenne ich nicht" aktion={<Button onClick={() => oeffne({ art: 'teller', name: t, gericht: DURCHSCHNITT(t), beilagen: [] })}>Mit Mittelwert eintragen</Button>}>Ich kann mit einem normalen Mensa-Teller rechnen.</Leer>}<p className="mt-5 text-[14px] text-leise">Die Mensa veröffentlicht keine Kalorien. Alle Werte sind Schätzungen.</p></>;
}
const GROESSE = [[.75, 'Klein'], [1, 'Normal'], [1.35, 'Groß']] as const;
export function Teller({ name, gericht: g, beilagen }: { name: string; gericht: MensaGericht; beilagen: string[] }) {
  const d = useEssTag(), [b, setB] = useState(new Set(beilagen)), [gr, setGr] = useState<number>(1), w = MENSA_BEILAGEN.filter(x => b.has(x.name)).reduce((s, x) => ({ kcal: s.kcal + x.kcal, p: s.p + x.p, c: s.c + x.c, f: s.f + x.f }), { kcal: g.kcal, p: g.p, c: g.c, f: g.f }), m = { kcal: w.kcal * gr, p: w.p * gr, c: w.c * gr, f: w.f * gr };
  return <>{g.unsicher ? <p className="mb-3 text-[15px] text-leise">Dieses Gericht kenne ich nicht. Ich rechne mit einem mittleren Mensa-Teller.</p> : norm(g.name) !== norm(name) && <p className="mb-3 text-[15px] text-leise">Geschätzt wie „{g.name}“</p>}<Werte n={m} /><h3 className="mt-6">Wie viel war es?</h3><div className="mt-2.5"><Chips name="Portion" wert={gr} setze={setGr} teile={GROESSE} /></div>
    <h3 className="mt-6">Was war noch dabei?</h3><div className="mt-2.5 flex flex-wrap gap-2">{MENSA_BEILAGEN.map(x => <Chip key={x.name} an={b.has(x.name)} onClick={() => { tick(6); setB(v => { const n = new Set(v); if (!n.delete(x.name)) n.add(x.name); return n; }); }}>{x.name}</Chip>)}</div>
    <Button art="haupt" mass="gross" className="mt-7" onClick={() => { const h = new Date().getHours(); eintragen(d, h >= 16 && d === useForm.getState().heute ? 'Abend' : 'Mittag', { name: `Mensa: ${name}${b.size ? ' mit ' + [...b].join(', ') : ''}`.slice(0, 160), ...m }); schliessen(); }}>Teller eintragen</Button></>;
}

/* ---------- Barcode ---------- */
export function Scan({ slot = 'Snacks', zutat }: { slot?: Slot; zutat?: string }) {
  const video = useRef<HTMLVideoElement>(null), [stand, setStand] = useState<'start' | 'an' | 'sucht' | 'keineKamera'>('start'), [nr, setNr] = useState(''), dran = useRef(false);
  const code = async (c: string) => {
    if (dran.current) return; dran.current = true; tick(30); setStand('sucht'); const s = useForm.getState().s; let a: Artikel | null | undefined = s.artikel['b:' + c]; if (!a) { try { a = await offCode(c); } catch { a = undefined; } }
    if (zutat) { if (!a) { toast(a === null ? 'Diesen Artikel kennt die Datenbank noch nicht' : 'Datenbank nicht erreichbar'); dran.current = false; setStand('an'); return; } const x = a, pack = x.packung ?? ZUTATEN[zutat].pack; aendern(d => { d.produkte[`${d.markt}:${zutat}`] = { code: c, name: x.name, kcal: x.kcal, p: x.p, c: x.c, f: x.f, pack, packText: `${zahl(pack)} g Packung` }; }); zurueck(); toast(`Gemerkt für ${MAERKTE[s.markt].name}`); return; }
    if (a) { artikelMerken(a); tausche({ art: 'portion', artikel: a, slot }); } else { toast(a === null ? 'Diesen Artikel kennt die Datenbank noch nicht' : 'Datenbank nicht erreichbar, tipp die Werte ab'); tausche({ art: 'eigen', code: c, slot }); }
  }, cb = useRef(code); useEffect(() => { cb.current = code; });
  useEffect(() => { let stopp: (() => void) | undefined, weg = false; (async () => {
    try { const [{ BrowserMultiFormatOneDReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([import('@zxing/browser'), import('@zxing/library')]); if (weg || !video.current) return;
      const l = new BrowserMultiFormatOneDReader(new Map<number, unknown>([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A]], [DecodeHintType.TRY_HARDER, true]]), { delayBetweenScanAttempts: 180 });
      const c = await l.decodeFromConstraints({ video: { facingMode: 'environment', width: { ideal: 1280 } } }, video.current, r => { if (r) void cb.current(r.getText()); }); stopp = () => c.stop(); if (weg) stopp(); else setStand('an'); } catch { if (!weg) setStand('keineKamera'); }
  })(); return () => { weg = true; stopp?.(); }; }, []);
  return <><div className="relative aspect-4/3 overflow-hidden rounded-[22px] bg-[#0a1424]"><video ref={video} playsInline muted className="size-full object-cover" /><span aria-hidden="true" className={cn('absolute inset-x-[12%] inset-y-[26%] rounded-2xl border-[3px] border-white/85', stand !== 'an' && 'opacity-30')} /></div><p className="mt-3 text-leise" aria-live="polite">{{ start: 'Kamera startet …', an: 'Halte den Strichcode in den Rahmen.', sucht: 'Artikel wird gesucht …', keineKamera: 'Kein Kamerazugriff. Erlaube die Kamera in den iPhone-Einstellungen oder tipp die Nummer ein.' }[stand]}</p>
    <form className="mt-4 flex gap-2" onSubmit={e => { e.preventDefault(); const c = nr.replace(/\D/g, ''); if (c.length < 8) toast('Der Barcode hat mindestens 8 Ziffern'); else void code(c); }}><input inputMode="numeric" value={nr} onChange={e => setNr(e.target.value)} placeholder="Nummer eintippen" aria-label="Barcode-Nummer" className="feld" /><Button type="submit" className="size-13 px-0" aria-label="Suchen"><Plus className="size-6" /></Button></form></>;
}
