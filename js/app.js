/* Oberfläche */
const ICONS = {
  heute: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', training: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>', kueche: '<rect x="3" y="4" width="8" height="13" rx="2"/><rect x="13" y="4" width="8" height="13" rx="2"/><path d="M7 17v3M17 17v3"/>',
  essen: '<path d="M7 3v7a3 3 0 0 0 3-3V3M4 3v4a3 3 0 0 0 3 3v11M18 3c-3 2-4 5-4 9h4zM18 12v9"/>', bro: '<circle cx="12" cy="6" r="3.5"/><path d="M4 21c0-7 3-10 8-10s8 3 8 10z"/>',
  wuerfel: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
  tropfen: '<path d="M12 3.5c4 4.6 6 7.6 6 10.3a6 6 0 0 1-12 0C6 11.100 8 8.100 12 3.500z"/>', schuh: '<path d="M4 7v9h16v-2.500c-3-.3-6-2-8-6.500l-3 1.500zM4 19h16"/>', loeffel: '<path d="M3 9h10v5a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM13 11h8"/>',
  spiel: '<path d="M8 5.5v13l10-6.5z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', haken: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', rad: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 9v6M12 9v6M16 9v6"/>', tausch: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>', uhr: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', links: '<path d="m15 5-7 7 7 7"/>', rechts: '<path d="m9 5 7 7-7 7"/>', teilen: '<path d="M12 15V4M8 7.5 12 4l4 3.5M5 12v7h14v-7"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.5V16M12 8v.1"/>', muell: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const V = { tab: 'heute', tag: wochentag(), essenTag: tag(), kueche: 'rezepte', bro: null };
const hellText = f => { const n = parseInt(f.slice(1), 16); return (n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114 < 118 ? ' hellt' : ''; };
const dazu = (a, x) => `data-a="${a}"${x === undefined ? '' : ` data-x="${esc(x)}"`}`;
const balken = (w, z, k = '') => `<div class="balken ${k}"><i style="width:${Math.min(100, z ? w / z * 100 : 0)}%"></i></div>`;
const vier = n => `<div class="vier z"><div><div class="gross">${zahl(n.kcal)}</div><small>kcal</small></div><div><div class="gross">${zahl(n.p)} g</div><small>Protein</small></div><div><div class="gross">${zahl(n.c)} g</div><small>Carbs</small></div><div><div class="gross">${zahl(n.f)} g</div><small>Fett</small></div></div>`;
const bild3 = (n, k = '') => `<img class="d3 ${k}" src="img/icons/${n}.webp" alt="">`;
const klick = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

let mt; function meldung(t) { const e = $('#meldung'); e.textContent = t; e.classList.add('an'); clearTimeout(mt); mt = setTimeout(() => e.classList.remove('an'), 2600); }
let vorher = null;
function blatt(html, halten) { if ($('#blatt').hidden) vorher = document.activeElement; if (halten) fuellen($('#inhalt'), html); else { $('#inhalt').innerHTML = html; $('#inhalt').scrollTop = 0; } $('#blatt').hidden = false; document.body.style.overflow = 'hidden'; passen(); }
function blattZu() { $('.huelle').classList.remove('ruhig'); kameraAus(); sg = null; $('#blatt').hidden = true; $('#inhalt').innerHTML = ''; document.body.style.overflow = ''; if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); }
function konfetti() { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; ['#FFC72E', '#F0432F', '#35C77E', '#FFFFFF'].forEach(f => { for (let i = 0; i < 16; i++) { const e = document.createElement('i'); e.className = 'konfetti'; e.style.cssText = `background:${f};left:${Math.random() * 100}vw;animation-duration:${1.6 + Math.random() * 1.8}s;animation-delay:${Math.random() * .5}s`; document.body.append(e); setTimeout(() => e.remove(), 4200); } }); }

/* ---------- Uhren: Satzpause, Cardio, Körbe ---------- */
let uhren = [], ton1;
function piep() { try { ton1 = ton1 || new (window.AudioContext || window.webkitAudioContext)(); [0, .22, .44].forEach(t => { const o = ton1.createOscillator(), g = ton1.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, ton1.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, ton1.currentTime + t + .18); o.connect(g).connect(ton1.destination); o.start(ton1.currentTime + t); o.stop(ton1.currentTime + t + .2); }); navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} }
function uhrStart(id, name, sek, fertig) { try { ton1 = ton1 || new (window.AudioContext || window.webkitAudioContext)(); ton1.resume(); } catch (e) {} uhren = uhren.filter(u => u.id !== id); uhren.push({ id, name, ende: Date.now() + sek * 1000, fertig }); uhrenZeigen(); }
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function uhrenZeigen() {
  const b = $('#uhren');
  if (b.dataset.ids !== uhren.map(u => u.id).join()) { b.dataset.ids = uhren.map(u => u.id).join(); b.innerHTML = uhren.map(u => `<div class="uhr"><span class="gross" id="u-${u.id}"></span><b class="fuell klein">${esc(u.name)}</b><button ${dazu('uhrPlus', u.id)}>+30 s</button><button ${dazu('uhrWeg', u.id)} aria-label="Uhr beenden">${ic('x')}</button></div>`).join(''); }
  uhren.forEach(u => { const e = $('#u-' + u.id); if (e) e.textContent = mmss(Math.max(0, Math.ceil((u.ende - Date.now()) / 1000))); });
}
setInterval(() => { const aus = uhren.filter(u => u.ende <= Date.now()); if (aus.length) { uhren = uhren.filter(u => u.ende > Date.now()); piep(); aus.forEach(u => { meldung(u.name + ': Zeit ist um'); u.fertig && u.fertig(); }); } if (uhren.length || aus.length) uhrenZeigen(); }, 250);

/* ---------- Bausteine ---------- */
function woche(an) {
  const mo = tag(-wochentag());
  return `<div class="woche">${WEEK_PLAN.map((p, i) => { const d = tag(i, mo), ok = Object.values(S.workouts).length && Object.entries(S.workouts).some(([k, w]) => w.di === i && k >= mo); return `<button class="${istGym(i) ? 'gym' : ''} ${ok ? 'ok' : ''} ${d === tag() ? 'heute' : ''} ${i === an ? 'an' : ''}" ${dazu('tag', i)} aria-label="${datum(d, { weekday: 'long' })}: ${esc(p.shortTitle)}${ok ? ', erledigt' : ''}">${p.short}<i></i></button>`; }).join('')}</div>`;
}
function poster(r, gross) { const n = naehrwert(r); return `<button class="poster${gross ? ' gross-p' : ''}${hellText(r.farbe)}" style="background:${r.farbe}" ${dazu('rezept', r.id)}><img src="${korbBild(r)}" alt="" loading="lazy"><span class="text"><h3>${esc(r.name)}</h3><span class="werte z"><span>${n.kcal} kcal</span><span>${n.p} g Protein</span></span></span></button>`; }
/* Die Figur besteht aus fertigen Bildern: Körper, Bauch (atmet) und Gesicht (blinzelt, zieht die Braue hoch).
   Bewegt werden nur transform und opacity, das schafft jedes Handy ohne Ruckeln. */
const stufe10 = n => Math.floor(Math.min(100, Math.max(0, n)) / 10) * 10;
const stelle = p => `left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;height:${p[3]}%`;
function figurBilder(n) { const f = figurName(), s = stufe10(n), k = FIGUR_KARTE[f][s], u = `img/figur/${f}-${s}`; return `<img src="${u}.webp" alt=""><img class="bauch" src="${u}-bauch.webp" alt="" style="${stelle(k.b)}"><i class="ges" style="${stelle(k.g)};background-image:url(${u}-gesicht.webp)"></i>`; }
const live = (n, k = '') => `<button class="fig ${k}" data-n="${n}" ${dazu('tippen')} aria-label="${figur().dein}, ${broKilo(n)} Kilo. Antippen"><span class="fig-k" style="transform:scaleX(${(1 - (Math.min(100, n) - stufe10(n)) * .004).toFixed(3)})">${figurBilder(n)}</span></button>`;
function gesicht(art, ms) { document.querySelectorAll('.ges').forEach(e => { e.className = 'ges ' + art; setTimeout(() => { if (e.classList.contains(art)) e.className = 'ges'; }, ms); }); }
/* Blinzeln alle paar Sekunden, ab und zu die Augenbraue */
(function leben(i) { setTimeout(() => { if (!document.hidden && !document.querySelector('.ges.lach')) gesicht(i % 3 === 2 ? 'hoch' : 'zu', i % 3 === 2 ? 1500 : 130); leben(i + 1); }, 2600 + Math.random() * 2200); })(0);
/* Alle Stufen vorladen, damit beim Schieben nichts nachlädt */
let vorgeladen = ''; function stufenLaden() { const f = figurName(); if (vorgeladen === f) return; vorgeladen = f; for (let s = 0; s <= 100; s += 10) ['', '-bauch', '-gesicht'].forEach(x => { new Image().src = `img/figur/${f}-${s}${x}.webp`; }); }
let blasenUhr;
function sprechen(e) { const n = trainings(), l = SPRUECHE[S.workouts[tag()] ? 'fertig' : n < 15 ? 'anfang' : n < 60 ? 'mitte' : 'ende']; klick(); ton('boing'); gesicht('lach', 1100); e.classList.remove('wackel'); void e.offsetWidth; e.classList.add('wackel'); if (e.closest('#start')) return; $('.blase')?.remove(); const b = document.createElement('span'); b.className = 'blase'; b.textContent = l[Math.floor(Math.random() * l.length)]; e.append(b); clearTimeout(blasenUhr); blasenUhr = setTimeout(() => b.remove(), 2600); }
/* Nur ändern, was wirklich anders ist. Bilder, Fokus und Scrollposition bleiben stehen. */
function flicken(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b); if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(name === 'style' && a.dataset.max)) a.removeAttribute(name);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value) { a.setAttribute(name, value); if (name === 'value' && a !== document.activeElement) a.value = value; }
  if (a.nodeName === 'INPUT' && (a.type === 'range' || a !== document.activeElement) && a.value !== b.value) a.value = b.value;
  abgleich(a, b.childNodes);
}
/* Kinder mit id finden ihr altes Gegenstück wieder, auch wenn davor etwas dazukommt oder wegfällt */
function abgleich(ziel, neue) {
  const B = [...neue]; B.forEach((k, i) => { let a = ziel.childNodes[i]; if (k.id) { const da = [...ziel.children].find(e => e.id === k.id); if (da && da !== a) { ziel.insertBefore(da, a || null); a = da; } } if (a) flicken(a, k); else ziel.append(k); }); while (ziel.childNodes.length > B.length) ziel.lastChild.remove();
}
function fuellen(ziel, html) { const t = document.createElement('template'); t.innerHTML = html; abgleich(ziel, t.content.childNodes); }
/* Kleine Töne, im Gerät erzeugt. In den Einstellungen abschaltbar. */
function ton(art) {
  if (S.tonAus) return; try { ton1 = ton1 || new (window.AudioContext || window.webkitAudioContext)(); ton1.resume(); const t = ton1.currentTime, n = (f, a, d, von = f, form = 'triangle', g = .12) => { const o = ton1.createOscillator(), v = ton1.createGain(); o.type = form; o.frequency.setValueAtTime(von, t + a); o.frequency.exponentialRampToValueAtTime(f, t + a + d * .6); v.gain.setValueAtTime(.0001, t + a); v.gain.exponentialRampToValueAtTime(g, t + a + .008); v.gain.exponentialRampToValueAtTime(.0001, t + a + d); o.connect(v).connect(ton1.destination); o.start(t + a); o.stop(t + a + d + .02); };
    ({ satz() { n(620, 0, .09, 310); n(930, .07, .12); }, boing() { n(90, 0, .28, 260, 'sine', .22); }, fertig() { [523, 659, 784, 1047].forEach((f, i) => n(f, i * .11, i === 3 ? .5 : .16)); } })[art](); } catch (e) {}
}
/* Überschrift so groß setzen, dass sie die Breite füllt und kein Wort zerbricht */
function passen() { document.querySelectorAll('[data-max]').forEach(e => { let g = +e.dataset.max * (innerHeight < 620 ? .72 : 1); e.style.fontSize = g + 'px'; const w = e.clientWidth, s = e.scrollWidth; if (s > w && w) { g = Math.max(20, Math.floor(g * w / s)); e.style.fontSize = g + 'px'; } }); }
document.fonts?.ready.then(() => passen());
const riesig = max => `data-max="${max}"`;
function slide(r) { const n = naehrwert(r); return `<article class="slide${hellText(r.farbe)}" style="background:${r.farbe}"><button class="bildknopf" ${dazu('rezept', r.id)} aria-label="${esc(r.name)} ansehen"><img src="${korbBild(r)}" alt=""></button><div class="unten"><h1 ${riesig(36)}>${esc(r.name)}</h1><p class="z">${n.kcal} kcal, ${n.p} g Protein, ${Math.max(r.k1.m, r.k2.m)} Minuten</p><div class="zeile"><button class="kn hell" ${dazu('rezept', r.id)}>Ansehen</button><button class="kn" ${dazu('schnellZettel', r.id)}>${ic('plus')}Auf den Zettel</button></div></div></article>`; }
/* Ein großer Wert zwischen Minus und Plus. Tippen auf die Zahl öffnet die Eingabe. */
const stellrad = (id, i, k, w, n) => `<div class="stell"><button ${dazu('stell', `${id}|${i}|${k}|-1`)} aria-label="${n} weniger">${ic('minus')}</button><button class="wert z" ${dazu('wert', `${id}|${i}|${k}`)} aria-label="${n} eintippen"><b>${zahl(w, 2)}</b><small>${n}</small></button><button ${dazu('stell', `${id}|${i}|${k}|1`)} aria-label="${n} mehr">${ic('plus')}</button></div>`;
const schritt = (ex, k) => k === 'kg' ? (ex.defaultKg < 20 ? 1 : 2.5) : k === 'sek' ? 5 : 1;
function satzWert(id, i, k, n) { const ex = exFinden(id), s = saetze(V.tag, ex), alt = s[i][k]; s[i][k] = n; if (!s[i].ok) for (let j = i + 1; j < s.length; j++) if (!s[j].ok && s[j][k] === alt) s[j][k] = n; verlaufSchreiben(V.tag, ex); trainingPruefen(V.tag); sichern(); neu(); }
function trainingsBuehne(di, p, f) {
  const kopf = `<div class="kopf"><h2>Training</h2><button class="rund" ${dazu('trainingInfo')} aria-label="Trainingsverlauf">${ic('uhr')}</button></div>${woche(di)}`, offen = ex => ex.mode === 'cardio' ? !S.cardio[cardioKey(di, ex)] : saetze(di, ex).some(x => !x.ok), titel = { rest: 'Pause', steps: '10.000 Schritte', outdoor: 'Raus gehen' }[p.type] || p.shortTitle;
  const ex = (p.exercises || []).find(offen) || (p.type === 'cardio' && f.ok < f.n ? { id: 'tag', name: 'Fahrradergometer', mode: 'cardio', targetMin: p.targetMin, ganz: true } : null);
  if (!ex) { const gut = istGym(di) && f.n > 0; return `<section class="buehne geraet fertig">${kopf}${live(trainings())}<h1 ${riesig(63)}>${gut ? 'Alles abgehakt' : esc(titel)}</h1></section>`; }
  const c = ex.mode === 'cardio', s = c ? null : saetze(di, ex), i = c ? 0 : s.findIndex(x => !x.ok), x = c ? null : s[i], nm = (ex.ganz ? ex.name : exName(ex)).replace(/\s*\(.*?\)/g, ''), frisch = V.geraet !== ex.id; V.geraet = ex.id; const lz = c ? null : letztes(ex), l0 = lz?.s?.[Math.min(i, lz.s.length - 1)] ? (ex.mode === 'time' ? lz.s[Math.min(i, lz.s.length - 1)].sek + ' s' : `${zahl(lz.s[Math.min(i, lz.s.length - 1)].kg, 1)} kg × ${lz.s[Math.min(i, lz.s.length - 1)].reps}`) : '';
  const knopf = c ? `<button class="kn haupt breit" ${dazu('cardioStart', cardioKey(di, ex.ganz ? null : ex) + '|' + ex.targetMin + '|' + ex.name + '|' + di)}>${ic('uhr')}${ex.targetMin} Minuten starten</button>` : !kennt(ex) ? `<button class="kn haupt breit" ${dazu('startFinden', ex.id)}>Startgewicht finden</button>` : `<div class="regler ${ex.mode === 'time' ? 'eins' : ''}">${ex.mode === 'time' ? stellrad(ex.id, i, 'sek', x.sek, 'Sekunden') : stellrad(ex.id, i, 'kg', x.kg, 'kg') + stellrad(ex.id, i, 'reps', x.reps, 'Wdh')}</div><button class="kn haupt breit" ${dazu('satz', ex.id + '|' + i)}>${ic('haken')}Satz ${i + 1} geschafft</button>`;
  return `<section class="buehne geraet">${kopf}<button class="mitte${frisch ? ' rein' : ''}" ${dazu('exInfo', ex.id)} aria-label="${esc(nm)} in 3D ansehen"><img src="img/gross/${bewegungVon(ex)}.webp" alt=""><i>${ic('spiel')}3D</i></button>
  <div><h1 ${riesig(45)}>${esc(nm)}</h1><p class="z">${c ? 'Locker, du kannst dich noch unterhalten' : `Satz ${i + 1} von ${s.length}${l0 ? ', letztes Mal ' + l0 : ''}`}</p></div>${knopf}</section>`;
}
function boxenReihe() {
  if (!S.boxen.length) return '';
  return `<div class="reihe">${S.boxen.map(b => { const r = REZEPTE.find(x => x.id === b.r), rest = boxTage(r) - Math.round((new Date(tag()) - new Date(b.d)) / 864e5); return `<button class="poster${hellText(r.farbe)}" style="background:${r.farbe}" ${dazu('box', b.id)}><img src="${korbBild(r)}" alt=""><span class="marke">${b.n} ${b.n === 1 ? 'Box' : 'Boxen'}</span><span class="text"><h3>${esc(r.name)}</h3><span class="werte">${rest < 0 ? 'Zu alt, besser weg' : rest === 0 ? 'Heute essen' : `Noch ${rest} ${rest === 1 ? 'Tag' : 'Tage'} gut`}</span></span></button>`; }).join('')}</div>`;
}
const mensaZeile = (g, i, d) => { const n = mensaSchaetzung(g.n), b = beilagenVon(g), k = n ? n.kcal + (n.extra ? b.reduce((s, x) => s + x.kcal, 0) : 0) : 0; return `<button class="eintrag" ${dazu('mensaPlan', d + '|' + i)}><span class="fuell"><b>${esc(g.n)}</b><small>${esc([g.l, ...(g.b || [])].filter(Boolean).join(', '))}</small></span><span class="kcal z">${k ? 'ca. ' + zahl(k) : 'öffnen'}</span></button>`; };

