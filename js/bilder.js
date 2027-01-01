/* Zeichnungen: Blick von oben in beide Körbe, und der Bro. */
function zufall(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }
function ton(hex, d) { const n = parseInt(hex.slice(1), 16), k = v => Math.max(0, Math.min(255, Math.round(v + d))); return `rgb(${k(n >> 16)},${k((n >> 8) & 255)},${k(n & 255)})`; }

const FORMEN = {
  stueck: (f, z) => `<path d="M-15-6Q-12-17 2-15 17-14 16 0 15 14 1 14-15 14-15-6Z" fill="${f}"/><path d="M-8-6 7-10M-9 2 9-3M-6 9 8 5" stroke="${ton(f, -55)}" stroke-width="2.4" stroke-linecap="round"/>`,
  filet: f => `<path d="M-27-8Q-20-19 6-16 28-13 28 0 27 14 2 15-22 16-27 6Z" fill="${f}"/><path d="M-17-9Q-12 0-17 9M-5-12Q1 0-5 11M8-12Q14 0 8 11" stroke="${ton(f, 32)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  ball: f => `<circle r="11" fill="${f}"/><path d="M-6-4Q-3-8 2-7" stroke="${ton(f, 60)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  wuerfel: f => `<rect x="-11" y="-11" width="22" height="22" rx="4" fill="${f}"/><path d="M-11 5 11 7V8a3 3 0 0 1-3 3H-8a3 3 0 0 1-3-3Z" fill="${ton(f, -45)}"/>`,
  stift: f => `<rect x="-20" y="-5" width="40" height="10" rx="4" fill="${f}"/><path d="M-15-1H14" stroke="${ton(f, 45)}" stroke-width="2" stroke-linecap="round"/>`,
  streifen: f => `<path d="M-19-3Q0-13 19-3L17 5Q0-4-17 5Z" fill="${f}"/><path d="M-13-3Q0-9 13-3" stroke="${ton(f, 50)}" stroke-width="1.8" fill="none"/>`,
  scheibe: f => `<circle r="14" fill="${ton(f, -35)}"/><circle r="11.5" fill="${ton(f, 45)}"/><circle r="4" fill="${f}"/>`,
  roeschen: f => `<path d="M-4 2h8l3 13h-14Z" fill="${ton(f, 45)}"/><circle cx="-8" cy="-2" r="8" fill="${f}"/><circle cx="8" cy="-2" r="8" fill="${ton(f, -12)}"/><circle cy="-9" r="9" fill="${ton(f, 14)}"/>`,
  ring: f => `<circle r="11" fill="none" stroke="${f}" stroke-width="4"/><circle r="6" fill="none" stroke="${ton(f, 60)}" stroke-width="2"/>`,
  bogen: f => `<path d="M-12 7A13 13 0 1 1 11 9L5 3A6 6 0 1 0-5 3Z" fill="${f}"/><path d="M-9-3-5-1M0-10V-5M10-4 6-1" stroke="${ton(f, -50)}" stroke-width="2"/>`,
  ei: f => `<ellipse rx="13" ry="17" fill="${f}"/><circle cy="3" r="7.5" fill="#F7A81B"/>`,
  blatt: f => `<path d="M-15 0Q0-15 15 0 0 15-15 0Z" fill="${f}"/><path d="M-12 0H11" stroke="${ton(f, 45)}" stroke-width="2"/>`,
  krume: f => `<g fill="${f}"><circle cx="-7" cy="-3" r="3"/><circle cx="3" cy="-6" r="3.4"/><circle cx="6" cy="4" r="2.8"/><circle cx="-3" cy="6" r="3"/></g>`,
  klecks: f => `<path d="M-9-5Q0-13 9-5 14 5 2 8-13 9-9-5Z" fill="${f}" opacity=".9"/>`
};
const bildCache = {};
function korb(teile, x, y, w, h, rnd) {
  const liste = [];
  Object.entries(teile).forEach(([k, g]) => {
    const z = ZUTATEN[k]; if (!z) return;
    const n = z.form === 'krume' || z.form === 'klecks' ? 5 : Math.max(3, Math.round(Math.pow(g, .62) / (z.form === 'filet' ? 4.6 : 1.7)));
    if (g > 9 || z.form === 'krume') for (let i = 0; i < n; i++) liste.push(z);
  });
  const oben = liste.filter(z => /krume|klecks/.test(z.form)), unten = liste.filter(z => !/krume|klecks/.test(z.form));
  for (let i = unten.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [unten[i], unten[j]] = [unten[j], unten[i]]; }
  const sp = unten.length < 8 ? 2 : unten.length < 13 ? 3 : 4, ze = Math.max(1, Math.ceil(unten.length / sp)), gr = unten.length < 8 ? 1.5 : unten.length < 13 ? 1.2 : 1.02;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="#1B2426"/><rect x="${x + 7}" y="${y + 7}" width="${w - 14}" height="${h - 14}" rx="18" fill="#2D393B"/>`;
  for (let a = 0; a < 6; a++) for (let b = 0; b < 9; b++) s += `<circle cx="${x + 22 + a * (w - 44) / 5}" cy="${y + 22 + b * (h - 44) / 8}" r="3" fill="#1B2426"/>`;
  const setze = (z, cx, cy, sc) => { const r = Math.round(rnd() * 360); s += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${r}) scale(${sc})"><g transform="translate(1.5 3)" opacity=".28" style="filter:brightness(0)">${FORMEN[z.form](z.farbe)}</g>${FORMEN[z.form](z.farbe)}</g>`; };
  unten.forEach((z, i) => setze(z, x + 25 + (i % sp + .1 + rnd() * .8) * (w - 50) / sp, y + 25 + (Math.floor(i / sp) + .1 + rnd() * .8) * (h - 50) / ze, gr));
  oben.forEach(z => setze(z, x + 26 + rnd() * (w - 52), y + 26 + rnd() * (h - 52), .85));
  return s + `<rect x="${x + w / 2 - 20}" y="${y + h - 3}" width="40" height="26" rx="8" fill="#1B2426"/>`;
}
function korbBild(r) {
  if (!bildCache[r.id]) {
    const rnd = zufall(r.id);
    bildCache[r.id] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 270"><rect width="320" height="270" fill="${r.farbe}"/><rect y="200" width="320" height="70" fill="${ton(r.farbe, -22)}"/>${korb(r.k1.i, 18, 18, 138, 208, rnd)}${korb(r.k2.i, 164, 18, 138, 208, rnd)}</svg>`);
  }
  return bildCache[r.id];
}

