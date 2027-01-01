/* Zustand, Speicherung und Rechenlogik */
const KEY = 'form_app_v5';
const $ = (s, w = document) => w.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = (n, k = 0) => Number(n || 0).toLocaleString('de-DE', { maximumFractionDigits: k });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function tag(o = 0, basis) { const d = basis ? new Date(basis + 'T12:00') : new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const wochentag = (d = tag()) => (new Date(d + 'T12:00').getDay() + 6) % 7;
const datum = (d, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(d + 'T12:00').toLocaleDateString('de-DE', o);
function jahrestag() { const n = new Date(); return Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(n.getFullYear(), 0, 0)) / 864e5); }
const zitat = () => QUOTES_365[(jahrestag() - 1) % QUOTES_365.length];

function leer() {
  return { ziel: { kcal: 2100, p: 150, c: 200, f: 65, wasser: 3000, schritte: 10000, kg: 73 }, gewichte: [], wasser: {}, schritte: {},
    saetze: {}, cardio: {}, verlauf: {}, workouts: {}, alteTrainings: 0, notizen: {}, tausch: {}, tagebuch: {}, artikel: {}, boxen: [], plan: [], wagen: {}, eigene: [],
    zucker: {}, figur: 'bro', abschluss: {}, creatin: {}, creatinAn: true, creatinTag: '', profil: null, startKg: {}, warm: {}, mahlzeiten: [], buch: [], vorrat: {}, produkte: {}, preise: {}, markt: 'rewe', bio: false, zitatTag: '', pause: true, health: '' };
}
function laden() {
  const d = leer(); let roh = null, alt = null;
  try { roh = localStorage.getItem(KEY); alt = localStorage.getItem('form_app_v4_state'); } catch (e) {}
  try { if (roh) { const p = JSON.parse(roh); return { ...d, ...p, ziel: { ...d.ziel, ...p.ziel } }; } } catch (e) {}
  try {
    if (alt) { /* Daten aus der alten HTML-Version mitnehmen */
      const a = JSON.parse(alt);
      d.gewichte = (a.weights || []).filter(w => /^\d{4}-/.test(w.date)).map(w => ({ d: w.date, kg: w.kg }));
      d.alteTrainings = a.workoutsCompleted || 0; d.schritte = a.stepsByDate || {}; d.wasser = a.waterByDate || {}; d.notizen = a.notes || {};
      Object.assign(d.ziel, { kcal: a.kcalTarget || 2100, p: a.proteinTarget || 150, kg: a.goalWeight || 73 });
      const sl = { fruehstueck: 'Frühstück', mittag: 'Mittag', abend: 'Abend', snacks: 'Snacks' };
      Object.entries(a.diary || {}).forEach(([k, v]) => { d.tagebuch[k] = Object.entries(sl).flatMap(([s, n]) => (v[s] || []).map(x => ({ id: uid(), slot: n, name: x.name, kcal: +x.kcal || 0, p: +x.p || 0, c: +x.c || 0, f: +x.f || 0 }))); });
    }
  } catch (e) {}
  return d;
}
let S = laden(), speicherFehler = false, stand = null;
try { stand = localStorage.getItem(KEY); } catch (e) {}
/* Hat ein anderes Fenster gespeichert? Dann dessen Stand übernehmen, statt ihn später zu überschreiben. */
function abgleichen() { let r = null; try { r = localStorage.getItem(KEY); } catch (e) {} if (!r || r === stand) return false; stand = r; S = laden(); return true; }
function sichern() { try { const r = JSON.stringify(S); localStorage.setItem(KEY, r); stand = r; } catch (e) { if (!speicherFehler) { speicherFehler = true; meldung('Speichern klappt nicht. Mach ein Backup in den Einstellungen.'); } } }

