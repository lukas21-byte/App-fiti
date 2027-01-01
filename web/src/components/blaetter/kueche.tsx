'use client';
import { ScanBarcode, Timer } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { boxEssen, boxWeg, gekocht } from '@/lib/aktionen';
import { datum } from '@/lib/datum';
import { slotJetzt } from '@/lib/essen';
import { mehrzahl, num, pfad, zahl } from '@/lib/format';
import { boxRest, boxTage, MAERKTE, minuten, naehrwert, rezeptVon, ware, ZUTATEN } from '@/lib/kueche';
import { aendern, useForm } from '@/lib/speicher';
import type { KorbSeite, Rezept } from '@/lib/typen';
import { oeffne, schliessen, uhrStart, zurueck } from '@/lib/ui';
import { Button } from '../ui/button';
import { Werte, Zaehler } from '../ui/teile';

export const RezeptBild = ({ r, className }: { r: Rezept; className?: string }) => <img src={pfad(`img/rezepte/${r.id}.webp`)} alt="" loading="lazy" decoding="async" className={className} />;
const Korb = ({ k, nr, n }: { k: KorbSeite; nr: number; n: number }) => <div className="rounded-[20px] bg-flaeche p-4"><p className="text-[14px] font-bold text-leise">Korb {nr}</p><p className="zahl tab mt-1 text-[23px]">{k.t} °C</p><p className="tab font-semibold">{k.m} Minuten</p><ul className="mt-2.5 grid gap-1 text-[14.5px] leading-snug">{Object.entries(k.i).map(([z, g]) => <li key={z}><b className="tab">{zahl(g * n)} g</b> {ZUTATEN[z].name}</li>)}</ul>{k.s && <p className="mt-2.5 text-[14px] font-semibold text-blau">{k.s[0].toUpperCase() + k.s.slice(1)}</p>}</div>;
export function RezeptBlatt({ id, n, setN }: { id: string; n: number; setN: (n: number) => void }) {
  const r = rezeptVon(id)!, l = minuten(r), dazu = Object.entries(r.dazu), gefluegel = /gefluegel/.test(r.tags), hack = Object.keys(r.k1.i).some(k => /hack/.test(k));
  return <><div className="-mx-5 -mt-1 grid place-items-center bg-wand" style={{ '--ton': 215 } as React.CSSProperties}><RezeptBild r={r} className="h-[min(30dvh,250px)] w-auto" /></div>
    <div className="mt-4 flex items-center justify-between"><span className="text-[17px] font-bold">Portionen</span><Zaehler w={n} max={4} setze={setN} name="Portionen" /></div><Werte n={naehrwert(r)} className="mt-3" /><p className="mt-2 text-[14px] text-leise">Pro Portion, berechnet aus den Zutaten</p>
    <div className="mt-5 grid grid-cols-2 gap-2.5"><Korb k={r.k1} nr={1} n={n} /><Korb k={r.k2} nr={2} n={n} /></div><p className="mt-3 text-[15px]">Sync Finish einschalten, dann sind beide Körbe nach {l} Minuten gleichzeitig fertig.{n > 3 ? ' Bei vier Portionen drei bis fünf Minuten länger garen.' : ''}</p>
    {dazu.length > 0 && <><h3 className="mt-6">Kommt danach dazu</h3><ul className="mt-2 grid gap-1">{dazu.map(([z, g]) => <li key={z}><b className="tab">{zahl(g * n)} g</b> {ZUTATEN[z].name}</li>)}</ul></>}
    <h3 className="mt-6">So geht’s</h3><ol className="mt-2 grid gap-2.5">{r.schritte.map((t, i) => <li key={i} className="flex gap-3"><span className="zahl w-4 shrink-0 text-[18px] text-leise">{i + 1}</span>{t}</li>)}</ol>
    <p className="mt-4 text-[14px] text-leise">{gefluegel ? 'Geflügel ist bei 75 °C im Kern durch. ' : hack ? 'Hack ganz durchgaren, 70 °C im Kern. ' : ''}Boxen schnell abkühlen lassen, in den Kühlschrank und innerhalb von {boxTage(r)} Tagen essen.</p>
    <div className="mt-5 grid gap-2.5"><Button onClick={() => { const m = l + (n > 3 ? 4 : 0); uhrStart({ id: 'korb', name: 'Beide Körbe' }, m * 60); uhrStart({ id: 'wenden', name: 'Schütteln' }, m * 30); schliessen(); toast('Läuft. Zur Halbzeit sage ich Bescheid.'); }}><Timer className="size-5" />Körbe starten, {l} Minuten</Button><Button art="gut" onClick={() => gekocht(id, n)}>Fertig gekocht, {mehrzahl(n, 'Box', 'Boxen')} einräumen</Button></div></>;
}
export function BoxBlatt({ id }: { id: string }) {
  const { s, heute } = useForm(), b = s.boxen.find(x => x.id === id), r = b && rezeptVon(b.r); if (!b || !r) return null; const rest = boxRest(b, heute);
  return <><div className="flex items-center gap-4"><RezeptBild r={r} className="w-32" /><div><p className="zahl text-[24px]">{mehrzahl(b.n, 'Box', 'Boxen')}</p><p className="mt-1 text-leise">Gekocht am {datum(b.d, 'd. MMMM')}</p><p className={rest <= 0 ? 'font-bold text-rot' : 'font-semibold'}>{rest < 0 ? 'Zu alt, besser weg damit' : rest === 0 ? 'Heute essen' : `Noch ${mehrzahl(rest, 'Tag', 'Tage')} gut`}</p></div></div><Werte n={naehrwert(r)} className="mt-4" /><Button art="haupt" mass="gross" className="mt-5" onClick={() => { boxEssen(id, slotJetzt()); schliessen(); }}>Eine Box gegessen</Button><Button art="weg" className="mt-1 w-full" onClick={() => { boxWeg(id); schliessen(); }}>Eine Box weggeworfen</Button></>;
}
export function WareBlatt({ k }: { k: string }) {
  const s = useForm(f => f.s), w = ware(s, k), pk = `${s.markt}:${k}`, [preis, setPreis] = useState(s.preise[pk] ? zahl(s.preise[pk], 2) : '');
  return <><p className="text-leise">{w.packText} bei {MAERKTE[s.markt].name}</p><Werte n={w} className="mt-3" /><p className="mt-2 text-[14px] text-leise">Pro 100 g, {w.echt ? 'vom gescannten Etikett' : 'typischer Wert'}</p>{!w.echt && <p className="mt-4">Das ist die übliche Eigenmarke. Greifst du zu etwas anderem, scann es einmal. Ab dann steht genau dein Produkt auf dem Zettel.</p>}
    <Button art="haupt" className="mt-5 w-full" onClick={() => oeffne({ art: 'scan', zutat: k })}><ScanBarcode className="size-5" />{w.echt ? 'Anderes Produkt scannen' : 'Mein Produkt scannen'}</Button>
    <form className="mt-5 flex gap-2" onSubmit={e => { e.preventDefault(); const n = num(preis); aendern(x => { if (n) x.preise[pk] = n; else delete x.preise[pk]; }); zurueck(); toast('Preis gemerkt'); }}><input inputMode="decimal" value={preis} onChange={e => setPreis(e.target.value)} placeholder="Preis pro Packung" aria-label="Preis pro Packung in Euro" className="feld" /><Button type="submit">Merken</Button></form>
    {w.echt && <Button art="weg" className="mt-2 w-full" onClick={() => aendern(x => { delete x.produkte[pk]; })}>Wieder die Eigenmarke nehmen</Button>}</>;
}