/* n = abgeschlossene Trainings. 0 = Feldsack, 100 = Maschine */
/* Figuren zur Auswahl. ruf = Zuruf auf Vietnamesisch mit Übersetzung. */
const FIGUREN = {
  bro: { name: 'Bro', dein: 'Dein Bro', kilo: [205, 83], haut: '#F0BE94', dunkel: '#DB9F72', hemd: '#FFC83D', falte: '#D99F16', hose: '#17474C', haar: '#3B2418', band: '#FF6B4A', schuh: '#FF6B4A' },
  minh: { name: 'Minh', dein: 'Minh', kilo: [205, 74], haut: '#E9B88A', dunkel: '#CF9868', hemd: '#D8232A', falte: '#A3141B', hose: '#1B2F4B', haar: '#17110F', band: '#FFD52E', schuh: '#F4FAF6', stern: true, ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] },
  linh: { name: 'Linh', dein: 'Linh', w: true, kilo: [165, 58], haut: '#EDC097', dunkel: '#D3A074', hemd: '#D8232A', falte: '#A3141B', hose: '#1B2F4B', haar: '#17110F', band: '#FFD52E', schuh: '#F4FAF6', stern: true, ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] }
};
const figur = () => FIGUREN[S.figur] || FIGUREN.bro;
let broNr = 0;
function broKilo(n, F = figur()) { return Math.round(F.kilo[0] - (F.kilo[0] - F.kilo[1]) * Math.min(1, n / 100)); }
function sternPfad(x, y, g) { return 'M' + [...Array(10)].map((_, i) => { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? g * .4 : g; return `${(+x + Math.cos(w) * q).toFixed(1)} ${(+y + Math.sin(w) * q).toFixed(1)}`; }).join('L') + 'Z'; }
function broBild(n, froh, F = figur()) {
  const t = Math.min(1, Math.max(0, n / 100)), l = (a, b) => +(a + (b - a) * t).toFixed(1), c = 170, id = 'bro' + (++broNr);
  const { haut, dunkel, hemd, falte } = F, s = F.w ? l(66, 50) : l(74, 66), b = F.w ? l(126, 34) : l(134, 41), by = l(212, 190), un = l(284, 246), arm = F.w ? l(43, 23) : l(47, 31);
  const koerper = `M${c - s} 118C${c - s - l(30, 12)} 126 ${c - b} ${l(150, 148)} ${c - b} ${by}C${c - b} ${un - 8} ${c - b * .5} ${un} ${c} ${un}C${c + b * .5} ${un} ${c + b} ${un - 8} ${c + b} ${by}C${c + b} ${l(150, 148)} ${c + s + l(30, 12)} 126 ${c + s} 118Q${c} ${l(96, 104)} ${c - s} 118Z`;
  const bein = l(62, 34), bx = l(44, 22), saum = l(222, 262), ell = F.w ? l(141, 68) : l(150, 84), kx = F.w ? +l(51, 34) : +l(54, 35);
  return `<svg viewBox="0 0 340 340" role="img" aria-label="${F.dein} nach ${n} Trainings, ${broKilo(n, F)} Kilo">
  <defs><clipPath id="${id}"><rect width="340" height="${saum}"/></clipPath></defs>
  <ellipse cx="${c}" cy="326" rx="${l(120, 66)}" ry="9" fill="#000" opacity=".28"/>
  <g stroke-linecap="round" fill="none"><path d="M${c - bx} 262V318M${c + bx} 262V318" stroke-linecap="butt" stroke="${haut}" stroke-width="${bein}"/><path d="M${c - bx} 246V280M${c + bx} 246V280" stroke="${F.hose}" stroke-width="${+bein + 10}"/><path d="M${c - bx - bein / 2 + 4} 317H${c - bx + bein / 2 - 8}M${c + bx - bein / 2 + 8} 317H${c + bx + bein / 2 - 4}" stroke="${F.schuh}" stroke-width="${l(22, 18)}"/></g>
  ${F.w ? `<path class="bro-kopf" d="M${c - kx - 3} 58Q${c} -4 ${c + kx + 3} 58L${c + kx + 15} ${l(168, 158)}Q${c + kx - 2} ${l(184, 172)} ${c + kx - 18} 158H${c - kx + 18}Q${c - kx + 2} ${l(184, 172)} ${c - kx - 15} ${l(168, 158)}Z" fill="${F.haar}"/>` : ''}
  <g class="bro-arm" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M${c - s + 4} 134Q${c - ell} ${l(160, 150)} ${c - ell + l(4, 0)} ${l(212, 204)}M${c + s - 4} 134Q${c + ell} ${l(160, 150)} ${c + ell - l(4, 0)} ${l(212, 204)}" stroke="${dunkel}" stroke-width="${arm}"/><path d="M${c - s + 4} 132L${c - s - l(38, 10)} ${l(150, 152)}M${c + s - 4} 132L${c + s + l(38, 10)} ${l(150, 152)}" stroke="${hemd}" stroke-width="${+arm + 6}"/></g>
  ${n >= 20 ? `<g transform="translate(${c + ell - l(4, 0)} ${l(222, 214)})"><rect x="-26" y="-4" width="52" height="8" rx="4" fill="#B9C7C8"/><rect x="-34" y="-15" width="13" height="30" rx="4" fill="#FF6B4A"/><rect x="21" y="-15" width="13" height="30" rx="4" fill="#FF6B4A"/></g>` : ''}
  <g class="bro-bauch"><path d="${koerper}" fill="${haut}"/><path d="${koerper}" fill="${hemd}" clip-path="url(#${id})"/>
  ${t < .55 ? `<path d="M${c - b * .8} ${saum}Q${c} ${saum + 16} ${c + b * .8} ${saum}" stroke="${falte}" stroke-width="5" fill="none"/><ellipse cx="${c}" cy="${l(254, 250)}" rx="6" ry="${l(8, 3)}" fill="${dunkel}"/><path d="M${c - 52} 163Q${c - 28} 180 ${c - 6} 164M${c + 52} 163Q${c + 28} 180 ${c + 6} 164" stroke="${falte}" stroke-width="${l(5, 3)}" fill="none" stroke-linecap="round"/>` : `<path d="M${c - 40} 152Q${c - 20} 164 ${c - 2} 153M${c + 40} 152Q${c + 20} 164 ${c + 2} 153M${c} 158V222M${c - 18} 178H${c + 18}M${c - 17} 198H${c + 17}" stroke="${falte}" stroke-width="4" fill="none" stroke-linecap="round" opacity="${((t - .5) * 2).toFixed(2)}"/>`}${F.stern ? `<path d="${sternPfad(c, l(203, 139), l(20, 11))}" fill="#FFD52E"/>` : ''}</g>
  <g class="bro-kopf">${t < .7 ? `<ellipse cx="${c}" cy="${l(106, 92)}" rx="${l(56, 26)}" ry="${l(23, 12)}" fill="${dunkel}"/>` : `<rect x="${c - 17}" y="88" width="34" height="28" rx="10" fill="${dunkel}"/>`}
  <ellipse cx="${c}" cy="68" rx="${kx}" ry="${l(44, 40)}" fill="${haut}"/><path d="M${c - +l(51, 33)} 54Q${c - 30} 16 ${c} 18T${c + +l(51, 33)} 54Q${c} 36 ${c - +l(51, 33)} 54Z" fill="${F.haar}"/><path d="M${c - +l(52, 34)} 56Q${c} 40 ${c + +l(52, 34)} 56" stroke="${F.band}" stroke-width="10" fill="none"/>
  ${F.w ? `<path d="M${c - kx + 2} 50C${c - kx - 14} 84 ${c - kx - 4} 112 ${c - kx - 12} ${l(158, 148)}Q${c - kx + 10} ${l(150, 140)} ${c - kx + +l(8, 4)} 106Q${c - kx + +l(2, -1)} 78 ${c - kx + +l(17, 11)} 54ZM${c + kx - 2} 50C${c + kx + 14} 84 ${c + kx + 4} 112 ${c + kx + 12} ${l(158, 148)}Q${c + kx - 10} ${l(150, 140)} ${c + kx - +l(8, 4)} 106Q${c + kx - +l(2, -1)} 78 ${c + kx - +l(17, 11)} 54Z" fill="${F.haar}"/><path d="M${c - 23} 69q2-6 8-5.500M${c + 23} 69q-2-6-8-5.500" stroke="#22150E" stroke-width="2.4" stroke-linecap="round" fill="none"/>` : ''}
  <circle cx="${c - 17}" cy="70" r="4.4" fill="#22150E"/><circle cx="${c + 17}" cy="70" r="4.4" fill="#22150E"/><ellipse cx="${c - 32 * +l(1, .7)}" cy="82" rx="8" ry="5" fill="#EE8465" opacity="${l(.75, .25)}"/><ellipse cx="${c + 32 * +l(1, .7)}" cy="82" rx="8" ry="5" fill="#EE8465" opacity="${l(.75, .25)}"/>
  <path d="${froh ? `M${c - 17} 84Q${c} 110 ${c + 17} 84Z` : t < .15 ? `M${c - 11} 92Q${c} 87 ${c + 11} 92` : `M${c - 13} 87Q${c} ${l(93, 102)} ${c + 13} 87`}" stroke="#22150E" stroke-width="4" fill="${froh ? '#FFF' : 'none'}" stroke-linecap="round"/>
  ${t < .3 && !froh ? `<path d="M${c + 60} 40q-9 13 0 17 9-4 0-17Z" fill="#8ED8E8"/><path d="M${c - 66} 62q-7 10 0 13 7-3 0-13Z" fill="#8ED8E8"/>` : ''}</g></svg>`;
}
const BRO_STUFEN = [
  [0, 'Der Feldsack', 'Er schwitzt schon beim Schuhebinden. Hol ihn da raus.'],
  [3, 'Treppen gehen wieder', 'Zweiter Stock ohne Pause. Fast.'],
  [8, 'Ein Loch enger', 'Der Gürtel merkt es zuerst.'],
  [15, 'Stammgast', 'Am Tresen grüßen sie ihn mit Namen.'],
  [25, 'Hantel in der Hand', 'Und er lässt sie nicht mehr fallen.'],
  [40, 'Das Shirt passt', 'Der Bauch bleibt endlich drin.'],
  [55, 'Kanten in Sicht', 'Jemand hat nach seinem Plan gefragt.'],
  [70, 'Breites Kreuz', 'Türen werden langsam zum Thema.'],
  [85, 'Fast fertig', 'Montag ist sein Lieblingstag.'],
  [100, 'Die Maschine', 'Hundert Trainings. Kein einziges geschenkt.']
];
const STUFEN_LINH = { 0: ['Ganz am Anfang', 'Sie schwitzt schon beim Schuhebinden. Hol sie da raus.'], 15: ['Stammgast', 'Am Tresen grüßen sie sie mit Namen.'], 25: ['Hantel in der Hand', 'Und sie lässt sie nicht mehr fallen.'], 55: ['Kanten in Sicht', 'Jemand hat nach ihrem Plan gefragt.'], 85: ['Fast fertig', 'Montag ist ihr Lieblingstag.'] };
const stufen = () => figur().w ? BRO_STUFEN.map(s => STUFEN_LINH[s[0]] ? [s[0], ...STUFEN_LINH[s[0]]] : s) : BRO_STUFEN;
function broStufe(n) { return stufen().filter(s => n >= s[0]).pop(); }