/* ---------- Training ---------- */
const exKey = ex => ex.id + (S.tausch[ex.id] ? '~' : '');
const exName = ex => S.tausch[ex.id] ? ex.alt : ex.name;
function letztes(ex) { const v = S.verlauf[exKey(ex)] || {}, d = Object.keys(v).filter(x => x < tag()).sort().pop(); return d ? { d, s: v[d] } : null; }
function steigern(ex) { const l = letztes(ex); return !!l && ex.repMax && l.s.length >= ex.sets && l.s.every(s => s.reps >= ex.repMax); }
/* Vorsichtiger Startwert, bis das eigene Startgewicht gefunden ist */
const runden = (kg, ex) => { const s = ex.defaultKg < 20 ? 1 : 2.5; return Math.max(s, Math.round(kg / s) * s); };
const startKg = ex => S.startKg[exKey(ex)] ?? runden(ex.defaultKg * .5, ex);
const kennt = ex => !!ex.mode || S.startKg[exKey(ex)] !== undefined || !!letztes(ex);
function saetze(di, ex) {
  const k = tag() + '_' + di, log = S.saetze[k] || (S.saetze[k] = {}), id = exKey(ex);
  if (!log[id]) {
    const l = letztes(ex), plus = steigern(ex) ? 2.5 : 0;
    log[id] = Array.from({ length: ex.sets }, (_, i) => { const v = l && (l.s[i] || l.s[l.s.length - 1]); return ex.mode === 'time' ? { sek: v ? v.sek : ex.secTarget, ok: false } : { kg: v ? v.kg + plus : startKg(ex), reps: plus ? ex.repMin : v ? v.reps : ex.repMin, ok: false }; });
  }
  return log[id];
}
const cardioKey = (di, ex) => tag() + '_' + di + '_' + (ex ? ex.id : 'tag');
function fortschritt(di) {
  const p = WEEK_PLAN[di];
  if (p.type === 'strength') {
    let ok = 0, n = 0;
    p.exercises.forEach(ex => { if (ex.mode === 'cardio') { n++; if (S.cardio[cardioKey(di, ex)]) ok++; } else { const s = saetze(di, ex); n += s.length; ok += s.filter(x => x.ok).length; } });
    return { ok, n };
  }
  if (p.type === 'steps') return { ok: Math.min(S.schritte[tag()] || 0, p.targetSteps), n: p.targetSteps };
  if (p.type === 'rest') return { ok: 0, n: 0 };
  return { ok: S.cardio[cardioKey(di)] ? 1 : 0, n: 1 };
}
const istGym = di => ['strength', 'cardio'].includes(WEEK_PLAN[di].type);
const trainings = () => S.alteTrainings + Object.keys(S.workouts).length;
/* Der Bro nimmt nur ab, wenn wirklich alles abgehakt ist. Pro Tag zählt ein Training. */
function trainingPruefen(di) {
  const f = fortschritt(di), t = tag(), da = S.workouts[t];
  if (!istGym(di)) return false;
  if (f.n && f.ok === f.n) {
    let vol = 0; (WEEK_PLAN[di].exercises || []).forEach(ex => { if (!ex.mode) saetze(di, ex).forEach(s => { vol += s.kg * s.reps; }); });
    S.workouts[t] = { di, vol: Math.round(vol) }; sichern(); return !da;
  }
  if (da && da.di === di) { delete S.workouts[t]; sichern(); }
  return false;
}
const einRM = s => s.kg * (1 + s.reps / 30);
function rekord(ex, satz) { const v = S.verlauf[exKey(ex)] || {}, alt = Object.entries(v).filter(([d]) => d < tag()).flatMap(([, s]) => s.map(einRM)); return alt.length > 0 && einRM(satz) > Math.max(...alt) + .01; }
function wochenSerie() { /* Wochen in Folge mit mindestens 3 Trainings */
  const mo = o => tag(-wochentag() + o * 7); let n = 0;
  for (let w = 0; w > -60; w--) { const a = mo(w), b = mo(w + 1), z = Object.keys(S.workouts).filter(d => d >= a && d < b).length; if (z >= 3) n++; else if (w < 0) break; }
  return n;
}

