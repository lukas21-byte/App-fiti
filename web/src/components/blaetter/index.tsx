'use client';
import { Search } from 'lucide-react';
import { aufZettel } from '@/lib/aktionen';
import { exName } from '@/lib/training';
import { rezeptVon, ware } from '@/lib/kueche';
import { LEVEL } from '@/lib/figur';
import { uebungenVon } from '@/lib/training';
import { useForm } from '@/lib/speicher';
import { toast } from 'sonner';
import { geheZu, schliessen, tausche, useUI, zurueck } from '@/lib/ui';
import { Blatt } from '../ui/blatt';
import { Button } from '../ui/button';
import { Einstellungen } from './einstellungen';
import { EigenBlatt, EintragBlatt, MahlMerken, MensaBlatt, NurKcal, Portion, Scan, Suche, SucheKopf, Teller } from './essen';
import { AbschlussBlatt, LevelBlatt, SchritteBlatt, WiegenBlatt, ZieleBlatt, ZuckerBlatt } from './koerper';
import { BoxBlatt, RezeptBlatt, WareBlatt } from './kueche';
import { UebungBlatt, VerlaufBlatt } from './training';

/* Alle Bottom-Sheets an einer Stelle: Titel, Inhalt und feste Taste unten */
export function Blaetter() {
  const { stapel, letztes, q } = useUI(), setQ = (t: string) => useUI.setState({ q: t }), s = useForm(f => f.s), b = stapel[stapel.length - 1], x = b ?? letztes; if (!x) return null;
  const schluessel = `${stapel.length}${x.art}`, such = x.art === 'suche' || x.art === 'mensa', n = x.art === 'rezept' ? x.n ?? s.plan.find(p => p.r === x.id)?.n ?? 3 : 0;
  const titel = ((): string => { switch (x.art) {
    case 'suche': return x.slot; case 'portion': return x.artikel.name; case 'eintrag': return (Object.values(s.tagebuch).flat().find(e => e.id === x.id)?.name) ?? 'Eintrag'; case 'nurKcal': return 'Nur Kalorien'; case 'eigen': return 'Artikel anlegen'; case 'mahlMerken': return 'Mahlzeit merken'; case 'scan': return 'Barcode scannen'; case 'mensa': return 'Mensa'; case 'teller': return x.name;
    case 'rezept': return rezeptVon(x.id)?.name ?? ''; case 'box': return rezeptVon(s.boxen.find(k => k.id === x.id)?.r ?? '')?.name ?? 'Box'; case 'ware': return ware(s, x.k).voll; case 'uebung': return exName(s, uebungenVon(x.di).find(e => e.id === x.id)!); case 'verlauf': return 'Deine Trainings'; case 'zucker': return 'Ohne Zucker'; case 'schritte': return 'Schritte'; case 'wiegen': return 'Gewicht heute'; case 'ziele': return 'Deine Ziele'; case 'einstellungen': return 'Einstellungen'; case 'abschluss': return 'Dein Tag'; case 'level': return s.alteTrainings + Object.keys(s.workouts).length >= LEVEL[x.i].ab ? LEVEL[x.i].titel : `Level ${x.i + 1}`;
  } })();
  const inhalt = (() => { switch (x.art) {
    case 'suche': return <Suche slot={x.slot} q={q} />; case 'portion': return <Portion {...x} />; case 'eintrag': return <EintragBlatt id={x.id} />; case 'nurKcal': return <NurKcal slot={x.slot} />; case 'eigen': return <EigenBlatt {...x} />; case 'mahlMerken': return <MahlMerken slot={x.slot} />; case 'scan': return <Scan {...x} />; case 'mensa': return <MensaBlatt q={q} />; case 'teller': return <Teller {...x} />;
    case 'rezept': return <RezeptBlatt id={x.id} n={n} setN={k => tausche({ ...x, n: k })} />; case 'box': return <BoxBlatt id={x.id} />; case 'ware': return <WareBlatt k={x.k} />; case 'uebung': return <UebungBlatt key={x.id} id={x.id} di={x.di} />; case 'verlauf': return <VerlaufBlatt />; case 'zucker': return <ZuckerBlatt />; case 'schritte': return <SchritteBlatt />; case 'wiegen': return <WiegenBlatt />; case 'ziele': return <ZieleBlatt />; case 'einstellungen': return <Einstellungen />; case 'abschluss': return <AbschlussBlatt />; case 'level': return <LevelBlatt i={x.i} />;
  } })();
  const zettel = x.art === 'rezept' && s.plan.some(p => p.r === x.id && p.st === 'liste' && p.n === n);
  return <Blatt offen={!!b} zu={schliessen} zurueck={stapel.length > 1 ? zurueck : undefined} schluessel={schluessel} titel={titel} hoch={such || x.art === 'einstellungen'}
    kopf={x.art === 'suche' ? <SucheKopf q={q} setQ={setQ} slot={x.slot} /> : x.art === 'mensa' ? <label className="relative mb-3 block"><Search className="absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-leise" aria-hidden="true" /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Zum Beispiel Seelachsfilet" autoComplete="off" aria-label="Mensa-Gericht suchen" className="feld pl-11" /></label> : undefined}
    fuss={x.art === 'rezept' ? <Button art="haupt" mass="gross" disabled={zettel} onClick={() => { aufZettel(x.id, n); schliessen(); toast(`${n} Portionen stehen auf dem Zettel`, { action: { label: 'Ansehen', onClick: () => geheZu('kueche', { kueche: 'einkauf' }) } }); }}>{zettel ? 'Steht auf dem Zettel' : `${n} ${n === 1 ? 'Portion' : 'Portionen'} auf den Zettel`}</Button> : undefined}>{inhalt}</Blatt>;
}