/* ---------- Seiten ---------- */
const SEITEN = {
  heute() {
    const di = wochentag(), p = WEEK_PLAN[di], f = fortschritt(di), s = summe(tag()), n = trainings(), gym = istGym(di), fertig = gym && !!S.workouts[tag()], m = (MENSA.tage || {})[tag()], l = liste().filter(x => !x.zuhause), offen = l.filter(x => !x.ok).length;
    const rest = S.ziel.kcal - s.kcal, offeneUeb = (p.exercises || []).filter(ex => ex.mode === 'cardio' ? !S.cardio[cardioKey(di, ex)] : saetze(di, ex).some(x => !x.ok));
    const titel = fertig ? 'Heute erledigt' : { rest: 'Pause', steps: '10.000 Schritte', outdoor: 'Raus gehen' }[p.type] || p.shortTitle;
    return `<section class="buehne heute"><div class="kopf"><div><b class="logo">FORM.</b><div class="klein">${datum(tag())}</div></div><button class="rund" ${dazu('einstellungen')} aria-label="Einstellungen">${ic('rad')}</button></div>
    <h1 ${riesig(60)}>${esc(titel)}</h1>${live(n)}<div class="fussleiste"><p>${fertig ? `${figur().dein} wiegt jetzt ${broKilo(n)} kg.` : p.type === 'strength' ? `${f.n} Sätze, ${esc(p.duration)}` : esc(p.duration)}</p><button class="kn haupt" ${dazu('los')}>${fertig ? 'Training ansehen' : gym ? (f.ok ? `Weiter bei ${f.ok} von ${f.n}` : 'Training starten') : 'Plan ansehen'}</button></div></section><div class="lage">
    ${S.creatinAn && !S.creatin[tag()] ? `<div class="block creatin"><span class="fuell"><b>Creatin</b><small class="leise">1 Scoop, heute noch offen</small></span><button class="kn flach gut" ${dazu('creatin')}>${ic('haken')}Genommen</button></div>` : ''}
    ${deinTag()}
    ${S.profil ? '' : `<div class="block"><div class="leer"><h2>Ziele auf dich einstellen</h2><p class="leise ab">Gerade rechnet die App mit Standardwerten. Mit Größe, Gewicht und Alter bekommst du eigene.</p><button class="kn haupt" ${dazu('profil')}>Meine Ziele ausrechnen</button></div></div>`}
    <div class="block"><div class="messer"><div><div class="gross" style="font-size:min(46px,11.5vw)" data-rest="${rest}">${zahl(Math.abs(rest))}</div><div class="leise">kcal ${rest >= 0 ? 'übrig' : 'über dem Ziel'}</div></div><button class="kn haupt" ${dazu('suche', slotJetzt())}>${ic('plus')}Essen</button></div><div class="ab">${balken(s.kcal, S.ziel.kcal)}</div>${makros(s)}</div>
    ${p.type === 'strength' && !fertig ? `<div class="block"><h2>Als Nächstes</h2><div class="liste ab">${offeneUeb.slice(0, 3).map(ex => { const c = ex.mode === 'cardio', st = c ? [{ ok: S.cardio[cardioKey(di, ex)] }] : saetze(di, ex); return `<button class="eintrag" ${dazu('zuUebung', ex.id)}><img class="mini" src="img/uebungen/${bewegungVon(ex)}.webp" alt=""><span class="fuell"><b>${esc(exName(ex))}</b><small class="z">${c ? ex.targetMin + ' Minuten' : ex.mode === 'time' ? `${st.length} × ${st[0].sek} Sekunden` : `${st.length} × ${esc(ex.reps)} mit ${zahl(st[0].kg, 1)} kg`}</small></span><span class="punkte">${st.map(x => `<i class="${x.ok ? 'ok' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div>${offeneUeb.length > 3 ? `<button class="mehr" ${dazu('los')}>Alle ${offeneUeb.length} offenen Übungen</button>` : ''}</div>` : ''}
    ${zuckerKarte()}
    <div class="block duo">${zaehler()}</div>
    ${S.boxen.length ? `<div class="block"><h2>Boxen im Kühlschrank</h2></div>${boxenReihe()}` : ''}
    ${m && m.length ? `<div class="block"><h2>Heute in der Mensa</h2><p class="leise klein" style="margin-top:6px">Campus Rotenbühl, Kalorien geschätzt</p><div class="liste ab">${m.map((g, i) => mensaZeile(g, i, tag())).join('')}</div></div>` : ''}
    ${offen ? `<div class="block"><button class="leer zwischen" style="width:100%" ${dazu('zuListe')}><span><h2>${offen} ${offen === 1 ? 'Sache' : 'Sachen'} einkaufen</h2><span class="leise">bei ${MAERKTE[S.markt].name}</span></span>${ic('rechts')}</button></div>` : ''}
    <div class="block"><h2>Kochen für die nächsten Tage</h2></div><div class="reihe">${tipps().map(r => poster(r, true)).join('')}</div>
    <div class="block"><p class="leise">Spruch von heute</p><h2 class="ab" style="font-size:32px;margin-top:6px">${esc(zitat())}</h2></div></div>`;
  },
  training() {
    const di = V.tag, p = WEEK_PLAN[di], f = fortschritt(di), gym = istGym(di);
    let k = '';
    if (p.type === 'strength') k = aufwaermen(p) + p.exercises.map(ex => uebung(di, ex)).join('');
    else if (p.type === 'steps') k = `<div class="duo ab">${zaehler()}</div>`;
    else if (p.type === 'rest') k = `<div class="leer ab"><h2>Heute wächst der Muskel</h2><p class="leise ab">Guter Tag, um Boxen für die nächsten Tage vorzukochen.</p><button class="kn haupt" ${dazu('tab', 'kueche')}>Rezepte ansehen</button></div>`;
    else k = cardioKarte(di, { targetMin: p.targetMin, name: p.shortTitle }, true);
    return `${trainingsBuehne(di, p, f)}<div class="lage">
    <div class="block"><div class="zwischen"><h2>${esc(p.label.replace(' · ', ': ').replace(/ · /g, ' + '))}</h2>${f.n && p.type === 'strength' ? `<span class="gross z" style="font-size:30px" id="stand">${f.ok}/${f.n}</span>` : ''}</div><p class="leise" style="margin-top:6px">${esc(p.note)}</p>${f.n > 1 ? `<div class="ab">${balken(f.ok, f.n)}</div>` : ''}${k}
    ${gym && S.workouts[tag()]?.di === di ? `<div class="leer ab" style="background:var(--minze);color:var(--dunkel)"><h2>Alles abgehakt</h2><p>${figur().dein} ist wieder etwas leichter: ${broKilo(trainings())} kg.</p></div>` : ''}</div></div>`;
  },
  kueche() {
    const kopf = `<div class="kopf"><h2>Küche</h2><button class="rund" ${dazu('teilen')} aria-label="Einkaufszettel teilen">${ic('teilen')}</button></div><div class="chips">${[['rezepte', 'Rezepte'], ['liste', `Einkaufszettel${liste().filter(x => !x.ok && !x.zuhause).length ? ' (' + liste().filter(x => !x.ok && !x.zuhause).length + ')' : ''}`], ['vorrat', 'Mein Buch']].map(([k, n]) => `<button class="chip ${V.kueche === k ? 'an' : ''}" ${dazu('kueche', k)}>${n}</button>`).join('')}</div>`;
    if (V.kueche !== 'rezepte') return `<div class="flachkopf">${kopf}</div>` + KUECHE[V.kueche]();
    return `<section class="buehne kinosaal"><div class="darauf">${kopf}</div><div class="kino">${tipps().map(slide).join('')}</div></section><div class="lage">${KUECHE.rezepte()}</div>`;
  },
  essen() {
    const d = V.essenTag, s = summe(d), rest = S.ziel.kcal - s.kcal, e = S.tagebuch[d] || [];
    const zu = rest < 0, z = zahl(Math.abs(rest));
    return `<section class="buehne essen"><div class="kopf"><h2>${d === tag() ? 'Heute' : d === tag(-1) ? 'Gestern' : datum(d, { weekday: 'short', day: 'numeric', month: 'numeric' })}</h2><div class="zeile"><button class="rund" ${dazu('essenTag', -1)} aria-label="Tag zurück">${ic('links')}</button><button class="rund" ${dazu('essenTag', 1)} aria-label="Tag vor">${ic('rechts')}</button></div></div>
    <div><div class="tafel ${zu ? 'zu' : ''}" data-rest="${rest}" role="img" aria-label="${z} Kilokalorien">${tafel(z)}</div><p>kcal ${zu ? 'über dem Ziel' : 'übrig'}. ${zahl(s.kcal)} von ${zahl(S.ziel.kcal)} gegessen</p>${balken(s.kcal, S.ziel.kcal)}</div>${makros(s)}
    <div class="koerbe"><button class="kn" ${dazu('scan', 'essen')}>${ic('scan')}Scannen</button><button class="kn" ${dazu('mensa')}>${ic('essen')}Mensa</button></div></section><div class="lage">
    ${SLOTS.map(sl => { const l = e.filter(x => x.slot === sl); return `<div class="block"><div class="zwischen"><h2>${sl}</h2><div class="zeile"><span class="leise z">${l.length ? zahl(l.reduce((a, x) => a + x.kcal, 0)) + ' kcal' : ''}</span><button class="rund" ${dazu('suche', sl)} aria-label="${sl} eintragen">${ic('plus')}</button></div></div>${l.length ? `<div class="liste">${l.map(x => `<button class="eintrag" ${dazu('eintrag', x.id)}><span class="fuell"><b>${esc(x.name)}</b><small class="z">${x.g ? zahl(x.g) + ' g, ' : ''}${zahl(x.p)} g Protein</small></span><span class="kcal z">${zahl(x.kcal)}</span></button>`).join('')}</div><button class="mehr" ${dazu('mahlMerken', sl)}>Als Mahlzeit merken</button>` : (g => g ? `<button class="kn flach ab" ${dazu('wieLetztes', sl)}>${g.t === tag(-1, d) ? 'Wie am Tag davor' : 'Wie am ' + datum(g.t, { weekday: 'long' })}, ${zahl(g.kcal)} kcal</button>` : '')(letzteMahlzeit(d, sl))}</div>`; }).join('')}
    ${!e.length && (S.tagebuch[tag(-1, d)] || []).length ? `<div class="block"><button class="kn breit" ${dazu('kopieren')}>Alles vom Vortag übernehmen</button></div>` : ''}<div class="block duo">${zaehler(d)}</div></div>`;
  },
  bro() {
    const n = trainings(), z = V.bro ?? n, st = broStufe(z), nx = stufen().find(s => s[0] > n), t = trend(), jetzt = t[t.length - 1], v = verbrauch();
    return `<section class="buehne figurbuehne"><div class="kopf"><h1 ${riesig(38)}>${esc(st[1])}</h1><button class="rund" ${dazu('einstellungen')} aria-label="Einstellungen">${ic('rad')}</button></div>${live(z)}</section><div class="lage">
    <div class="block"><div class="zwischen"><div><div class="gross kilos">${broKilo(z)} kg</div><div class="leise">${V.bro !== null ? `Vorschau nach ${z} Trainings` : `${n} ${n === 1 ? 'Training' : 'Trainings'} geschafft`}</div></div><button class="kn flach" ${V.bro === null ? 'hidden' : ''} ${dazu('broEcht')}>Zurück zu jetzt</button></div><p class="ab">${esc(st[2])}</p><p class="leise ab">${V.bro !== null ? 'Schieb den Regler und schau, was noch kommt.' : nx ? `Noch ${nx[0] - n} ${nx[0] - n === 1 ? 'Training' : 'Trainings'} bis „${esc(nx[1])}“.` : 'Mehr geht nicht. Jetzt halten.'}</p>
    <label class="ab" style="display:block"><span class="leise klein">In die Zukunft schauen</span><input type="range" min="0" max="100" value="${z}" id="broRegler"></label></div>
    <div class="block"><h2>Wer trainiert mit dir?</h2><div class="figuren" role="group">${Object.entries(FIGUREN).map(([k, F]) => `<button class="${figur() === F ? 'an' : ''}" aria-pressed="${figur() === F}" ${dazu('figur', k)}><span class="bro">${figurBild(n, F)}</span><b>${F.name}</b></button>`).join('')}</div>${figur().ruf ? `<p class="ab"><b lang="vi">${figur().ruf[0][0]}</b> <span class="leise">${figur().ruf[0][1]}</span></p>` : ''}</div>
    <div class="block"><div class="zwischen"><div><h2>Dein Gewicht</h2><div class="gross z" style="margin-top:8px">${jetzt ? zahl(jetzt.kg, 1) + ' kg' : 'Noch leer'}</div></div><button class="kn haupt" ${dazu('wiegen')}>Eintragen</button></div>${gewichtKurve(t)}
    ${jetzt ? `<p class="leise klein ab">Trend ${zahl(jetzt.t, 1)} kg, Ziel ${zahl(S.ziel.kg, 1)} kg. Der Trend glättet Tagesschwankungen.</p>` : ''}<p class="ab">${v ? `Du verbrauchst geschätzt <b>${zahl(v)} kcal</b> am Tag, berechnet aus deinem Essen und deinem Gewichtstrend.` : '<span class="leise klein">Nach zwei Wochen mit Essen und Gewicht rechnet die App hier deinen echten Tagesverbrauch aus.</span>'}</p></div>
    <div class="block"><h2>Dein Jahr</h2><p class="leise klein" style="margin:6px 0 12px">Trainings dieses Jahr: ${Object.keys(S.workouts).filter(d => d.startsWith(tag().slice(0, 4))).length}. Wochen in Folge mit mindestens drei: ${wochenSerie()}</p>${jahrBild()}</div>
    <div class="block"><h2>Bestleistungen</h2>${rekorde()}</div></div>`;
  }
};
/* Anzeigetafel mit Klappziffern */
const tafel = z => [...String(z).replace(/\D/g, '').padStart(4, ' ')].map(c => `<i class="${c === ' ' ? 'aus' : ''}">${c === ' ' ? '0' : c}</i>`).join('');
const KUECHE = {
  rezepte() {
    const b = S.plan.filter(x => x.st === 'bereit');
    return `${b.length ? `<div class="block"><h2>Eingekauft, bereit zum Kochen</h2></div><div class="reihe">${b.map(x => poster(REZEPTE.find(r => r.id === x.r))).join('')}</div>` : ''}${S.boxen.length ? `<div class="block"><h2>Im Kühlschrank</h2></div>${boxenReihe()}` : ''}
    ${REIHEN.map(([n, f]) => `<div class="block"><h2>${n}</h2></div><div class="reihe">${REZEPTE.filter(f).map(r => poster(r)).join('')}</div>`).join('')}`;
  },
  liste() {
    const l = liste(), offen = l.filter(x => !x.ok && !x.zuhause), ok = l.filter(x => x.ok), da = l.filter(x => x.zuhause && !x.ok), sum = l.filter(x => !x.eigen && !x.zuhause).map(x => (S.preise[S.markt + ':' + x.k] || 0) * x.packs).reduce((a, b) => a + b, 0), pl = S.plan.filter(x => x.st === 'liste');
    const zeile = x => `<div class="artikel ${x.ok ? 'an' : ''}"><button class="tick ${x.ok ? 'an' : ''}" ${dazu('abhaken', x.k)} aria-label="${esc(x.name)} ${x.ok ? 'zurücklegen' : 'gekauft'}" aria-pressed="${x.ok}"><span class="haken ${x.ok ? 'an' : ''}">${ic('haken')}</span></button><button class="eintrag" ${x.eigen ? dazu('eigenWeg', x.k) : dazu('ware', x.k)}><span class="fuell"><b>${esc(x.name)}</b><small class="z">${x.eigen ? 'Selbst notiert' : `${x.packs}× ${esc(x.w.packText)}, ${zahl(x.w.kcal)} kcal je 100 g`}</small></span>${x.eigen ? ic('muell') : x.w.echt ? `<span style="color:var(--minze)">${ic('scan')}</span>` : ''}</button></div>`;
    return `<div class="chips ab">${Object.entries(MAERKTE).map(([k, m]) => `<button class="chip ${S.markt === k ? 'an' : ''}" ${S.markt === k ? `style="background:${m.farbe}"` : ''} ${dazu('markt', k)}>${m.name}</button>`).join('')}</div>
    <div class="block" style="margin-top:16px"><div class="zwischen"><div class="zeile"><button class="chip ${S.bio ? '' : 'an'}" ${dazu('bio', '')}>Günstig</button><button class="chip ${S.bio ? 'an' : ''}" ${dazu('bio', '1')}>Bio</button></div>${sum ? `<span class="z"><b>ca. ${sum.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</b></span>` : ''}</div>
    ${pl.length ? `<div class="liste ab">${pl.map(x => { const r = REZEPTE.find(y => y.id === x.r); return `<div class="zwischen" style="padding:8px 0"><button class="fuell" ${dazu('rezept', r.id)}><b>${esc(r.name)}</b></button><div class="stepper"><button ${dazu('planPort', x.id + '|-1')} aria-label="Weniger Portionen">${ic('minus')}</button><b>${x.n}</b><button ${dazu('planPort', x.id + '|1')} aria-label="Mehr Portionen">${ic('plus')}</button></div></div>`; }).join('')}</div>` : ''}
    <form class="zeile ab" data-form="eigen"><input name="t" placeholder="Noch was? Zum Beispiel Klopapier" autocomplete="off" aria-label="Eigener Artikel"><button class="rund" style="background:var(--butter);color:var(--dunkel)" aria-label="Hinzufügen">${ic('plus')}</button></form></div>
    ${!l.length ? `<div class="block"><div class="leer"><h2>Der Zettel ist leer</h2><p class="leise ab">Such dir ein Rezept aus. Die Zutaten landen mit passenden Packungen hier.</p><button class="kn haupt" ${dazu('kueche', 'rezepte')}>Rezept aussuchen</button></div></div>` : ''}
    ${GAENGE.map(g => { const t = offen.filter(x => x.gang === g); return t.length ? `<div class="block" style="margin-top:22px"><h3>${g}</h3><div class="liste">${t.map(zeile).join('')}</div></div>` : ''; }).join('')}
    ${ok.length ? `<div class="block"><h3>Im Wagen</h3><div class="liste">${ok.map(zeile).join('')}</div><button class="kn haupt breit ab" ${dazu('einkaufFertig')}>Einkauf abschließen</button></div>` : ''}
    ${da.length ? `<div class="block"><h3>Hast du noch zu Hause</h3><div class="liste">${da.map(x => `<button class="eintrag" ${dazu('fehlt', x.k)}><span class="fuell"><b>${esc(x.w.name)}</b><small class="z">${zahl(S.vorrat[x.k])} g da. Antippen, wenn es doch fehlt</small></span></button>`).join('')}</div></div>` : ''}`;
  },
  vorrat() {
    const v = Object.entries(S.vorrat).filter(([k, g]) => g > 0 && ZUTATEN[k]), b = {}; S.buch.slice(0, 80).forEach(x => (b[x.d] = b[x.d] || []).push(x));
    const a = Object.values(S.artikel).sort((x, y) => x.name.localeCompare(y.name, 'de'));
    if (!v.length && !S.buch.length && !a.length) return `<div class="block"><div class="leer"><h2>Hier wächst dein Buch</h2><p class="leise ab">Alles, was du auf dem Einkaufszettel abhakst oder scannst, wird hier mit Kalorien gespeichert.</p><button class="kn haupt" ${dazu('scan', 'essen')}>${ic('scan')}Ersten Artikel scannen</button></div></div>`;
    return `${v.length ? `<div class="block"><h2>Vorrat zu Hause</h2><div class="liste">${v.map(([k, g]) => `<div class="eintrag"><span class="fuell"><b>${esc(ZUTATEN[k].name)}</b><small class="z">${zahl(g)} g übrig</small></span><button class="rund" ${dazu('vorratWeg', k)} aria-label="${esc(ZUTATEN[k].name)} ist leer">${ic('muell')}</button></div>`).join('')}</div></div>` : ''}
    ${a.length ? `<div class="block"><h2>Meine Artikel</h2><div class="liste">${a.map(x => `<button class="eintrag" ${dazu('artikel', x.id)}><span class="fuell"><b>${esc(x.name)}</b><small class="z">je 100 g: ${zahl(x.kcal)} kcal, ${zahl(x.p, 1)} g Protein</small></span></button>`).join('')}</div></div>` : ''}
    ${S.buch.length ? `<div class="block"><h2>Einkäufe</h2>${Object.entries(b).map(([d, l]) => `<h3 class="ab">${datum(d, { weekday: 'long', day: 'numeric', month: 'numeric' })}</h3><div class="liste">${l.map(x => `<div class="eintrag"><span class="fuell"><b>${esc(x.name)}</b><small>${MAERKTE[x.markt].name}${x.packs ? `, ${x.packs}×` : ''}</small></span></div>`).join('')}</div>`).join('')}</div>` : ''}`;
  }
};
function makros(s) { return `<div class="makros z klein leise"><div><b style="color:var(--text)">${zahl(s.p)} / ${S.ziel.p} g</b>${balken(s.p, S.ziel.p, 'p')}Protein</div><div><b style="color:var(--text)">${zahl(s.c)} / ${S.ziel.c} g</b>${balken(s.c, S.ziel.c, 'c')}Carbs</div><div><b style="color:var(--text)">${zahl(s.f)} / ${S.ziel.f} g</b>${balken(s.f, S.ziel.f, 'f')}Fett</div></div>`; }
function zaehler(d = tag()) { return `<div class="zaehler"><b>Wasser</b><div class="gross z">${zahl((S.wasser[d] || 0) / 1000, 2)} l</div>${balken(S.wasser[d] || 0, S.ziel.wasser, 'c')}<div class="zwischen ab"><button class="rund" style="background:var(--hell)" ${dazu('wasser', d + '|-250')} aria-label="250 ml weniger">${ic('minus')}</button><button class="rund" style="background:var(--himmel);color:var(--dunkel)" ${dazu('wasser', d + '|250')} aria-label="250 ml mehr">${ic('plus')}</button></div></div><div class="zaehler"><b>Schritte</b><div class="gross z">${zahl(S.schritte[d] || 0)}</div>${balken(S.schritte[d] || 0, S.ziel.schritte, 'f')}<button class="kn flach breit ab" ${dazu('schritte', d)}>Eintragen</button></div>`; }
function wuerfel(d) {
  const z = S.zucker[d], n = datum(d, { weekday: 'long', day: 'numeric', month: 'long' }), f = z === 'frei' ? ['#4BDB92', '#2FB776', '#229560'] : z === 'doch' ? ['#F0432F', '#C93222', '#A32618'] : ['#2E72CB', '#1C5CB0', '#174F9A'];
  return `<button class="wuerfel ${d === tag() ? 'heute' : ''}" ${dazu('zuckerTag', d)} aria-label="${n}: ${z === 'frei' ? 'ohne Zucker' : z === 'doch' ? 'Zucker gegessen' : 'nicht eingetragen'}. Antippen zum Ändern"><svg viewBox="0 0 40 42" aria-hidden="true"><path d="M20 2 37 11 20 20 3 11Z" fill="${f[0]}"/><path d="M3 11 20 20V40L3 31Z" fill="${f[1]}"/><path d="M37 11 20 20V40L37 31Z" fill="${f[2]}"/>${z === 'frei' ? '<path d="m13 11 5 3.5 9-7" fill="none" stroke="#0A1F3D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' : z === 'doch' ? '<path d="m15 8 10 6M25 8 15 14" stroke="#0A1F3D" stroke-width="3" stroke-linecap="round"/>' : ''}</svg><span>${datum(d, { weekday: 'short' }).slice(0, 2)}</span></button>`;
}
function zuckerKarte() {
  const s = zuckerSerie(), h = S.zucker[tag()], nx = ZUCKER_ZIELE.find(z => z > s), sues = suessHeute(), hat = Object.keys(S.zucker).length;
  return `<div class="block" id="zucker"><div class="zwischen"><h2>Ohne Zucker</h2><button class="rund" ${dazu('zuckerInfo')} aria-label="Zucker-Verlauf">${ic('wuerfel')}</button></div>
  <div class="zeile ab" style="align-items:flex-end"><span class="gross z" style="font-size:64px">${s}</span><span class="leise" style="padding-bottom:9px">${s === 1 ? 'Tag' : 'Tage'} am Stück${s && nx ? `<br>noch ${nx - s} bis ${nx}` : ''}</span></div>
  <div class="wuerfelreihe">${[-6, -5, -4, -3, -2, -1, 0].map(o => wuerfel(tag(o))).join('')}</div>
  ${h ? `<p class="ab">${h === 'frei' ? 'Heute ist sauber. Stark.' : 'Heute gab es Zucker. Morgen startet die nächste Serie.'} <button style="text-decoration:underline;font-weight:700;min-height:44px" ${dazu('zuckerSetzen', '')}>Ändern</button></p>` : `<div class="zuckerknoepfe ab"><button class="kn gut" ${dazu('zuckerSetzen', 'frei')}>${ic('haken')}Heute ohne Zucker</button><button class="kn" ${dazu('zuckerSetzen', 'doch')}>Es gab Zucker</button></div>`}
  ${sues.length && h !== 'doch' ? `<p class="hinweis">Im Tagebuch steht heute: ${esc(sues.slice(0, 2).join(', '))}. Da ist meistens Zucker drin.</p>` : ''}${hat && !S.zucker[tag(-1)] ? '<p class="leise klein ab">Gestern fehlt noch. Tipp auf den Würfel, um es nachzutragen.</p>' : ''}</div>`;
}
function zuckerFeier(vorher) { const s = zuckerSerie(); if (s > vorher && ZUCKER_ZIELE.includes(s)) { konfetti(); meldung(`${s} Tage ohne Zucker!`); } }
function zuckerBlatt(halten) {
  const w = [], mo = tag(-wochentag()), alle = Object.keys(S.zucker), frei = alle.filter(d => S.zucker[d] === 'frei').length;
  for (let i = -28; i < 7; i++) { const d = tag(i, mo); w.push(d > tag() ? '<span></span>' : wuerfel(d)); }
  blatt(`<h2>Ohne Zucker</h2><div class="vier z ab" style="grid-template-columns:repeat(3,1fr)"><div><div class="gross">${zuckerSerie()}</div><small>Tage am Stück</small></div><div><div class="gross">${zuckerRekord()}</div><small>Rekord</small></div><div><div class="gross">${frei}</div><small>Tage gesamt</small></div></div>
  <h3 class="ab2">Letzte fünf Wochen</h3><p class="leise klein" style="margin-top:4px">Antippen wechselt zwischen ohne Zucker, Zucker gegessen und leer.</p><div class="wuerfelreihe">${w.join('')}</div>
  <h3 class="ab2">Was zählt als Zucker?</h3><p class="ab">Zugesetzter Zucker: Süßes, Softdrinks, gesüßter Joghurt, viele Soßen. Auch Honig, Sirup und Saft zählen mit. Ganzes Obst und Milch natur sind in Ordnung.</p><p class="leise ab">Auf Zutatenlisten heißt er auch Glukosesirup, Dextrose, Maltodextrin, Fruktose oder Invertzucker. Beim Scannen zeigt die App dir den Zucker pro 100 g.</p>`, halten);
}
function tipps() { const rnd = zufall(tag()); return REZEPTE.map(r => [rnd(), r]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]); }
function ring(an, icon) { const u = 2 * Math.PI * 21, voll = an >= 1; return `<span class="ring ${voll ? 'voll' : ''}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/>${an > 0 && !voll ? `<circle class="w" cx="24" cy="24" r="21" stroke-dasharray="${u * an} ${u}"/>` : ''}</svg>${bild3(icon)}${voll ? `<i>${ic('haken')}</i>` : ''}</span>`; }
const TAG_ICON = { training: 'hantel', schritte: 'schuh', essen: 'apfel', wasser: 'flasche', zucker: 'zucker', creatin: 'scoop' };
function deinTag() {
  const l = tagesPunkte(), ok = l.filter(x => x.an >= 1).length, spaet = new Date().getHours() >= 19;
  return `<div class="block"><div class="zwischen"><h2>Dein Tag</h2><span class="leise z">${ok} von ${l.length}</span></div><div class="tagreihe" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(x => `<button ${dazu('tagPunkt', x.k)} aria-label="${x.n}: ${esc(x.text)}">${ring(x.an, TAG_ICON[x.k])}<span>${x.n}</span></button>`).join('')}</div>${spaet && !S.abschluss[tag()] ? `<button class="kn breit ab" ${dazu('abschluss')}>Tag abschließen</button>` : ''}</div>`;
}
function abschlussBlatt() {
  const l = tagesPunkte(), ok = l.filter(x => x.an >= 1).length, mo = WEEK_PLAN[wochentag(tag(1))], alle = ok === l.length, z = zuckerSerie();
  blatt(`<h1>${alle ? 'Perfekter Tag' : ok >= l.length / 2 ? 'Guter Tag' : 'Morgen geht’s weiter'}</h1>${live(trainings(), 'klein')}
  <div class="liste">${l.map(x => `<div class="eintrag"><span class="haken ${x.an >= 1 ? 'an' : ''}">${ic('haken')}</span><span class="fuell"><b>${x.n}</b><small class="z">${esc(x.text)}</small></span></div>`).join('')}</div>
  ${z > 1 ? `<p class="ab">${z} Tage ohne Zucker am Stück.</p>` : ''}<p class="ab"><b>Morgen:</b> ${esc({ rest: 'Pause', steps: '10.000 Schritte', outdoor: 'Raus gehen' }[mo.type] || mo.shortTitle)}${mo.type === 'strength' ? ', ' + esc(mo.duration) : ''}</p><div class="fuss"><button class="kn haupt breit" ${dazu('gutNacht')}>Gute Nacht</button></div>`);
  if (alle) konfetti();
}
/* Zahl läuft vom alten zum neuen Wert */
function zaehlen(el, von, bis, ms = 650, form = zahl) { if (!el || von === bis || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (el && !el.classList.contains('tafel')) el.textContent = form(bis); return; } const t0 = performance.now(), f = t => { if (!el.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0) / ms)); const w = form(Math.round(von + (bis - von) * (1 - (1 - u) ** 3))); if (el.classList.contains('tafel')) el.innerHTML = tafel(w); else el.textContent = w; if (u < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
function aufwaermen(p) {
  const offen = p.exercises.filter(ex => !kennt(ex)), w = S.warm[tag()];
  return `${offen.length ? `<div class="leer ab"><h2>Startgewichte finden</h2><p class="leise ab">Bei ${offen.length} ${offen.length === 1 ? 'Übung' : 'Übungen'} kennt die App dein Gewicht noch nicht. Du fängst leicht an und tippst sie nacheinander an.</p><button class="kn haupt" ${dazu('startFinden', offen[0].id)}>Jetzt anfangen</button></div>` : ''}
  <div class="uebung ${w ? 'fertig' : ''}"><div class="zeile"><div class="fuell"><h3>Aufwärmen</h3><p class="leise klein" style="margin-top:4px">5 Minuten locker aufs Rad, dann Arme und Hüfte kreisen. Zählt nicht zu den Sätzen.</p></div><button class="tickt ${w ? 'an' : ''}" style="width:58px;flex:none" ${dazu('warm')} aria-pressed="${!!w}" aria-label="Aufgewärmt">${ic('haken')}</button></div></div>`;
}
function warmSatz(ex, s) { if (ex.mode || ex.restSec < 90 || s.some(x => x.ok) || !kennt(ex)) return ''; const kg = runden(s[0].kg * .5, ex); return kg < s[0].kg ? `<p class="leise klein ab">Vorher ein Aufwärmsatz: 12 × ${zahl(kg, 1)} kg</p>` : ''; }
function cardioKarte(di, ex, ganz) {
  const k = cardioKey(di, ganz ? null : ex), ok = !!S.cardio[k];
  return `<div class="uebung ${ok ? 'fertig' : ''}" id="ex-${ex.id || 'tag'}"><div class="zeile"><button class="vorschau" ${dazu('exInfo', ex.id || 'tag')} aria-label="In 3D ansehen"><img src="img/uebungen/${bewegungVon({ id: ex.id || 'tag' })}.webp" alt="" loading="lazy"><i>${ic('spiel')}</i></button><div class="fuell"><h3>${esc(ex.id ? exName(ex) : ex.name)}</h3><p class="leise klein" style="margin-top:4px">${ex.targetMin} Minuten, du kannst dich dabei noch unterhalten</p></div></div><div class="zeile ab"><button class="kn fuell" ${dazu('cardioStart', k + '|' + ex.targetMin + '|' + ex.name + '|' + di)}>${ic('uhr')}Uhr starten</button><button class="tickt ${ok ? 'an' : ''}" style="width:58px" ${dazu('cardio', k + '|' + di)} aria-pressed="${ok}" aria-label="${esc(ex.name)} erledigt">${ic('haken')}</button></div></div>`;
}
function uebung(di, ex) {
  if (ex.mode === 'cardio') return cardioKarte(di, ex);
  const s = saetze(di, ex), l = letztes(ex), zeit = ex.mode === 'time', ok = s.every(x => x.ok);
  return `<div class="uebung ${ok ? 'fertig' : ''}" id="ex-${ex.id}"><div class="zeile"><button class="vorschau" ${dazu('exInfo', ex.id)} aria-label="${esc(exName(ex))} in 3D ansehen"><img src="img/uebungen/${bewegungVon(ex)}.webp" alt="" loading="lazy"><i>${ic('spiel')}</i></button><button class="fuell" ${dazu('exInfo', ex.id)}><h3>${esc(exName(ex))}</h3><p class="leise klein z" style="margin-top:5px">${l ? 'Letztes Mal ' + l.s.map(x => zeit ? x.sek + ' s' : `${zahl(x.kg, 1)}×${x.reps}`).join(', ') : zeit ? `${ex.secTarget} Sekunden halten` : `Ziel ${esc(ex.reps)} Wiederholungen`}</p></button></div>
  ${steigern(ex) && !ok ? `<p class="hinweis">Letztes Mal alles geschafft, deshalb heute 2,5 kg mehr.</p>` : ''}${S.notizen[ex.id] ? `<p class="hinweis">${esc(S.notizen[ex.id])}</p>` : ''}${warmSatz(ex, s)}${kennt(ex) || ok ? '' : `<button class="kn flach ab" ${dazu('startFinden', ex.id)}>Startgewicht finden</button>`}
  ${s.map((x, i) => `<div class="satz"><span>${i + 1}</span>${zeit ? `<label class="feld" style="grid-column:2/4"><input inputmode="numeric" value="${x.sek}" data-satz="${ex.id}|${i}|sek" aria-label="Satz ${i + 1} Sekunden"><em>Sek.</em></label>` : `<label class="feld"><input inputmode="decimal" value="${zahl(x.kg, 2)}" data-satz="${ex.id}|${i}|kg" aria-label="Satz ${i + 1} Gewicht"><em>kg</em></label><label class="feld"><input inputmode="numeric" value="${x.reps}" data-satz="${ex.id}|${i}|reps" aria-label="Satz ${i + 1} Wiederholungen"><em>Wdh</em></label>`}<button class="tickt ${x.ok ? 'an' : ''}" ${dazu('satz', ex.id + '|' + i)} aria-pressed="${x.ok}" aria-label="Satz ${i + 1} geschafft">${ic('haken')}</button></div>`).join('')}
  <div class="zeile ab klein"><button class="kn flach" ${dazu('satzPlus', ex.id)}>Satz dazu</button>${s.length > 1 ? `<button class="kn flach" ${dazu('satzMinus', ex.id)}>Satz weg</button>` : ''}${zeit ? `<button class="kn flach" ${dazu('halten', ex.id)}>Uhr</button>` : ''}</div></div>`;
}
function gewichtKurve(t) {
  if (t.length < 2) return ''; const l = t.slice(-60), W = 340, H = 150, a = Math.min(...l.map(x => Math.min(x.kg, x.t))) - .6, b = Math.max(...l.map(x => Math.max(x.kg, x.t))) + .6, t0 = +new Date(l[0].d), t1 = +new Date(l[l.length - 1].d) || t0 + 1;
  const x = d => 8 + (new Date(d) - t0) / Math.max(1, t1 - t0) * (W - 50), y = k => 10 + (b - k) / (b - a) * (H - 34);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;margin-top:14px" role="img" aria-label="Gewichtsverlauf">${[b - .6, a + .6].map(k => `<line x1="0" x2="${W - 38}" y1="${y(k)}" y2="${y(k)}" stroke="#3C7FD6"/><text x="${W}" y="${y(k) + 4}" text-anchor="end" fill="#B9D2F2" font-size="12">${zahl(k, 1)}</text>`).join('')}${l.map(p => `<circle cx="${x(p.d)}" cy="${y(p.kg)}" r="3" fill="#B9D2F2"/>`).join('')}<path d="${l.map((p, i) => (i ? 'L' : 'M') + x(p.d).toFixed(1) + ' ' + y(p.t).toFixed(1)).join('')}" fill="none" stroke="#FFC72E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="8" y="${H - 4}" fill="#B9D2F2" font-size="12">${datum(l[0].d, { day: 'numeric', month: 'short' })}</text><text x="${W - 42}" y="${H - 4}" text-anchor="end" fill="#B9D2F2" font-size="12">${datum(l[l.length - 1].d, { day: 'numeric', month: 'short' })}</text></svg>`;
}
function jahrBild() { const j = tag().slice(0, 4), n = wochentag(j + '-01-01'); let h = '<i style="visibility:hidden"></i>'.repeat(n), d = j + '-01-01'; while (d.startsWith(j)) { h += `<i class="${S.workouts[d] ? 't' : ''} ${d === tag() ? 'h' : ''}"></i>`; d = tag(1, d); } return `<div class="jahr">${h}</div>`; }
function rekorde() {
  const l = WEEK_PLAN.flatMap(p => p.exercises || []).filter(ex => !ex.mode).map(ex => { const a = Object.entries(S.verlauf[ex.id] || {}).flatMap(([d, s]) => s.map(x => ({ ...x, d }))); return a.length ? { ex, b: a.reduce((m, x) => einRM(x) > einRM(m) ? x : m) } : null; }).filter(Boolean);
  return l.length ? `<div class="liste">${l.map(({ ex, b }) => `<div class="eintrag"><span class="fuell"><b>${esc(ex.name)}</b><small>${datum(b.d, { day: 'numeric', month: 'long' })}</small></span><span class="kcal z">${zahl(b.kg, 1)} kg × ${b.reps}</span></div>`).join('')}</div>` : '<p class="leise ab">Hake deinen ersten Satz ab, dann steht hier dein erster Rekord.</p>';
}

let breiteAlt; function breite(n) { const t = stufe10(n) / 100; if (t === breiteAlt) return; breiteAlt = t; const s = document.documentElement.style; s.setProperty('--breit', Math.round(150 - 74 * t)); s.setProperty('--breit2', Math.round(122 - 36 * t)); }
function zeichnen(oben, flick) {
  if (flick) fuellen($('#seite'), SEITEN[V.tab]()); else $('#seite').innerHTML = SEITEN[V.tab](); const bu = $('.buehne'); $('#seite').classList.toggle('kinoseite', !!bu); $('meta[name=theme-color]').content = bu && V.kueche && V.tab === 'kueche' ? tipps()[0].farbe : bu ? getComputedStyle(bu).backgroundColor : '#134A94';
  fuellen($('#nav'), [['heute', 'Heute'], ['training', 'Training'], ['kueche', 'Küche'], ['essen', 'Essen'], ['bro', figur().name]].map(([k, n]) => `<button class="${V.tab === k ? 'an' : ''}" ${dazu('tab', k)} ${V.tab === k ? 'aria-current="page"' : ''}>${V.tab === k ? '<i class="pille"></i>' : ''}${bild3({ heute: 'pfeife', training: 'hantel', kueche: 'fryer', essen: 'teller', bro: 'kopf-' + figurName() }[k])}<span>${n}</span></button>`).join('')); breite(trainings()); passen(); if (V.tab === 'bro') stufenLaden();
  if (oben) scrollTo(0, 0);
}
/* Reihen behalten beim Neuzeichnen ihre Wischposition */
function neu() { const y = scrollY, r = [...document.querySelectorAll('#seite .reihe,#seite .chips,#seite .kino')].map(e => e.scrollLeft); zeichnen(false, true); document.querySelectorAll('#seite .reihe,#seite .chips,#seite .kino').forEach((e, i) => { if (e.scrollLeft !== (r[i] || 0)) e.scrollLeft = r[i] || 0; }); if (scrollY !== y) scrollTo(0, y); }
function wechsel(f) { f(); }

/* ---------- Blätter ---------- */
let rz = null; /* offenes Rezept */
function rezeptBlatt(halten) {
  const { r, n } = rz, w = naehrwert(r), l = Math.max(r.k1.m, r.k2.m), mk = (k, nr) => `<div class="korb"><b>Korb ${nr}</b><div class="gross z">${k.t} °C</div><div class="z">${k.m} Minuten</div><ul class="klein ab">${Object.entries(k.i).map(([z, g]) => `<li><b class="z">${zahl(g * n)} g</b> ${esc(ZUTATEN[z].name)}</li>`).join('')}</ul>${k.s ? `<p class="hinweis">${esc(k.s[0].toUpperCase() + k.s.slice(1))}</p>` : ''}</div>`;
  const gef = /gefluegel/.test(r.tags), dz = Object.entries(r.dazu);
  blatt(`<div class="held${hellText(r.farbe)}" style="background:${r.farbe}"><img src="${korbBild(r)}" alt="Korb 1 und Korb 2 von oben"><h1>${esc(r.name)}</h1></div>
  <div class="zwischen"><b>Portionen</b><div class="stepper"><button ${dazu('port', -1)} aria-label="Weniger">${ic('minus')}</button><output>${n}</output><button ${dazu('port', 1)} aria-label="Mehr">${ic('plus')}</button></div></div>
  <div class="ab">${vier(w)}</div><p class="leise klein" style="margin-top:8px">Pro Portion, berechnet aus den Zutaten</p>
  <div class="koerbe ab">${mk(r.k1, 1)}${mk(r.k2, 2)}</div><p class="ab">Sync Finish einschalten, dann sind beide Körbe nach ${l} Minuten gleichzeitig fertig.${n > 3 ? ' Bei vier Portionen drei bis fünf Minuten länger garen.' : ''}</p>
  ${dz.length ? `<h3 class="ab2">Kommt danach dazu</h3><ul class="ab">${dz.map(([z, g]) => `<li><b class="z">${zahl(g * n)} g</b> ${esc(ZUTATEN[z].name)}</li>`).join('')}</ul>` : ''}
  <h3 class="ab2">So geht’s</h3><ol class="schritte">${r.schritte.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <p class="leise klein ab">${gef ? 'Geflügel ist bei 75 °C im Kern durch. ' : /hack/.test(Object.keys(r.k1.i)) ? 'Hack ganz durchgaren, 70 °C im Kern. ' : ''}Boxen schnell abkühlen lassen, in den Kühlschrank und innerhalb von ${boxTage(r)} Tagen essen.</p>
  <div class="ab2" style="display:grid;gap:10px"><button class="kn breit" ${dazu('koerbeStart')}>${ic('uhr')}Körbe starten, ${l} Minuten</button><button class="kn gut breit" ${dazu('gekocht')}>Fertig gekocht, ${n} Boxen einräumen</button></div><div class="fuss"><button class="kn haupt breit" ${dazu('aufZettel')}>${n} Portionen auf den Einkaufszettel</button></div>`, halten);
}

let sz = null; /* offene Suche */
function sucheBlatt(slot, q = '') {
  sz = { slot, q, online: null };
  blatt(`<h2>${esc(slot)}</h2><div class="such"><div class="zeile"><input id="q" type="search" placeholder="Was gab es?" value="${esc(q)}" autocomplete="off" aria-label="Lebensmittel suchen"><button class="rund" style="background:var(--butter);color:var(--dunkel);width:52px;height:52px" ${dazu('scan', 'essen')} aria-label="Barcode scannen">${ic('scan')}</button></div></div><div id="treffer"></div>`);
  treffer(); if (!q) setTimeout(() => $('#q')?.focus(), 50);
}
const trefferZeile = (a, x, name, sub, kcal) => `<button class="eintrag" ${dazu(a, x)}><span class="fuell"><b>${esc(name)}</b><small class="z">${esc(sub)}</small></span><span class="kcal z">${kcal}</span></button>`;
const jePortion = x => trefferZeile('artikel', x.id, x.name, `${x.portion || '100 g'}${x.g !== 100 ? `, ${zahl(x.g)} g` : ''}, ${zahl(x.p * x.g / 100)} g Protein`, zahl(x.kcal * x.g / 100));
const essTag = () => V.tab === 'essen' ? V.essenTag : tag();
const mahlZeile = m => `<div class="artikel"><button class="eintrag" ${dazu('mahlEssen', m.id)}><span class="fuell"><b>${esc(m.name)}</b><small>${esc(m.l.map(x => x.name).join(', '))}</small></span><span class="kcal z">${zahl(m.l.reduce((a, x) => a + x.kcal, 0))}</span></button><button class="rund" style="margin-left:8px" ${dazu('mahlWeg', m.id)} aria-label="${esc(m.name)} löschen">${ic('muell')}</button></div>`;
let sammlung = {};
function finde(id) { return S.artikel[id] || sammlung[id] || GRUNDSTOCK.find(x => x.id === id); }
function treffer() {
  const q = sz.q.trim(), e = $('#treffer'); if (!e) return; const gr = (t, h) => h ? `<h3 class="ab2">${t}</h3><div class="liste">${h}</div>` : '';
  const eig = Object.values(S.artikel);
  if (!q) {
    const vor = letzteMahlzeit(essTag(), sz.slot);
    e.innerHTML = `<div class="koerbe"><button class="kn" ${dazu('nurKcal')}>Nur Kalorien</button><button class="kn" ${dazu('mensa')}>Mensa</button></div>` + gr('Meine Mahlzeiten', S.mahlzeiten.map(mahlZeile).join('')) + (vor ? gr('Wie letztes Mal', trefferZeile('wieLetztes', sz.slot, vor.l.map(x => x.name).join(', '), datum(vor.t, { weekday: 'long', day: 'numeric', month: 'numeric' }), zahl(vor.kcal))) : '') + gr('Boxen im Kühlschrank', S.boxen.map(b => { const r = REZEPTE.find(x => x.id === b.r), n = naehrwert(r); return trefferZeile('box', b.id, r.name, `${b.n} übrig, ${n.p} g Protein`, n.kcal); }).join(''))
      + gr('Isst du oft', eig.filter(x => x.n).sort((a, b) => b.n - a.n || (a.zuletzt < b.zuletzt ? 1 : -1)).slice(0, 12).map(jePortion).join(''))
      + gr('Schnell dabei', GRUNDSTOCK.filter(x => /^(Skyr natur|Whey|Banane|Ei Größe|Magerquark|Haferflocken|Brötchen|Kaffee)/.test(x.name)).map(jePortion).join(''))
      + `<button class="kn breit ab2" ${dazu('eigen')}>Neuen Artikel anlegen</button>`; return;
  }
  const mens = suche(MENSA_GERICHTE, q, 5), archiv = mensaArchiv(q, 4, .85);
  const erg = gr('Meine Mahlzeiten', suche(S.mahlzeiten, q, 4).map(mahlZeile).join('')) + gr('Meine Artikel', suche(eig, q, 6).map(jePortion).join('')) + gr('Lebensmittel', suche(GRUNDSTOCK, q, 8).map(jePortion).join(''))
    + gr('Gab es am Campus Rotenbühl', archivListe(archiv)) + gr('Mensa', mens.map(g => trefferZeile('mensaGericht', g.id, g.name, g.extra ? 'ohne Beilagen, geschätzt' : 'komplettes Gericht, geschätzt', 'ca. ' + g.kcal)).join(''))
    + gr('Rezepte', suche(REZEPTE, q, 3).map(r => { const n = naehrwert(r); return trefferZeile('rezeptEssen', r.id, r.name, `1 Portion, ${n.p} g Protein`, n.kcal); }).join(''));
  const on = sz.online;
  e.innerHTML = (erg || (on ? '' : `<p class="ab">Nichts Passendes gespeichert.</p>`)) + (on === 'laedt' ? '<p class="ab2">Suche läuft …</p>' : on === 'fehler' ? '<p class="ab2">Die Online-Datenbank antwortet gerade nicht. Prüf deine Verbindung und versuch es noch mal.</p>' : Array.isArray(on) ? gr('Online gefunden', on.map(jePortion).join('')) || '<p class="ab2">Online gibt es dazu auch nichts. Scann den Barcode oder tipp die Werte ab.</p>' : '')
    + `<div style="display:grid;gap:10px" class="ab2">${Array.isArray(on) || on === 'laedt' ? '' : `<button class="kn haupt breit" ${dazu('online')}>„${esc(q)}“ online suchen</button>`}<button class="kn breit" ${dazu('eigen')}>Werte selbst eintippen</button></div>`;
}
let po = null; /* offene Portion */
function portionBlatt(x, eintrag) {
  po = { x, g: eintrag ? eintrag.g : x.g || 100, slot: eintrag ? eintrag.slot : sz?.slot || slotJetzt(), eintrag };
  blatt(`<h2>${esc(x.name)}</h2><p class="leise klein z">Je 100 g: ${zahl(x.kcal)} kcal, ${zahl(x.p, 1)} g Protein, ${zahl(x.c, 1)} g Carbs, ${zahl(x.f, 1)} g Fett${x.zucker === undefined ? '' : `, <b style="color:${x.zucker > 5 ? 'var(--butter)' : 'var(--minze)'}">${zahl(x.zucker, 1)} g Zucker</b>`}</p><div class="ab2" id="pw"></div>
  <div class="zeile ab2"><div class="feld fuell"><input id="pg" inputmode="decimal" value="${po.g}" aria-label="Menge in Gramm"><em>g</em></div><button class="rund" ${dazu('pmal', .5)} aria-label="Halbe Menge">½</button><button class="rund" ${dazu('pmal', 2)} aria-label="Doppelte Menge">2×</button></div>
  <div class="chips ab">${x.g === 100 ? '' : `<button class="chip" ${dazu('pg', x.g)}>${esc(x.portion || 'Portion')}</button>`}<button class="chip" ${dazu('pg', 100)}>100 g</button>${x.packung ? `<button class="chip" ${dazu('pg', x.packung)}>Ganze Packung</button>` : ''}</div>
  <div class="chips ab" id="ps"></div><button class="kn haupt breit ab2" ${dazu('portionOk')}>${eintrag ? 'Änderung speichern' : 'Eintragen'}</button>${S.artikel[x.id] && !eintrag ? `<button class="kn weg breit" ${dazu('artikelWeg', x.id)}>Aus meinen Artikeln löschen</button>` : ''}${eintrag ? `<button class="kn weg breit" ${dazu('eintragWeg', eintrag.id)}>Eintrag löschen</button>` : ''}`); portionNeu();
}
function portionNeu() { const f = po.g / 100, x = po.x; $('#pw').innerHTML = vier({ kcal: x.kcal * f, p: x.p * f, c: x.c * f, f: x.f * f }); $('#ps').innerHTML = slotChips(po.slot); }
const slotChips = s => SLOTS.map(n => `<button class="chip ${n === s ? 'an' : ''}" ${dazu('slot', n)}>${n}</button>`).join('');

let me = null; /* Mensa-Teller */
function mensaListe(q = '') {
  const m = (MENSA.tage || {})[V.essenTag]; sz = sz || { slot: 'Mittag' };
  blatt(`<h2>Mensa</h2><p class="leise">Tipp das Gericht ein, Beilagen kommen danach. Alle Kalorien sind Schätzungen, weil die Mensa keine veröffentlicht.</p><div class="such"><input id="mq" type="search" placeholder="Zum Beispiel Seelachsfilet" autocomplete="off" value="${esc(q)}" aria-label="Mensa-Gericht suchen"></div><div id="mt"></div>`); mensaTreffer(m);
}
const archivListe = l => l.map(x => mensaZeile(MENSA.tage[x.d][x.i], x.i, x.d)).join('');
function mensaTreffer() {
  const q = $('#mq').value.trim(), m = (MENSA.tage || {})[V.essenTag] || [], d = V.essenTag;
  const arch = q ? mensaArchiv(q, 8, .8) : [];
  $('#mt').innerHTML = (!q && m.length ? `<h3 class="ab">Speiseplan ${datum(d, { weekday: 'long', day: 'numeric', month: 'numeric' })}</h3><div class="liste">${m.map((g, i) => mensaZeile(g, i, d)).join('')}</div>` : '') + (arch.length ? `<h3 class="ab">Gab es am Campus Rotenbühl</h3><div class="liste">${archivListe(arch)}</div>` : '')
    + `<h3 class="ab2">Typische Gerichte</h3><div class="liste">${(q ? suche(MENSA_GERICHTE, q, 14, .6) : MENSA_GERICHTE.slice(0, 14)).map(g => trefferZeile('mensaGericht', g.id, g.name, g.extra ? 'ohne Beilagen' : 'komplettes Gericht', 'ca. ' + g.kcal)).join('') || `<p class="ab">Kenne ich nicht. <button style="text-decoration:underline" ${dazu('eigen')}>Selbst eintippen</button></p>`}</div>`;
}
function tellerBlatt(name, g, beilagen) { me = { name, g, b: new Set(beilagen), groesse: 1, slot: 'Mittag' }; tellerNeu(); }
const tellerWert = () => { const s = { kcal: me.g.kcal, p: me.g.p, c: me.g.c, f: me.g.f }; me.b.forEach(n => { const b = MENSA_BEILAGEN.find(x => x.name === n); ['kcal', 'p', 'c', 'f'].forEach(k => { s[k] += b[k]; }); }); Object.keys(s).forEach(k => { s[k] *= me.groesse; }); return s; };
function tellerNeu(h) {
  blatt(`<h2>${esc(me.name)}</h2>${me.g.unsicher ? '<p class="hinweis">Dieses Gericht kenne ich nicht, das ist nur ein mittlerer Mensa-Teller.</p>' : norm(me.g.name) !== norm(me.name) ? `<p class="leise klein">Geschätzt wie „${esc(me.g.name)}“</p>` : ''}<div class="ab2">${vier(tellerWert())}</div><h3 class="ab2">Was war noch auf dem Teller?</h3><div style="display:flex;flex-wrap:wrap;gap:8px" class="ab">${MENSA_BEILAGEN.map(b => `<button class="chip ${me.b.has(b.name) ? 'an' : ''}" ${dazu('beilage', b.name)} aria-pressed="${me.b.has(b.name)}">${b.name}</button>`).join('')}</div>
  <h3 class="ab2">Wie viel?</h3><div class="zeile ab">${[[.75, 'Klein'], [1, 'Normal'], [1.35, 'Groß']].map(([w, n]) => `<button class="chip ${me.groesse === w ? 'an' : ''}" ${dazu('groesse', w)}>${n}</button>`).join('')}</div><button class="kn haupt breit ab2" ${dazu('tellerOk')}>Teller eintragen</button>`, h);
}
function eigenBlatt(name = '', code = '') {
  blatt(`<h2>Artikel anlegen</h2><p class="leise">Die Werte stehen auf der Packung. Danach findest du den Artikel immer wieder.</p><form data-form="artikel" class="ab" style="display:grid;gap:10px"><input name="name" required placeholder="Name" value="${esc(name)}" aria-label="Name"><input type="hidden" name="code" value="${esc(code)}"><b class="ab">Pro 100 g</b><div class="koerbe">${[['kcal', 'kcal'], ['p', 'Protein'], ['c', 'Carbs'], ['f', 'Fett']].map(([k, n]) => `<label class="klein">${n}<input name="${k}" inputmode="decimal" ${k === 'kcal' ? 'required' : ''} placeholder="0"></label>`).join('')}</div><label class="klein">Eine Portion wiegt (g)<input name="g" inputmode="decimal" value="100"></label><button class="kn haupt breit">Artikel speichern</button></form>`);
}

/* ---------- Barcode ---------- */
let leser = null, scanZiel = '';
function kameraAus() { if (leser) { try { leser.reset(); } catch (e) {} leser = null; } }
function skript(src) { return new Promise((ok, no) => { if (window.ZXing) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); }); }
async function scanBlatt(ziel) {
  scanZiel = ziel; kameraAus();
  blatt(`<h2>Barcode scannen</h2><video id="kam" class="ab" playsinline muted></video><p class="leise ab" id="kamtext">Halte den Strichcode ins Bild.</p><form data-form="code" class="zeile ab"><input name="code" inputmode="numeric" placeholder="Oder Nummer eintippen" aria-label="Barcode-Nummer"><button class="rund" style="background:var(--butter);color:var(--dunkel)" aria-label="Suchen">${ic('rechts')}</button></form>`);
  try {
    await skript('vendor/zxing.min.js'); if (!$('#kam')) return;
    const h = new Map([[ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A]], [ZXing.DecodeHintType.TRY_HARDER, true]]);
    const l = leser = new ZXing.BrowserMultiFormatReader(h, 250);
    await l.decodeFromConstraints({ video: { facingMode: 'environment', width: { ideal: 1280 } } }, 'kam', r => { if (r && leser === l) { klick(); codeDa(r.getText()); } });
    if (leser !== l) l.reset();
  } catch (e) { const t = $('#kamtext'); if (t) t.textContent = 'Kein Kamerazugriff. Erlaube die Kamera in den Browser-Einstellungen oder tipp die Nummer ein.'; }
}
async function codeDa(code) {
  kameraAus(); const id = 'b:' + code; blatt('<h2>Artikel wird gesucht</h2><p class="ab">Einen Moment …</p>');
  let x = S.artikel[id]; if (!x) { try { x = await offCode(code); } catch (e) { x = undefined; } }
  if ($('#blatt').hidden) return;
  if (!x) { eigenBlatt('', code); meldung(x === null ? 'Diesen Artikel kennt die Datenbank noch nicht' : 'Datenbank nicht erreichbar, tipp die Werte ab'); return; }
  artikelDa(x, code);
}
function artikelDa(x, code) {
  if (scanZiel.startsWith('ware:')) { const z = scanZiel.slice(5), pack = x.packung || ZUTATEN[z].pack; S.produkte[S.markt + ':' + z] = { code, name: x.name, kcal: x.kcal, p: x.p, c: x.c, f: x.f, pack, packText: `${zahl(pack)} g Packung` }; sichern(); neu(); wareBlatt(z); meldung(`Gemerkt für ${MAERKTE[S.markt].name}`); return; }
  sammlung[x.id] = x; S.artikel[x.id] = { n: 0, zuletzt: tag(), ...x }; sichern(); portionBlatt(x);
}
function wareBlatt(k) {
  const w = ware(k), pk = S.markt + ':' + k;
  blatt(`<h2>${esc(w.voll || w.name)}</h2><p class="leise">${esc(w.packText)} bei ${MAERKTE[S.markt].name}</p><div class="ab2">${vier(w)}</div><p class="klein leise" style="margin-top:8px">Pro 100 g${w.echt ? ', vom gescannten Etikett' : ', typischer Wert'}</p>
  ${w.echt ? '' : '<p class="ab">Das ist die übliche Eigenmarke. Greifst du zu etwas anderem, scann es einmal. Ab dann steht genau dein Produkt auf dem Zettel.</p>'}<button class="kn haupt breit ab" ${dazu('scan', 'ware:' + k)}>${ic('scan')}${w.echt ? 'Anderes Produkt scannen' : 'Mein Produkt scannen'}</button>
  <form data-form="preis" data-k="${k}" class="zeile ab2"><input name="preis" inputmode="decimal" placeholder="Preis pro Packung in Euro" value="${S.preise[pk] ? zahl(S.preise[pk], 2) : ''}" aria-label="Preis pro Packung in Euro"><button class="kn">Merken</button></form>${w.echt ? `<button class="kn weg breit" ${dazu('wareZurueck', k)}>Wieder die Eigenmarke nehmen</button>` : ''}`);
}

/* ---------- Startgewicht finden ---------- */
let sg = null;
function startBlatt() {
  const ex = exFinden(sg.id);
  blatt(`<h2>${esc(exName(ex))}</h2><div class="zeile ab"><img class="startbild" src="img/uebungen/${bewegungVon(ex)}.webp" alt=""><div><p class="leise">${sg.n ? 'Nächster Versuch' : 'Leicht anfangen'}</p><div class="gross z" style="font-size:56px">${zahl(sg.kg, 1)} kg</div><b>${ex.repMin} saubere Wiederholungen</b></div></div>
  <p class="ab">${sg.n ? 'Mach vorher ein bis zwei Minuten Pause.' : `Stell das Gewicht ein und mach ${ex.repMin} Wiederholungen. Es soll sich erst mal zu leicht anfühlen.`}${ex.defaultKg < 20 ? ' Das Gewicht gilt pro Hantel.' : ''}</p>
  <button class="kn flach ab" ${dazu('exInfo', ex.id)}>Übung in 3D ansehen</button><h3 class="ab2">Wie war es?</h3>
  <div style="display:grid;gap:10px" class="ab"><button class="kn breit" ${dazu('startWie', 'leicht')}>Zu leicht, da ging noch viel</button><button class="kn gut breit" ${dazu('startWie', 'gut')}>Passt, 2 bis 3 wären noch gegangen</button><button class="kn breit" ${dazu('startWie', 'schwer')}>Zu schwer oder unsauber</button></div>
  <p class="leise klein ab2">Bei stechendem Schmerz hör auf und frag jemanden vom Studio.</p>`);
}
/* ---------- Profil und Ziele ---------- */
let pf = null;
const WAHL = { sex: [['m', 'Mann'], ['w', 'Frau'], ['x', 'Keine Angabe']], alltag: [[1.4, 'Viel sitzen'], [1.55, 'Gemischt'], [1.7, 'Viel auf den Beinen']], ziel: [['ab', 'Abnehmen'], ['halten', 'Gewicht halten'], ['auf', 'Muskeln aufbauen']] };
const wahlen = k => `<div class="wahl" role="group">${WAHL[k].map(([w, n]) => `<button type="button" class="chip ${String(pf[k]) === String(w) ? 'an' : ''}" aria-pressed="${String(pf[k]) === String(w)}" ${dazu('pfWahl', k + '|' + w)}>${n}</button>`).join('')}</div>`;
function profilBlatt() {
  blatt(`<h2>Deine Ziele</h2><form data-form="profil" class="ab"><div class="koerbe">${[['cm', 'Größe (cm)', '180'], ['kg', 'Gewicht (kg)', '80'], ['alter', 'Alter', '30'], ['zielKg', 'Zielgewicht (kg)', '75']].map(([k, n, h]) => `<label class="klein">${n}<input name="${k}" inputmode="decimal" placeholder="${h}" value="${pf[k] ? zahl(pf[k], 1) : ''}" ${k === 'zielKg' ? '' : 'required'}></label>`).join('')}</div>
  <h3 class="ab2">Für die Formel</h3>${wahlen('sex')}<h3 class="ab2">Dein Alltag ohne Sport</h3>${wahlen('alltag')}<h3 class="ab2">Was willst du?</h3>${wahlen('ziel')}<button class="kn haupt breit ab2">Ausrechnen</button></form>`, true);
}
function creatinBlatt() {
  S.creatinTag = tag(); sichern();
  blatt(`<h1>Creatin nehmen</h1>${bild3('scoop', 'scoop')}
  <p style="font-size:19px">Ein Scoop in ein Glas Wasser, dann hast du es für heute.</p><div style="display:grid;gap:10px" class="ab2"><button class="kn haupt breit" ${dazu('creatin')}>Genommen</button><button class="kn breit" ${dazu('zu')}>Mache ich später</button></div>`);
}
function creatinFragen() { if (S.creatinAn && !S.creatin[tag()] && S.creatinTag !== tag() && $('#blatt').hidden) creatinBlatt(); }

/* ---------- 3D-Figur ---------- */
let fig = null;
async function figurStart(b) {
  const z = $('#figur'), t = $('#takt'); fig = null;
  try {
    const m = await import('./figur.js'), f = await m.zeigen(z, b, x => { t.textContent = x; }); if (!f || !z.isConnected) return;
    fig = f; z.style.backgroundImage = 'none'; $('#dreh').hidden = false; document.querySelectorAll('.steuer button').forEach(k => { k.disabled = false; });
    const [an, mit] = f.muskeln; $('#muskeln').innerHTML = an.map(x => `<span class="m1">${MUSKEL_NAME[x]}</span>`).join('') + mit.map(x => `<span class="m2">${MUSKEL_NAME[x]}</span>`).join('');
  } catch (e) { if (t.isConnected) t.textContent = 'Animation lädt gerade nicht'; }
}

/* ---------- Aktionen ---------- */
const exFinden = id => WEEK_PLAN.flatMap(p => p.exercises || []).find(e => e.id === id);
function gefeiert(di) {
  if (!trainingPruefen(di)) return false; const n = trainings(), st = stufen().find(x => x[0] === n), nx = stufen().find(x => x[0] > n), w = S.workouts[tag()], mo = tag(-wochentag()), wo = Object.keys(S.workouts).filter(d => d >= mo).length, f = fortschritt(di);
  setTimeout(() => {
    blatt(`<h1>${st ? esc(st[1]) : 'Alles abgehakt'}</h1>${figur().ruf ? `<p><b lang="vi">${figur().ruf[1][0]}</b> <span class="leise">${figur().ruf[1][1]}</span></p>` : ''}<div class="verwandlung">${live(n - 1, 'klein vor')}${live(n, 'klein nach')}<img class="jubel" src="img/figur/${figurName()}-${stufe10(n)}-jubel.webp" alt=""></div><div class="gross z waage"><span id="waage">${broKilo(n - 1)}</span> kg</div><p class="leise" style="text-align:center">So leicht war ${figur().ruf ? figur().name : 'dein Bro'} noch nie</p>
    <div class="vier z ab2" style="grid-template-columns:repeat(3,1fr)"><div><div class="gross">${f.n}</div><small>${f.n === 1 ? 'Einheit' : 'Sätze'}</small></div><div><div class="gross">${w.vol ? zahl(w.vol) + ' kg' : n}</div><small>${w.vol ? 'bewegt' : 'Trainings gesamt'}</small></div><div><div class="gross">${wo}</div><small>${wo === 1 ? 'Training' : 'Trainings'} diese Woche</small></div></div>
    ${nx ? `<p class="ab">Noch ${nx[0] - n} bis „${esc(nx[1])}“.</p>` : ''}<div class="fuss"><button class="kn haupt breit" ${dazu('zu')}>Weiter</button></div>`);
    setTimeout(() => { if (!$('#waage')) return; $('.verwandlung')?.classList.add('da'); ton('fertig'); zaehlen($('#waage'), broKilo(n - 1), broKilo(n), 500); konfetti(); klick(); }, 750);
  }, 300); return true;
}
function verlaufSchreiben(di, ex) { const o = saetze(di, ex).filter(s => s.ok).map(({ ok, ...s }) => s), k = exKey(ex); S.verlauf[k] = S.verlauf[k] || {}; if (o.length) S.verlauf[k][tag()] = o; else delete S.verlauf[k][tag()]; }
const A = {
  zu: blattZu, tab(x) { wechsel(() => { V.tab = x; if (x === 'essen') V.essenTag = tag(); if (x === 'training') V.tag = wochentag(); V.bro = null; blattZu(); zeichnen(true); }); },
  tag(x) { V.tag = +x; zeichnen(); }, los() { A.tab('training'); }, zuUebung(x) { V.tab = 'training'; V.tag = wochentag(); zeichnen(true); $('#ex-' + x)?.scrollIntoView({ block: 'center' }); }, zuListe() { V.kueche = 'liste'; A.tab('kueche'); },
  satz(x) { const [id, i] = x.split('|'), ex = exFinden(id), s = saetze(V.tag, ex)[+i]; s.ok = !s.ok; klick(); if (s.ok) ton('satz'); verlaufSchreiben(V.tag, ex); const pr = s.ok && !ex.mode && rekord(ex, s); sichern(); if (gefeiert(V.tag)) uhren = uhren.filter(u => u.id !== 'pause'); else if (s.ok && S.pause) uhrStart('pause', pr ? 'Neuer Rekord! Pause' : 'Pause', ex.restSec || 60); if (pr) meldung(`Neuer Rekord: ${zahl(s.kg, 1)} kg × ${s.reps}`); uhrenZeigen(); neu(); },
  stell(x) { const [id, i, k, r] = x.split('|'), ex = exFinden(id), w = saetze(V.tag, ex)[+i]?.[k]; if (w === undefined) return; const q = schritt(ex, k), n = Math.round(Math.max(k === 'kg' ? 0 : 1, (+r > 0 ? Math.floor(w / q + .001) + 1 : Math.ceil(w / q - .001) - 1) * q) * 100) / 100; if (n === w) return; klick(); satzWert(id, +i, k, n); },
  wert(x) { const [id, i, k] = x.split('|'), ex = exFinden(id), w = saetze(V.tag, ex)[+i][k], n = { kg: 'Gewicht', reps: 'Wiederholungen', sek: 'Sekunden' }[k]; blatt(`<h2>${n}</h2><p class="leise">${esc(exName(ex))}, Satz ${+i + 1}</p><form data-form="wert" data-k="${x}" class="ab"><input name="t" inputmode="decimal" value="${zahl(w, 2)}" aria-label="${n}"><button class="kn haupt breit ab">Übernehmen</button></form>`); $('#inhalt input').select(); },
  tippen(x, e) { if (e.closest('#start')) return startWeg(); sprechen(e); },
  satzPlus(id) { const s = saetze(V.tag, exFinden(id)); s.push({ ...s[s.length - 1], ok: false }); trainingPruefen(V.tag); sichern(); neu(); }, satzMinus(id) { const ex = exFinden(id), s = saetze(V.tag, ex); s.pop(); verlaufSchreiben(V.tag, ex); sichern(); gefeiert(V.tag); neu(); },
  halten(id) { const ex = exFinden(id), s = saetze(V.tag, ex), i = s.findIndex(x => !x.ok), di = V.tag; if (i < 0) return; uhrStart('halten', exName(ex), s[i].sek, () => { const s2 = saetze(di, ex); if (s2[i] && !s2[i].ok && V.tag === di) A.satz(id + '|' + i); }); },
  cardio(x) { const [k, di] = x.split('|'); if (S.cardio[k]) delete S.cardio[k]; else S.cardio[k] = true; klick(); if (S.cardio[k]) ton('satz'); sichern(); gefeiert(+di); neu(); },
  cardioStart(x) { const [k, m, n, di] = x.split('|'); uhrStart('cardio', n, +m * 60, () => { S.cardio[k] = true; sichern(); gefeiert(+di); neu(); }); },
  uhrPlus(id) { const u = uhren.find(u => u.id === id); if (u) u.ende += 30000; uhrenZeigen(); }, uhrWeg(id) { uhren = uhren.filter(u => u.id !== id); uhrenZeigen(); },
  exInfo(id) {
    const ex = id === 'tag' ? { id, name: 'Fahrradergometer', area: 'Cardio' } : exFinden(id), b = bewegungVon(ex), a = ANLEITUNG[b], c = ex.mode === 'cardio' || id === 'tag', v = Object.entries(S.verlauf[exKey(ex)] || {}).sort((x, y) => x[0] < y[0] ? 1 : -1).slice(0, 6);
    blatt(`<h2>${esc(exName(ex))}</h2><div class="figur" id="figur" style="background-image:url(img/uebungen/${b}.webp)"><b class="takt" id="takt">Wird geladen</b><span class="dreh leise klein" id="dreh" hidden>Zum Drehen wischen</span></div>
    <div class="steuer"><button class="kn flach" ${dazu('figPause')} disabled>Pause</button><button class="kn flach" ${dazu('figLangsam')} aria-pressed="false" disabled>Zeitlupe</button><button class="kn flach" ${dazu('figDrehen')} disabled>Drehen</button></div><div id="muskeln" class="muskeln"></div>${sg?.id === id ? `<button class="kn haupt breit ab" ${dazu('startZurueck')}>Zurück zum Startgewicht</button>` : ''}
    <h3 class="ab2">So geht’s</h3><ol class="schritte">${a.so.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <h3 class="ab">Typischer Fehler</h3><p style="margin-top:6px">${esc(a.nicht)}</p><h3 class="ab2">Daran erkennst du es im Studio</h3><p style="margin-top:6px">${esc(a.geraet)}</p>
    <a class="kn breit ab2" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(exName(ex).replace(/[()]/g, '') + ' richtige Ausführung')}">Videos mit echten Menschen suchen</a>
    ${id === 'tag' ? '' : `<h3 class="ab2">Gerät besetzt?</h3><button class="eintrag tausch" ${dazu('tauschen', id)}><img src="img/uebungen/${bewegungAndere(ex)}.webp" alt=""><span class="fuell"><b>${esc(S.tausch[id] ? ex.name : ex.alt)}</b><small>Stattdessen machen</small></span>${ic('tausch')}</button>`}
    ${c ? '' : `<form data-form="notiz" data-k="${id}" class="ab2"><label><b>Notiz zum Gerät</b><textarea name="t" rows="2" placeholder="Sitzhöhe 4, enger Griff" style="margin-top:8px">${esc(S.notizen[id] || '')}</textarea></label><button class="kn breit ab">Notiz speichern</button></form>`}
    ${v.length ? `<h3 class="ab2">Verlauf</h3><div class="liste">${v.map(([d, s]) => `<div class="eintrag"><span class="fuell"><b>${datum(d, { day: 'numeric', month: 'long' })}</b><small class="z">${s.map(x => x.sek ? x.sek + ' s' : `${zahl(x.kg, 1)}×${x.reps}`).join(', ')}</small></span></div>`).join('')}</div>` : ''}`);
    figurStart(b);
  },
  figPause(x, e) { e.textContent = fig.pause() ? 'Pause' : 'Weiter'; }, figLangsam(x, e) { const l = fig.langsam(); e.classList.toggle('an', l); e.setAttribute('aria-pressed', l); }, figDrehen() { fig.blick('drehen'); },
  tauschen(id) { if (S.tausch[id]) delete S.tausch[id]; else S.tausch[id] = true; trainingPruefen(V.tag); sichern(); blattZu(); neu(); },
  trainingInfo() { const w = Object.entries(S.workouts).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 30); blatt(`<h2>Deine Trainings</h2>${w.length ? `<div class="liste ab">${w.map(([d, x]) => `<div class="eintrag"><span class="fuell"><b>${esc(WEEK_PLAN[x.di].shortTitle)}</b><small>${datum(d)}</small></span>${x.vol ? `<span class="kcal z">${zahl(x.vol)} kg</span>` : ''}</div>`).join('')}</div>` : '<p class="ab leise">Sobald du alle Sätze eines Tages abhakst, steht das Training hier.</p>'}`); },
  zuckerSetzen(x) { const v = zuckerSerie(); if (x) S.zucker[tag()] = x; else delete S.zucker[tag()]; klick(); sichern(); neu(); zuckerFeier(v); },
  zuckerTag(d) { const v = zuckerSerie(), z = S.zucker[d]; if (!z) S.zucker[d] = 'frei'; else if (z === 'frei') S.zucker[d] = 'doch'; else delete S.zucker[d]; klick(); sichern(); if (!$('#blatt').hidden) zuckerBlatt(true); neu(); zuckerFeier(v); },
  zuckerInfo() { zuckerBlatt(); },
  tagPunkt(k) { if (k === 'training' || k === 'schritte') k === 'training' ? A.los() : A.schritte(tag()); else if (k === 'essen') A.suche(slotJetzt()); else if (k === 'wasser') A.wasser(tag() + '|250'); else if (k === 'zucker') $('#zucker').scrollIntoView({ behavior: 'smooth', block: 'center' }); else if (S.creatin[tag()]) { delete S.creatin[tag()]; sichern(); neu(); } else A.creatin(); },
  abschluss() { abschlussBlatt(); }, gutNacht() { S.abschluss[tag()] = true; sichern(); blattZu(); neu(); },
  creatin() { S.creatin[tag()] = true; klick(); sichern(); blattZu(); neu(); meldung('Creatin abgehakt'); }, creatinSchalter() { S.creatinAn = !S.creatinAn; sichern(); neu(); A.einstellungen(); },
  warm() { if (S.warm[tag()]) delete S.warm[tag()]; else S.warm[tag()] = true; klick(); sichern(); neu(); },
  startFinden(id) { const ex = exFinden(id); sg = { id, kg: startKg(ex), n: 0 }; startBlatt(); },
  startZurueck() { startBlatt(); },
  startWie(x) {
    const ex = exFinden(sg.id), st = ex.defaultKg < 20 ? 1 : 2.5; klick();
    if (x === 'leicht') { sg.kg = Math.max(sg.kg + st, runden(sg.kg * 1.25, ex)); sg.n++; return startBlatt(); }
    if (x === 'schwer') { if (sg.kg <= st) return meldung('Leichter geht es kaum. Nimm die Alternative oder frag im Studio.'); sg.kg = Math.min(sg.kg - st, runden(sg.kg * .8, ex)); sg.n++; return startBlatt(); }
    S.startKg[exKey(ex)] = sg.kg; const s = saetze(V.tag, ex); s.forEach(q => { if (!q.ok) q.kg = sg.kg; }); if (!s[0].ok) A.satz(sg.id + '|0'); sichern(); neu();
    const nx = WEEK_PLAN[V.tag].exercises.find(e => !kennt(e));
    blatt(`<h2>${zahl(sg.kg, 1)} kg gemerkt</h2><p class="ab">Der letzte Versuch zählt schon als erster Satz. Mach jetzt die restlichen Sätze mit diesem Gewicht. Schaffst du überall ${ex.repMax} Wiederholungen, schlägt die App nächstes Mal mehr vor.</p><div style="display:grid;gap:10px" class="ab2"><button class="kn haupt breit" ${dazu('zu')}>Restliche Sätze machen</button>${nx ? `<button class="kn breit" ${dazu('startFinden', nx.id)}>Weiter mit ${esc(exName(nx))}</button>` : ''}</div>`);
  },
  profil() { const l = S.gewichte[S.gewichte.length - 1]; pf = { sex: 'x', alltag: 1.4, ziel: 'ab', ...(S.profil || {}), kg: l ? l.kg : S.profil?.kg, zielKg: S.profil ? S.ziel.kg : undefined }; blattZu(); profilBlatt(); },
  pfWahl(x) { const [k, w] = x.split('|'); document.querySelectorAll('[data-form=profil] input').forEach(i => { pf[i.name] = num(i.value) || undefined; }); pf[k] = k === 'alltag' ? +w : w; profilBlatt(); },
  zieleNehmen() { const z = zieleRechnen(pf); S.profil = { sex: pf.sex, alltag: pf.alltag, ziel: pf.ziel, cm: pf.cm, alter: pf.alter, kg: pf.kg }; Object.assign(S.ziel, { kcal: z.kcal, p: z.p, c: z.c, f: z.f }); if (pf.zielKg) S.ziel.kg = pf.zielKg; gewichtSetzen(pf.kg); blattZu(); neu(); meldung('Ziele gespeichert'); },
  nurKcal() { blatt(`<h2>Nur Kalorien</h2><form data-form="kcal" class="ab" style="display:grid;gap:10px"><div class="feld"><input name="kcal" inputmode="numeric" required placeholder="500" aria-label="Kalorien"><em>kcal</em></div><div class="feld"><input name="p" inputmode="decimal" placeholder="Protein, falls du es weißt" aria-label="Protein"><em>g</em></div><input name="name" placeholder="Name, falls du magst" autocomplete="off" aria-label="Name"><button class="kn haupt breit">Eintragen</button></form>`); $('#inhalt input').focus(); },
  wieLetztes(sl) { const d = essTag(), g = letzteMahlzeit(d, sl); if (!g) return; mehrereEintragen(d, sl, g.l); fertigEssen(sl); },
  mahlEssen(x) { const m = S.mahlzeiten.find(q => q.id === x); mehrereEintragen(essTag(), sz.slot, m.l); fertigEssen(m.name); }, mahlWeg(x) { S.mahlzeiten = S.mahlzeiten.filter(q => q.id !== x); sichern(); treffer(); },
  mahlMerken(sl) { const l = slotEintraege(V.essenTag, sl); blatt(`<h2>Mahlzeit merken</h2><p class="leise ab">${esc(l.map(x => x.name).join(', '))}</p><form data-form="mahl" data-k="${sl}" class="ab"><input name="t" required value="Mein ${sl === 'Snacks' ? 'Snack' : sl === 'Mittag' ? 'Mittagessen' : sl === 'Abend' ? 'Abendessen' : sl}" aria-label="Name der Mahlzeit"><button class="kn haupt breit ab">Mahlzeit speichern</button></form>`); $('#inhalt input').select(); },
  wasser(x) { const [d, n] = x.split('|'); S.wasser[d] = Math.max(0, (S.wasser[d] || 0) + +n); klick(); sichern(); neu(); }, schritte(d) { blatt(`<h2>Schritte</h2><form data-form="schritte" data-k="${d}" class="ab"><input name="t" inputmode="numeric" value="${S.schritte[d] || ''}" placeholder="8500" aria-label="Schritte"><button class="kn haupt breit ab">Schritte speichern</button></form>`); $('#inhalt input').focus(); },
  kueche(x) { V.kueche = x; zeichnen(true); }, rezept(x) { const p = S.plan.find(p => p.r === x); rz = { r: REZEPTE.find(r => r.id === x), n: p ? p.n : 3 }; rezeptBlatt(); }, port(x) { rz.n = Math.max(1, Math.min(4, rz.n + +x)); rezeptBlatt(true); },
  schnellZettel(x) { const p = S.plan.find(p => p.r === x && p.st === 'liste'); if (p) return meldung('Steht schon auf dem Zettel'); S.plan.push({ id: uid(), r: x, n: 3, st: 'liste' }); klick(); sichern(); neu(); meldung('3 Portionen stehen auf dem Zettel'); },
  aufZettel() { const p = S.plan.find(p => p.r === rz.r.id && p.st === 'liste'); if (p) p.n = rz.n; else S.plan.push({ id: uid(), r: rz.r.id, n: rz.n, st: 'liste' }); sichern(); blattZu(); V.tab = 'kueche'; V.kueche = 'liste'; zeichnen(true); meldung('Zutaten stehen auf dem Zettel'); },
  koerbeStart() { const { k1, k2 } = rz.r, l = Math.max(k1.m, k2.m) + (rz.n > 3 ? 4 : 0); uhrStart('korb', 'Beide Körbe', l * 60); uhrStart('schuetteln', 'Schütteln', Math.round(l * 30)); meldung('Läuft. Zur Halbzeit sage ich dir Bescheid.'); },
  gekocht() { gekocht(rz.r, rz.n); blattZu(); konfetti(); neu(); meldung(`${rz.n} Boxen stehen im Kühlschrank`); },
  box(x) { const b = S.boxen.find(b => b.id === x), r = REZEPTE.find(r => r.id === b.r); blatt(`<div class="held${hellText(r.farbe)}" style="background:${r.farbe}"><img src="${korbBild(r)}" alt=""><h1>${esc(r.name)}</h1></div>${vier(naehrwert(r))}<p class="ab">Gekocht am ${datum(b.d)}. Noch ${b.n} ${b.n === 1 ? 'Box' : 'Boxen'}.</p><button class="kn haupt breit ab" ${dazu('boxEssen', x)}>Eine Box gegessen</button><button class="kn weg breit" ${dazu('boxWeg', x)}>Box weggeworfen</button>`); },
  boxEssen(x) { const b = S.boxen.find(b => b.id === x), r = REZEPTE.find(r => r.id === b.r); eintragen(tag(), slotJetzt(), { name: r.name, ...naehrwert(r) }); A.boxWeg(x); meldung('Box eingetragen'); }, boxWeg(x) { const b = S.boxen.find(b => b.id === x); if (--b.n < 1) S.boxen = S.boxen.filter(q => q !== b); sichern(); blattZu(); neu(); },
  rezeptEssen(x) { const r = REZEPTE.find(r => r.id === x); eintragen(V.tab === 'essen' ? V.essenTag : tag(), sz.slot, { name: r.name, ...naehrwert(r) }); fertigEssen(r.name); },
  abhaken(x) { abhaken(x); klick(); ton('satz'); neu(); }, markt(x) { if (x !== S.markt && Object.keys(S.wagen).length) return meldung('Schließ erst den laufenden Einkauf ab'); S.markt = x; sichern(); neu(); }, bio(x) { S.bio = !!x; sichern(); neu(); }, ware(x) { wareBlatt(x); }, wareZurueck(x) { delete S.produkte[S.markt + ':' + x]; sichern(); blattZu(); neu(); },
  planPort(x) { const [id, n] = x.split('|'), p = S.plan.find(p => p.id === id); p.n = Math.min(4, p.n + +n); if (p.n < 1) { S.plan = S.plan.filter(q => q !== p); } sichern(); neu(); }, eigenWeg(x) { S.eigene = S.eigene.filter(e => e.id !== x); sichern(); neu(); }, fehlt(x) { delete S.vorrat[x]; sichern(); neu(); }, vorratWeg(x) { delete S.vorrat[x]; sichern(); neu(); },
  einkaufFertig() { const n = S.plan.filter(x => x.st === 'liste').length; einkaufFertig(); klick(); if (n) V.kueche = 'rezepte'; zeichnen(true); meldung('Einkauf steht in deinem Buch'); },
  async teilen() { const l = liste().filter(x => !x.ok && !x.zuhause); if (!l.length) return meldung('Der Einkaufszettel ist leer'); const t = `Einkaufszettel ${MAERKTE[S.markt].name}\n` + l.map(x => `- ${x.eigen ? '' : x.packs + '× '}${x.name}`).join('\n'); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); meldung('Zettel kopiert'); } } catch (e) {} },
  suche(x) { sucheBlatt(x); }, essenTag(x) { const d = tag(+x, V.essenTag); if (d > tag(1)) return; V.essenTag = d; zeichnen(true); }, scan(x) { scanBlatt(x); },
  async online() { const q = sz.q, s = sz; s.online = 'laedt'; treffer(); let l; try { l = await offSuche(q); l.forEach(x => { sammlung[x.id] = x; }); } catch (e) { l = 'fehler'; } if (sz === s && s.q === q) { s.online = l; treffer(); } },
  artikel(x) { const a = finde(x); if (a) portionBlatt(a); }, pg(x) { po.g = +x; $('#pg').value = x; portionNeu(); }, pmal(x) { A.pg(Math.round(po.g * x)); }, slot(x) { po.slot = x; portionNeu(); },
  portionOk() { const { x, g, slot, eintrag: e } = po, f = g / 100; if (!(g > 0)) return meldung('Wie viel Gramm waren es?'); const d = V.tab === 'essen' ? V.essenTag : tag(); if (e) S.tagebuch[d] = S.tagebuch[d].filter(q => q.id !== e.id); eintragen(d, slot, { name: x.name, kcal: x.kcal * f, p: x.p * f, c: x.c * f, f: x.f * f, g, ref: x.id }); const a = S.artikel[x.id]; S.artikel[x.id] = { ...x, n: (a?.n || 0) + (e ? 0 : 1), zuletzt: tag(), g: x.g }; fertigEssen(x.name); },
  artikelWeg(x) { delete S.artikel[x]; sichern(); blattZu(); neu(); }, eintrag(x) { const e = S.tagebuch[V.essenTag].find(q => q.id === x), a = e.ref && finde(e.ref); if (a && e.g) portionBlatt(a, e); else blatt(`<h2>${esc(e.name)}</h2><div class="ab">${vier(e)}</div><button class="kn weg breit ab" ${dazu('eintragWeg', x)}>Eintrag löschen</button>`); }, eintragWeg(x) { S.tagebuch[V.essenTag] = S.tagebuch[V.essenTag].filter(q => q.id !== x); sichern(); blattZu(); neu(); },
  kopieren() { const d = V.essenTag; S.tagebuch[d] = (S.tagebuch[tag(-1, d)] || []).map(x => ({ ...x, id: uid() })); sichern(); neu(); }, eigen() { eigenBlatt($('#q')?.value || $('#mq')?.value || ''); },
  mensa() { mensaListe(); }, mensaGericht(x) { const g = MENSA_GERICHTE.find(g => g.id === x); tellerBlatt(g.name, g, []); }, mensaPlan(x) { const [d, i] = x.split('|'), g = MENSA.tage[d][+i], n = mensaSchaetzung(g.n); tellerBlatt(g.n, n || { name: g.n, kcal: 550, p: 22, c: 62, f: 23, unsicher: true }, n && n.extra ? beilagenVon(g).map(b => b.name) : []); },
  beilage(x) { me.b.has(x) ? me.b.delete(x) : me.b.add(x); klick(); tellerNeu(true); }, groesse(x) { me.groesse = +x; tellerNeu(true); }, tellerOk() { eintragen(V.tab === 'essen' ? V.essenTag : tag(), sz?.slot && sz.slot !== 'Snacks' ? sz.slot : 'Mittag', { name: 'Mensa: ' + me.name + (me.b.size ? ' mit ' + [...me.b].join(', ') : ''), ...tellerWert() }); fertigEssen('Teller'); },
  figur(k) { S.figur = k; V.bro = null; klick(); sichern(); neu(); gesicht('lach', 1200); }, broEcht() { V.bro = null; neu(); },
  wiegen() { const l = S.gewichte[S.gewichte.length - 1]; blatt(`<h2>Gewicht heute</h2><form data-form="gewicht" class="ab"><div class="feld"><input name="t" inputmode="decimal" value="${l ? zahl(l.kg, 1) : ''}" placeholder="90,5" aria-label="Gewicht in Kilo"><em>kg</em></div><button class="kn haupt breit ab">Gewicht speichern</button></form>`); $('#inhalt input').select(); },
  einstellungen() {
    const z = S.ziel, url = location.origin + location.pathname + '?steps=8500&weight=90.5';
    blatt(`<h2>Einstellungen</h2><form data-form="ziele" class="ab"><h3>Tagesziele</h3><div class="koerbe ab">${[['kcal', 'Kalorien'], ['p', 'Protein (g)'], ['c', 'Carbs (g)'], ['f', 'Fett (g)'], ['wasser', 'Wasser (ml)'], ['schritte', 'Schritte'], ['kg', 'Zielgewicht (kg)']].map(([k, n]) => `<label class="klein">${n}<input name="${k}" inputmode="decimal" value="${z[k]}"></label>`).join('')}</div><button class="kn haupt breit ab">Ziele speichern</button></form>
    <div class="zwischen ab2"><b>Pausenuhr nach jedem Satz</b><button class="chip ${S.pause ? 'an' : ''}" ${dazu('pauseAn')}>${S.pause ? 'An' : 'Aus'}</button></div>
    <button class="kn breit ab" ${dazu('profil')}>Ziele neu ausrechnen</button><div class="zwischen ab"><b>Töne</b><button class="chip ${S.tonAus ? '' : 'an'}" ${dazu('tonSchalter')}>${S.tonAus ? 'Aus' : 'An'}</button></div><div class="zwischen ab"><b>Creatin-Erinnerung</b><button class="chip ${S.creatinAn ? 'an' : ''}" ${dazu('creatinSchalter')}>${S.creatinAn ? 'An' : 'Aus'}</button></div>
    <h3 class="ab2">Deine Daten</h3><p class="leise ab">Alles liegt nur auf diesem Gerät. Mach ab und zu ein Backup.</p><div class="koerbe ab"><button class="kn" ${dazu('backup')}>Backup sichern</button><label class="kn">Backup laden<input type="file" accept=".json,application/json" id="datei" hidden></label></div>
    <h3 class="ab2">Apple Health</h3><p class="leise ab">Bau in der App Kurzbefehle eine Automation, die diese Adresse mit deinen Schritten und deinem Gewicht öffnet. Das klappt nur im selben Browser, in dem du FORM. nutzt.</p><p class="klein ab" style="overflow-wrap:anywhere">${esc(url)}</p>
    <p class="leise klein ab2">Produktdaten: Open Food Facts (ODbL). Speiseplan: Studierendenwerk Saarland und OpenMensa${MENSA.stand ? ', Stand ' + esc(MENSA.stand) : ', noch nicht geladen'}. Kalorien der Mensa sind geschätzt.</p>`);
  },
  tonSchalter() { S.tonAus = !S.tonAus; sichern(); ton('satz'); A.einstellungen(); }, pauseAn() { S.pause = !S.pause; sichern(); A.einstellungen(); }, backup() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `form-backup-${tag()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
};
function fertigEssen(n) { const v = +($('[data-rest]')?.dataset.rest ?? NaN); sichern(); blattZu(); neu(); klick(); const el = $('[data-rest]'); if (el && !isNaN(v)) zaehlen(el, v, +el.dataset.rest, 650, x => zahl(Math.abs(x))); ton('satz'); meldung(`${n} eingetragen`); }
const num = s => { const n = parseFloat(String(s).replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) && n >= 0 ? n : 0; };
const FORMULARE = {
  kcal(d) { const k = num(d.kcal); if (!k || k > 6000) return meldung('Wie viele Kalorien waren es?'); eintragen(essTag(), sz?.slot || slotJetzt(), { name: d.name.trim() || 'Schnell eingetragen', kcal: k, p: num(d.p), c: 0, f: 0 }); fertigEssen(zahl(k) + ' kcal'); },
  mahl(d, sl) { const n = d.t.trim(); if (!n) return; S.mahlzeiten = S.mahlzeiten.filter(m => m.name !== n); S.mahlzeiten.unshift({ id: uid(), name: n, l: slotEintraege(V.essenTag, sl).map(({ id, slot, ...x }) => x) }); sichern(); blattZu(); meldung('Gemerkt. Du findest sie beim Eintragen ganz oben.'); },
  profil(d) {
    Object.assign(pf, { cm: num(d.cm), kg: num(d.kg), alter: Math.round(num(d.alter)), zielKg: num(d.zielKg) || undefined });
    if (pf.cm < 120 || pf.cm > 230) return meldung('Die Größe bitte in Zentimetern'); if (pf.kg < 35 || pf.kg > 300) return meldung('Das Gewicht sieht nicht richtig aus'); if (pf.alter < 14 || pf.alter > 99) return meldung('Das Alter sieht nicht richtig aus');
    if (pf.zielKg && pf.zielKg < 18.5 * (pf.cm / 100) ** 2) return meldung(`Das Zielgewicht wäre Untergewicht. Nimm mindestens ${zahl(Math.ceil(18.5 * (pf.cm / 100) ** 2))} kg.`);
    const z = zieleRechnen(pf);
    blatt(`<h2>Dein Vorschlag</h2><div class="ab">${vier(z)}</div><p class="ab">Du verbrauchst geschätzt <b>${zahl(z.umsatz)} kcal</b> am Tag. ${z.sperre ? 'Abnehmen schlage ich dir hier nicht vor, deshalb steht das Ziel auf Gewicht halten. Sprich dafür mit deinem Arzt.' : { ab: 'Zum Abnehmen liegt dein Ziel etwa 15 % darunter. Das ist ein ruhiges Tempo, bei dem du noch gut trainieren kannst.', halten: 'Damit hältst du dein Gewicht.', auf: 'Für den Muskelaufbau liegt dein Ziel etwas darüber.' }[pf.ziel]}</p>
    <p class="leise klein ab">Gerechnet mit der Formel von Mifflin und St Jeor. Das ist eine Schätzung und keine ärztliche Beratung. Nach zwei Wochen mit Essen und Gewicht zeigt dir die App unter ${figur().name} deinen echten Verbrauch.</p><div style="display:grid;gap:10px" class="ab2"><button class="kn haupt breit" ${dazu('zieleNehmen')}>Ziele übernehmen</button><button class="kn breit" ${dazu('pfWahl', 'ziel|' + pf.ziel)}>Angaben ändern</button></div>`);
  },
  wert(d, x) { const [id, i, k] = x.split('|'), n = num(d.t), ex = exFinden(id), m = Math.max(ex.defaultKg || 0, ...Object.values(S.verlauf[exKey(ex)] || {}).flat().map(q => q.kg || 0)); if (k !== 'kg' && n < 1) return meldung('Mindestens 1'); if (k === 'kg' && n > 400) return meldung('Das sind mehr als 400 kg. Komma vergessen?'); if (k === 'kg' && n > m * 2 && n > 20 && d.ok !== String(n)) { meldung(`${zahl(n, 1)} kg? Dein Höchstes sind ${zahl(m, 1)} kg. Nochmal tippen zum Bestätigen.`); const f = $('[data-form=wert]'); let h = f.querySelector('[name=ok]'); if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.name = 'ok'; f.append(h); } h.value = String(n); return; } blattZu(); satzWert(id, +i, k, k === 'kg' ? n : Math.round(n)); },
  eigen(d) { const t = d.t.trim(); if (!t) return; S.eigene.push({ id: uid(), name: t, ok: false }); sichern(); neu(); $('[data-form=eigen] input')?.focus(); },
  notiz(d, k) { S.notizen[k] = d.t.trim(); sichern(); blattZu(); neu(); }, schritte(d, k) { S.schritte[k] = Math.round(num(d.t.replace(/\./g, ''))); sichern(); blattZu(); neu(); },
  gewicht(d) { const k = num(d.t); if (k < 35 || k > 300) return meldung('Das Gewicht sieht nicht richtig aus'); gewichtSetzen(k); blattZu(); neu(); meldung('Gewicht gespeichert'); },
  ziele(d) { Object.keys(S.ziel).forEach(k => { const n = num(d[k]); if (n) S.ziel[k] = k === 'kcal' ? Math.max(1500, n) : n; }); sichern(); blattZu(); neu(); meldung(num(d.kcal) < 1500 ? 'Gespeichert. Unter 1.500 kcal geht das Ziel nicht.' : 'Ziele gespeichert'); },
  preis(d, k) { const n = num(d.preis); if (n) S.preise[S.markt + ':' + k] = n; else delete S.preise[S.markt + ':' + k]; sichern(); blattZu(); neu(); }, code(d) { const c = d.code.replace(/\D/g, ''); if (c.length < 8) return meldung('Der Barcode hat mindestens 8 Ziffern'); codeDa(c); },
  artikel(d) { const code = d.code, x = { id: code ? 'b:' + code : 'e:' + uid(), name: d.name.trim(), kcal: num(d.kcal), p: num(d.p), c: num(d.c), f: num(d.f), g: num(d.g) || 100, portion: '1 Portion' }; if (!x.name) return; if (code) artikelDa(x, code); else { S.artikel[x.id] = { ...x, n: 0, zuletzt: tag() }; sichern(); portionBlatt(x); } }
};
document.addEventListener('click', () => aktualisieren(), true); /* vor jeder Aktion: richtiger Tag, neuester Stand */
document.addEventListener('click', e => { if (e.target.id === 'blatt') return blattZu(); const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'stell' && gehalten) { gehalten = false; return; } A[b.dataset.a](b.dataset.x, b); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); FORMULARE[f.dataset.form](Object.fromEntries(new FormData(f)), f.dataset.k); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#start').hidden) startWeg(); else blattZu(); } });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { sz.q = t.value; sz.online = null; treffer(); } else if (t.id === 'mq') mensaTreffer(); else if (t.id === 'pg') { po.g = num(t.value); portionNeu(); }
  else if (t.id === 'broRegler') { V.bro = +t.value; if (!reglerBild) reglerBild = requestAnimationFrame(() => { reglerBild = 0; neu(); }); }
  else if (t.dataset.satz) { const [id, i, k] = t.dataset.satz.split('|'), ex = exFinden(id), s = saetze(V.tag, ex), alt = s[+i][k], n = num(t.value); s[+i][k] = n; if (!s[+i].ok) for (let j = +i + 1; j < s.length; j++) if (!s[j].ok && s[j][k] === alt) { s[j][k] = n; const f = $(`[data-satz="${id}|${j}|${k}"]`); if (f) f.value = zahl(n, 2); } verlaufSchreiben(V.tag, ex); trainingPruefen(V.tag); sichern(); neu(); }
});
document.addEventListener('focusin', e => { if (e.target.dataset?.satz || e.target.id === 'pg') setTimeout(() => e.target.select(), 0); });
document.addEventListener('change', e => {
  if (e.target.id === 'datei' && e.target.files[0]) { const r = new FileReader(); r.onload = () => { try { const p = JSON.parse(r.result); if (!p.ziel || !p.tagebuch) throw 0; S = { ...leer(), ...p }; sichern(); blattZu(); zeichnen(true); meldung('Backup geladen'); } catch (x) { meldung('Das ist kein FORM.-Backup'); } }; r.readAsText(e.target.files[0]); }
});

/* ---------- Start ---------- */
function startWeg() { const e = $('#start'); e.classList.add('weg'); ton('satz'); S.zitatTag = tag(); sichern(); setTimeout(() => { e.hidden = true; e.innerHTML = ''; creatinFragen(); }, 480); }
function startZeigen() { if (S.zitatTag === tag()) return creatinFragen(); if (!$('#blatt').hidden) blattZu(); const e = $('#start'), z = zitat(); e.classList.remove('weg'); e.classList.toggle('lang', z.length > 58); e.innerHTML = `<div><b>${datum(tag())}</b><blockquote>${esc(z)}</blockquote></div>${live(trainings())}<button class="kn haupt breit">Los geht’s</button>`; e.hidden = false; breite(trainings()); e.onclick = startWeg; }
function ausAdresse() { const p = new URLSearchParams(location.search), w = num(p.get('weight') || 0), s = Math.round(num(p.get('steps') || 0)); if (w > 35 && w < 300) gewichtSetzen(Math.round(w * 10) / 10); if (s && s < 150000) S.schritte[tag()] = s; if (p.has('weight') || p.has('steps')) { sichern(); history.replaceState({}, '', location.pathname); meldung('Werte aus Apple Health übernommen'); } }
/* Plus und Minus: einmal tippen ist ein Schritt, gedrückt halten läuft langsam weiter */
let halteUhr, gehalten = false, reglerBild = 0;
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=stell]'); gehalten = false; clearInterval(halteUhr); clearTimeout(halteUhr); if (!b) return; halteUhr = setTimeout(() => { gehalten = true; halteUhr = setInterval(() => A.stell(b.dataset.x), 220); }, 480); });
['pointerup', 'pointercancel', 'pointerleave', 'scroll'].forEach(n => document.addEventListener(n, () => { clearTimeout(halteUhr); clearInterval(halteUhr); }, true));
let heuteWar = tag();
function aktualisieren() {
  if (document.hidden) return; const anders = abgleichen(), t = tag();
  if (t !== heuteWar) { if (V.essenTag === heuteWar) V.essenTag = t; heuteWar = t; V.tag = wochentag(); zeichnen(true); startZeigen(); } else if (anders) neu();
}
document.addEventListener('visibilitychange', aktualisieren); ['pageshow', 'focus', 'storage'].forEach(e => window.addEventListener(e, aktualisieren)); setInterval(aktualisieren, 20000);
$('.zu').innerHTML = ic('x'); ausAdresse(); zeichnen(); startZeigen(); mensaLaden().then(() => { if (V.tab === 'heute') neu(); });
try { navigator.storage?.persist?.(); } catch (e) {}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