/* ---------- Essen ---------- */
const SLOTS = ['Frühstück', 'Mittag', 'Abend', 'Snacks'];
const slotJetzt = () => { const h = new Date().getHours(); return h < 11 ? SLOTS[0] : h < 15 ? SLOTS[1] : h < 17 ? SLOTS[3] : h < 22 ? SLOTS[2] : SLOTS[3]; };
function summe(d) { return (S.tagebuch[d] || []).reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }), { kcal: 0, p: 0, c: 0, f: 0 }); }
function eintragen(d, slot, e) { (S.tagebuch[d] = S.tagebuch[d] || []).push({ id: uid(), slot, name: e.name, kcal: Math.round(e.kcal), p: Math.round(e.p * 10) / 10, c: Math.round(e.c * 10) / 10, f: Math.round(e.f * 10) / 10, g: e.g, ref: e.ref }); }
const norm = s => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/broccoli/g, 'brokkoli').replace(/[^a-z0-9]+/g, ' ').trim();
function gramm(a) { const s = new Set(); for (let i = 0; i < a.length - 1; i++) s.add(a.slice(i, i + 2)); return s; }
function aehnlich(a, b) { const x = gramm(a), y = gramm(b); if (!x.size || !y.size) return 0; let n = 0; x.forEach(g => { if (y.has(g)) n++; }); return 2 * n / (x.size + y.size); }
function einTippfehler(a, b) { /* höchstens ein Buchstabe anders, zu viel oder zu wenig */
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}
function wertung(q, name) {
  const w = norm(q).split(' ').filter(x => x.length > 1), nn = norm(name), nw = nn.split(' '); if (!w.length) return 0;
  let p = 0; for (const t of w) { const e = nw.some(x => x === t) ? 1 : nw.some(x => x.startsWith(t)) ? .92 : nn.includes(t) ? .8 : Math.max(0, ...nw.map(x => einTippfehler(t, x) ? .85 : aehnlich(t, x))); if (e < .55) continue; p += e; }
  return p / w.length;
}
const suche = (liste, q, n = 8, min = .7) => liste.map(x => [wertung(q, x.name + ' ' + (x.marke || '')), x]).filter(x => x[0] >= min).sort((a, b) => b[0] - a[0] || a[1].name.length - b[1].name.length).slice(0, n).map(x => x[1]);

/* ---------- Ohne Zucker ---------- */
/* S.zucker[Tag] = 'frei' oder 'doch'. Heute darf noch offen sein, ohne dass die Serie reißt. */
const ZUCKER_ZIELE = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
function zuckerSerie() { let n = 0, o = S.zucker[tag()] ? 0 : -1; while (S.zucker[tag(o)] === 'frei') { n++; o--; } return n; }
function zuckerRekord() { let m = 0, n = 0, v = ''; Object.keys(S.zucker).filter(d => S.zucker[d] === 'frei').sort().forEach(d => { n = v && tag(1, v) === d ? n + 1 : 1; v = d; m = Math.max(m, n); }); return m; }
const SUESS = /\bcola\b|schoko|gummib|eistee|energydrink|limo|fanta|sprite|nuss nougat|nutella|marmelade|honig|keks|kuchen|\beis\b|croissant|milchreis|fruchtjoghurt|radler|saft|schorle|waffel|germknodel|crepes|pudding|ketchup|cornflakes|donut|bonbon/;
function suessHeute(d = tag()) { return [...new Set((S.tagebuch[d] || []).filter(e => { const n = norm(e.name); return SUESS.test(n) && !/zuckerfrei|ohne zucker|zuckerarm|\bzero\b|light|protein|ungesusst/.test(n); }).map(e => e.name))]; }

/* ---------- Gemerkte Mahlzeiten ---------- */
const slotEintraege = (d, sl) => (S.tagebuch[d] || []).filter(x => x.slot === sl);
function letzteMahlzeit(d, sl) { for (let i = 1; i <= 7; i++) { const t = tag(-i, d), l = slotEintraege(t, sl); if (l.length) return { t, l, kcal: l.reduce((a, x) => a + x.kcal, 0) }; } return null; }
function mehrereEintragen(d, sl, l) { S.tagebuch[d] = (S.tagebuch[d] || []).concat(l.map(x => ({ ...x, id: uid(), slot: sl }))); }

