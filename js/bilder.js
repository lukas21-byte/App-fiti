/* Bilder und Figuren. Die Bilder selbst entstehen in scripts/bilder-rendern.py */
function zufall(seed) { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }
const korbBild = r => `img/rezepte/${r.id}.webp`;

/* n = abgeschlossene Trainings. 0 = Feldsack, 100 = Maschine */
/* Figuren zur Auswahl. ruf = Zuruf auf Vietnamesisch mit Übersetzung. */
const FIGUREN = {
  bro: { name: 'Bro', dein: 'Dein Bro', kilo: [205, 83] },
  minh: { name: 'Minh', dein: 'Minh', kilo: [205, 74], stern: true, ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] },
  linh: { name: 'Linh', dein: 'Linh', w: true, kilo: [165, 58], stern: true, ruf: [['Cố lên!', 'Gib alles!'], ['Giỏi lắm!', 'Sehr gut!']] }
};
const figur = () => FIGUREN[S.figur] || FIGUREN.bro;
function broKilo(n, F = figur()) { return Math.round(F.kilo[0] - (F.kilo[0] - F.kilo[1]) * Math.min(1, n / 100)); }
const figurName = (F = figur()) => Object.keys(FIGUREN).find(k => FIGUREN[k] === F);
/* Fertig gerendertes Standbild, bis die 3D-Halle da ist und für kleine Plätze */
const figurBild = (n, F = figur()) => `<img src="img/icons/${figurName(F)}-${Math.round(Math.min(100, n) / 25) * 25}.webp" alt="${F.dein} nach ${Math.round(n)} Trainings, ${broKilo(n, F)} Kilo">`;
/* Was die Figur sagt, wenn man sie antippt */
const SPRUECHE = { anfang: ['Ey, nicht kitzeln!', 'Das ist alles Speicher.', 'Ich war gerade erst sitzen.', 'Heute Gym? Echt jetzt?', 'Die Pizza war schon auf.', 'Mein Bauch hat Nachhall.'], mitte: ['Merkst du das? Weniger Wackeln.', 'Die Hose rutscht. Geil.', 'Ein Satz geht noch.', 'Ich hab heute Treppe genommen.', 'Wo ist eigentlich die Pizza hin?'], ende: ['Fass mal an. Beton.', 'Aufwärmen? Ich bin warm.', 'Ich passe in meine alte Jeans.', 'Wer hat hier die Hanteln leicht gemacht?'], fertig: ['Für heute sind wir durch.', 'Duschen wäre jetzt gut.', 'Morgen spür ich das.'] };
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