/* ---------- Dein Tag: was heute zählt ---------- */
function tagesPunkte(d = tag()) {
  const di = wochentag(d), p = WEEK_PLAN[di], f = d === tag() ? fortschritt(di) : { ok: 0, n: 1 }, sl = new Set((S.tagebuch[d] || []).map(x => x.slot)).size, w = S.wasser[d] || 0, l = [];
  if (istGym(di)) l.push({ k: 'training', n: 'Training', an: S.workouts[d] ? 1 : f.n ? f.ok / f.n * .99 : 0, text: S.workouts[d] ? 'Alles abgehakt' : `${f.ok} von ${f.n}` });
  else if (p.type !== 'rest') { const s = S.schritte[d] || 0; l.push({ k: 'schritte', n: 'Schritte', an: Math.min(1, s / S.ziel.schritte), text: `${zahl(s)} von ${zahl(S.ziel.schritte)}` }); }
  l.push({ k: 'essen', n: 'Essen', an: Math.min(1, sl / 2), text: sl ? `${zahl(summe(d).kcal)} kcal eingetragen` : 'Nichts eingetragen' }, { k: 'wasser', n: 'Wasser', an: Math.min(1, w / S.ziel.wasser), text: `${zahl(w / 1000, 2)} von ${zahl(S.ziel.wasser / 1000, 2)} l` }, { k: 'zucker', n: 'Zucker', an: S.zucker[d] === 'frei' ? 1 : 0, text: S.zucker[d] === 'frei' ? 'Ohne Zucker' : S.zucker[d] === 'doch' ? 'Es gab welchen' : 'Nicht eingetragen' });
  if (S.creatinAn) l.push({ k: 'creatin', n: 'Creatin', an: S.creatin[d] ? 1 : 0, text: S.creatin[d] ? 'Genommen' : 'Noch offen' });
  return l;
}

/* ---------- Persönliche Ziele: Grundumsatz nach Mifflin-St Jeor mal Alltag ---------- */
function zieleRechnen(p) {
  const grund = 10 * p.kg + 6.25 * p.cm - 5 * p.alter + (p.sex === 'm' ? 5 : p.sex === 'w' ? -161 : -78), umsatz = grund * p.alltag, bmi = p.kg / (p.cm / 100) ** 2;
  const sperre = p.ziel === 'ab' && (p.alter < 18 || bmi < 20), z = sperre ? 'halten' : p.ziel, kcal = Math.max(1500, Math.round(umsatz * (z === 'ab' ? .85 : z === 'auf' ? 1.08 : 1) / 50) * 50);
  const bezug = Math.min(p.kg, 27 * (p.cm / 100) ** 2), eiweiss = Math.round(bezug * 1.8 / 5) * 5, fett = Math.round(kcal * .28 / 9 / 5) * 5;
  return { kcal, p: eiweiss, f: fett, c: Math.max(50, Math.round((kcal - eiweiss * 4 - fett * 9) / 4 / 5) * 5), umsatz: Math.round(umsatz / 50) * 50, sperre };
}

/* ---------- Mensa ---------- */
let MENSA = { tage: {} };
function mensaArchiv(q, n, min) { /* neueste zuerst, jedes Gericht einmal */
  const s = new Set(), l = Object.entries(MENSA.tage || {}).flatMap(([d, g]) => g.map((x, i) => ({ name: x.n, d, i }))).sort((a, b) => a.d < b.d ? 1 : -1);
  return suche(l, q, 80, min).filter(x => !s.has(x.name) && s.add(x.name)).slice(0, n);
}
async function mensaLaden() { try { const r = await fetch('data/mensa.json', { cache: 'no-cache' }); if (r.ok) MENSA = await r.json(); } catch (e) {} }
const FUELL = /\b(mit|und|in|an|auf|dazu|aus|der|die|das|vom|von|zu|oder|vegan|klimateller|mensavital|biologischem|biologischer|anbau|hausgemachte?r?|art)\b/g;
const NEBEN = /^(gebacken|krauter|jager|senfsosse|rahmsosse|tomatensosse|chili$|mozzarella|gebraten|paniert|uberbacken|marinier|gemuse$|kraut|kase$|sosse|sahne|natur|scharf|bunt|frisch|vegan|veget|gerieben|grun|knoblauch|backteig|tempura|wiener|ungarisch|rumanisch|indisch)/;
const AKTION = /tagesessen|wahlessen|schnitzelwoche|low carb|mensavital|rein pflanzlich|orange day|weihnachtsessen|veggietag|klimateller|\d+ saarlandische hulsenfruchtewoche|aktion zu gut fur die tonne|jager art|pikante?r?|mini|hausgemachte?r?s?|biologisch\w*|anbau/g;
const mensaWorte = t => norm(t).replace(AKTION, ' ').replace(/(knusper)?panade|eihulle|kartoffelmantel/g, 'paniert').replace(/chilli/g, 'chili').replace(/linsenbolo\b/g, 'linsenbolognese').replace(/gemuse \w+ la creme/g, 'gemuse a la creme').replace(FUELL, ' ').replace(/\b(spaghetti|penne|rigatoni|rigate|fusilli|bandnudeln?|fagottoni|boccolotti|pastaboccolotti|makkaroni)\b/g, 'pasta').replace(/bolognaise/g, 'bolognese').replace(/pasta pasta/g, 'pasta').split(' ').filter(w => w.length > 2);
const wortPaar = (w, x) => w === x ? 1 : x.length > 4 && w.length > 4 && (w.includes(x) || x.includes(w)) ? .7 : w.length > 4 && aehnlich(w, x) > .74 ? .6 : 0;
function mensaSchaetzung(text) { /* Das Hauptwort muss passen, Soßen und Zubereitung entscheiden nur bei Gleichstand */
  const worte = mensaWorte(text), kopf = worte.find(w => !NEBEN.test(w)); let best = null, bw = 0;
  MENSA_GERICHTE.forEach(g => {
    const gw = mensaWorte(g.name), gk = gw.find(w => !NEBEN.test(w)) || gw[0]; let p = 0;
    worte.forEach(w => { const e = Math.max(0, ...gw.map(x => wortPaar(w, x))); p += e * (NEBEN.test(w) ? .35 : w === kopf ? 2 : 1); });
    if (!worte.some(w => wortPaar(w, gk))) p *= .35;
    p -= gw.length * .06; if (p > bw) { bw = p; best = g; }
  });
  return bw >= .85 ? best : null;
}
const beilageZu = t => MENSA_BEILAGEN.map(b => [Math.max(0, ...b.worte.filter(w => norm(t).includes(norm(w))).map(w => w.length)), b]).filter(x => x[0]).sort((x, y) => y[0] - x[0])[0]?.[1];
const beilagenVon = g => [...new Set((g.b || []).map(beilageZu).filter(Boolean))];

/* ---------- Einkauf ---------- */
function ware(zid) { /* Produkt im gewählten Markt: gescannt oder typische Eigenmarke */
  const z = ZUTATEN[zid], p = S.produkte[S.markt + ':' + zid]; if (p) return { ...z, ...p, echt: true };
  const m = MARKEN[z.marke][S.markt][S.bio ? 1 : 0]; return { ...z, voll: (m ? m + ' ' : '') + z.name, echt: false };
}
function liste() {
  const b = {};
  S.plan.filter(x => x.st === 'liste').forEach(x => { const r = REZEPTE.find(y => y.id === x.r); if (r) Object.entries(zutatenVon(r)).forEach(([k, g]) => { (b[k] = b[k] || { k, g: 0, fuer: new Set() }).g += g * x.n; b[k].fuer.add(r.name); }); });
  const zeilen = Object.values(b).map(x => {
    const w = ware(x.k), da = (S.vorrat[x.k] || 0) - (S.wagen[x.k] ? S.wagen[x.k].g : 0), fehlt = Math.max(0, x.g - Math.max(0, da));
    return { ...x, w, name: w.voll || w.name, gang: w.gang, zuhause: fehlt === 0, packs: Math.max(1, Math.ceil(fehlt / w.pack - .1)), ok: !!S.wagen[x.k] };
  });
  S.eigene.forEach(e => zeilen.push({ k: e.id, eigen: true, name: e.name, gang: 'Eigene Artikel', ok: e.ok, packs: 1 }));
  return zeilen;
}
function abhaken(k) {
  const z = liste().find(x => x.k === k); if (!z) return;
  if (z.eigen) { const e = S.eigene.find(x => x.id === k); e.ok = !e.ok; if (e.ok) { e.buch = uid(); S.buch.unshift({ id: e.buch, d: tag(), markt: S.markt, name: e.name }); } else S.buch = S.buch.filter(b => b.id !== e.buch); }
  else if (z.ok) { S.buch = S.buch.filter(b => b.id !== S.wagen[k].buch); S.vorrat[k] = Math.max(0, (S.vorrat[k] || 0) - S.wagen[k].g); delete S.wagen[k]; }
  else {
    const id = uid(), g = z.packs * z.w.pack; S.wagen[k] = { buch: id, g }; S.vorrat[k] = (S.vorrat[k] || 0) + g;
    S.buch.unshift({ id, d: tag(), markt: S.markt, name: z.name, z: k, packs: z.packs, pack: z.w.pack, preis: S.preise[S.markt + ':' + k] ? S.preise[S.markt + ':' + k] * z.packs : undefined });
    const aid = z.w.code ? 'b:' + z.w.code : 'z:' + S.markt + ':' + k + (S.bio ? ':bio' : '');
    S.artikel[aid] = { n: 0, ...(S.artikel[aid] || {}), id: aid, name: z.name, kcal: z.w.kcal, p: z.w.p, c: z.w.c, f: z.w.f, g: 100, portion: '100 g', zuletzt: tag() };
  }
  sichern();
}
function einkaufFertig() {
  liste().forEach(z => { if (!z.ok && !z.eigen && !z.zuhause) S.eigene.push({ id: uid(), name: `${z.packs}× ${z.name}`, ok: false }); });
  S.plan.forEach(x => { if (x.st === 'liste') x.st = 'bereit'; }); S.wagen = {}; S.eigene = S.eigene.filter(e => !e.ok); sichern();
}
function gekocht(r, n) {
  Object.entries(zutatenVon(r)).forEach(([k, g]) => { if (S.vorrat[k]) { S.vorrat[k] = Math.round(S.vorrat[k] - g * n); if (S.vorrat[k] < 5) delete S.vorrat[k]; } });
  const i = S.plan.findIndex(x => x.r === r.id); if (i > -1) S.plan.splice(i, 1);
  S.boxen.push({ id: uid(), r: r.id, n, d: tag() }); sichern();
}
const boxTage = r => zutatenVon(r).garnelen ? 2 : 3;

/* ---------- Gewicht ---------- */
function gewichtSetzen(kg, d = tag()) { const e = S.gewichte.find(x => x.d === d); if (e) e.kg = kg; else S.gewichte.push({ d, kg }); S.gewichte.sort((a, b) => a.d < b.d ? -1 : 1); sichern(); }
function trend() { let t = null; return S.gewichte.map(g => { t = t === null ? g.kg : t + (g.kg - t) * .25; return { ...g, t }; }); }
function verbrauch() { /* geschätzter Tagesverbrauch aus Essen und Gewichtstrend, ab 14 Tagen mit genug Daten */
  const ab = tag(-28), tage = Object.keys(S.tagebuch).filter(d => d >= ab && d < tag() && summe(d).kcal > 800), t = trend().filter(g => g.d >= ab);
  if (tage.length < 10 || t.length < 4) return null;
  const a = t[0], b = t[t.length - 1], dt = (new Date(b.d) - new Date(a.d)) / 864e5; if (dt < 13) return null;
  return Math.round((tage.reduce((s, d) => s + summe(d).kcal, 0) / tage.length - (b.t - a.t) * 7700 / dt) / 10) * 10;
}

/* ---------- Open Food Facts ---------- */
const offFelder = 'code,product_name,product_name_de,brands,quantity,nutriments,serving_quantity,serving_size,product_quantity';
function offProdukt(p) {
  const n = p.nutriments || {}, kcal = n['energy-kcal_100g'] ?? (n['energy_100g'] ? n['energy_100g'] / 4.184 : undefined); if (kcal === undefined) return null;
  const marke = Array.isArray(p.brands) ? p.brands[0] : (p.brands || '').split(',')[0], name = p.product_name_de || p.product_name; if (!name) return null;
  const g = +p.serving_quantity || 100;
  return { id: 'b:' + p.code, code: String(p.code), name: (marke && !norm(name).includes(norm(marke)) ? marke + ' ' : '') + name, kcal: Math.round(kcal), p: +n.proteins_100g || 0, c: +n.carbohydrates_100g || 0, f: +n.fat_100g || 0, zucker: n.sugars_100g === undefined ? undefined : +n.sugars_100g, g, portion: +p.serving_quantity ? '1 Portion' : '100 g', packung: +p.product_quantity || undefined };
}
async function offHolen(url) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(url, { signal: c.signal }); if (r.status === 404) return {}; if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
async function offCode(code) { const j = await offHolen(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${offFelder}`); return j.product ? offProdukt({ code, ...j.product }) : null; }
async function offSuche(q) {
  const e = encodeURIComponent(q); let l;
  try { const j = await offHolen(`https://search.openfoodfacts.org/search?q=${e}&langs=de&page_size=24&fields=${offFelder}`); l = j.hits; } catch (x) {}
  if (!l) l = (await offHolen(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${e}&search_simple=1&action=process&json=1&page_size=24&fields=${offFelder}`)).products;
  return (l || []).map(offProdukt).filter(Boolean).slice(0, 15);
}
