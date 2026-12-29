/* Rezepte für zwei Körbe. Mengen in g pro Portion. Alles ohne Herd:
   k1/k2 = Korb links/rechts { t: °C, m: Minuten, i: Zutaten, s: Schüttel-Hinweis }, dazu = kommt nach dem Garen dazu. */
const REZEPTE = [];
function R(id, name, farbe, tags, k1, k2, dazu, schritte) { REZEPTE.push({ id, name, farbe, tags, k1, k2, dazu, schritte }); }
const K = (t, m, i, s) => ({ t, m, i, s });

R('teriyaki','Teriyaki-Hähnchen mit Brokkoli','#E4572E','asia gefluegel', K(190,15,{haehnchen:180,teriyaki:25,oel:3},'einmal wenden'), K(180,12,{brokkoli:200,oel:3},'einmal schütteln'), {expressreis:125},
 ['Hähnchen in 3 cm große Würfel schneiden und mit der Teriyaki-Soße mischen.','Brokkoli gefroren mit Öl und Salz in Korb 2 geben.','Reisbeutel 2 Minuten in der Mikrowelle erwärmen, alles in Boxen verteilen.']);
R('paprikachicken','Paprika-Chicken mit Süßkartoffel','#F2A541','gefluegel klassiker', K(190,16,{haehnchen:180,paprika:100,paprikapulver:3,oel:4},'einmal wenden'), K(200,18,{suesskartoffel:240,oel:4},'zweimal schütteln'), {skyr:50},
 ['Süßkartoffel in 2 cm Würfel, Hähnchen und Paprika in Streifen schneiden.','Hähnchen, Paprika, Paprikapulver, Salz und Öl mischen.','Skyr mit Salz und Zitrone als Dip getrennt einpacken.']);
R('gyros','Gyros-Box mit Kartoffeln und Tzatziki','#2F6FDE','gefluegel griechisch klassiker', K(200,15,{schenkel:180,zwiebel:50,gyros:5,oel:3},'einmal wenden'), K(200,20,{kartoffeln:260,oel:5},'zweimal schütteln'), {skyr:80,gurke:80},
 ['Fleisch in Streifen schneiden und mit Gyros-Gewürz, Zwiebel und Öl mischen.','Kartoffeln in kleine Würfel schneiden, salzen und ölen.','Gurke raspeln, ausdrücken und mit Skyr und Knoblauch verrühren. Getrennt einpacken.']);
R('honigsenflachs','Honig-Senf-Lachs mit grünen Bohnen','#EFB51E','fisch', K(180,11,{lachs:150,honigsenf:20}), K(200,20,{drillinge:200,bohnengruen:130,oel:4},'zweimal schütteln'), {limette:20},
 ['Lachs trocken tupfen und mit Honig-Senf bestreichen.','Drillinge halbieren, 10 Minuten vorgaren, dann die Bohnen dazugeben.','Mit Zitrone beträufeln. Lachsboxen zuerst essen.']);
R('burgerbowl','Burger-Bowl mit Pommes','#D7263D','rind klassiker', K(190,13,{rinderhack:160,zwiebel:40},'einmal wenden'), K(200,18,{pommes:180},'zweimal schütteln'), {gurke:60,tomaten:80,reibekaese:20,bbq:25},
 ['Hack salzen, pfeffern und zu flachen kleinen Patties formen.','Käse in den letzten 2 Minuten auf die Patties legen.','Gurke und Tomaten schneiden und kalt dazu packen.']);
R('tacobowl','Taco-Bowl mit Mais und Bohnen','#F26A1B','rind mexiko', K(190,14,{rinderhack:150,tacogewuerz:8,zwiebel:40},'zweimal umrühren'), K(200,12,{paprika:150,mais:70,bohnen:80,oel:3},'einmal schütteln'), {expressreis:100,skyr:40},
 ['Hack mit Taco-Gewürz und Zwiebeln in Korb 1 verteilen, eine Einlage hilft.','Paprika würfeln, Bohnen und Mais abspülen und gut abtropfen lassen.','Mit Reis schichten, Skyr als Klecks obendrauf.']);
R('knusperhuhn','Cornflakes-Chicken mit Wedges','#FFC43D','gefluegel klassiker', K(195,15,{haehnchen:180,eier:20,paniermehl:25,oel:3},'einmal wenden'), K(200,20,{kartoffeln:270,paprikapulver:2,oel:5},'zweimal schütteln'), {gurke:100,skyr:40},
 ['Hähnchen in Streifen schneiden, durch Ei ziehen und in zerdrückten Cornflakes wenden.','Kartoffeln in Spalten schneiden, mit Paprikapulver und Öl mischen.','Beim Aufwärmen 4 Minuten in den Airfryer, dann ist es wieder knusprig.']);
R('puteajvar','Ajvar-Pute mit Ofengemüse','#C9341D','gefluegel lowcal schnell', K(190,14,{pute:190,ajvar:40},'einmal wenden'), K(190,14,{zucchini:150,paprika:120,zwiebel:40,oel:5},'einmal schütteln'), {expressreis:110},
 ['Pute würfeln und mit Ajvar marinieren.','Gemüse in 2 cm große Stücke schneiden, salzen und ölen.','Mit dem warmen Reis in Boxen verteilen.']);
R('fetagemuese','Feta-Tomaten mit Gnocchi','#E63B2E','veggie italien schnell', K(200,14,{gnocchi:180,oel:5},'zweimal schütteln'), K(190,14,{feta:80,tomaten:200,italkraeuter:1,oel:3}), {spinat:40},
 ['Gnocchi roh mit Öl mischen, sie werden außen knusprig.','Feta im Ganzen auf die Tomaten setzen, Kräuter darüber.','Tomaten und Feta zu einer Soße zerdrücken, Gnocchi und Spinat unterheben.']);
R('crispytofu','Knuspertofu mit Edamame','#5BAA3C','veggie asia vegan', K(200,16,{tofu:200,oel:5},'zweimal schütteln'), K(180,12,{brokkoli:150,edamame:80},'einmal schütteln'), {expressreis:110,teriyaki:25},
 ['Tofu gut ausdrücken, würfeln und mit Öl und Salz mischen.','Brokkoli und Edamame gefroren in Korb 2 geben.','Tofu erst nach dem Garen in Teriyaki schwenken, sonst wird er weich.']);
R('kabeljau','Kabeljau mit Zitronenkartoffeln','#1FA6A0','fisch lowcal', K(180,13,{kabeljau:200,oel:3,limette:20}), K(200,20,{drillinge:250,oel:4},'zweimal schütteln'), {spinat:50,skyr:50},
 ['Kabeljau auftauen, trocken tupfen, mit Zitrone und Salz würzen.','Drillinge halbieren, ölen und salzen.','Skyr mit Kräutern verrühren und auf dem Spinat anrichten.']);
R('steakspargel','Minutensteak mit Kürbisspalten','#A8322D','rind schnell', K(200,7,{steak:180,oel:3},'einmal wenden'), K(200,18,{kuerbis:220,rosenkohl:120,oel:5},'einmal schütteln'), {ajvar:30},
 ['Kürbis mit Schale in Spalten schneiden, Rosenkohl halbieren.','Steaks trocken tupfen, ölen und erst nach dem Garen salzen.','Ajvar als Dip dazu.']);
R('currychicken','Curry-Hähnchen mit Blumenkohl','#F0A202','gefluegel indien lowcal', K(190,15,{haehnchen:180,curry:4,skyr:40},'einmal wenden'), K(195,16,{blumenkohl:250,curry:2,oel:5},'zweimal schütteln'), {expressreis:110},
 ['Hähnchen würfeln und in Skyr und Curry marinieren.','Blumenkohl in kleine Röschen teilen, mit Curry und Öl mischen.','Mit Reis in Boxen verteilen.']);
R('tandoori','Tandoori-Spieße mit Naan','#D9481C','gefluegel indien', K(195,15,{schenkel:180,skyr:40,currypaste:12},'einmal wenden'), K(190,13,{paprika:130,zwiebel:60,oel:4},'einmal schütteln'), {naan:80,gurke:80},
 ['Fleisch mit Skyr und Currypaste mischen, möglichst 30 Minuten ziehen lassen.','Paprika und Zwiebeln grob würfeln.','Naan die letzten 2 Minuten in Korb 2 aufbacken.']);
R('garnelenknoblauch','Knoblauch-Garnelen mit Gnocchi','#F25F5C','fisch italien schnell', K(200,8,{garnelen:180,oel:5,italkraeuter:1},'einmal schütteln'), K(200,14,{gnocchi:180,tomaten:120,oel:3},'zweimal schütteln'), {spinat:40,limette:15},
 ['Garnelen auftauen, trocken tupfen und mit Öl, Knoblauch und Kräutern mischen.','Gnocchi roh in Korb 2, Tomaten nach 6 Minuten dazu.','Alles mit Spinat und Zitrone vermengen. Innerhalb von 2 Tagen essen.']);
R('falafelbowl','Falafel-Bowl mit Halloumi','#8DB600','veggie orient', K(190,12,{falafel:130},'einmal schütteln'), K(200,10,{halloumi:70,zucchini:150,oel:2},'einmal wenden'), {tomaten:80,gurke:80,skyr:60,expresslinsen:80},
 ['Falafel in Korb 1 verteilen.','Halloumi und Zucchini in Scheiben schneiden.','Linsen, Tomaten und Gurke kalt dazu, Skyr mit Zitrone als Soße.']);
R('fleischbaellchen','Putenbällchen mit Tomatensoße','#C8102E','gefluegel italien', K(190,13,{putenhack:180,eier:15,italkraeuter:1},'einmal schütteln'), K(190,15,{zucchini:180,aubergine:120,oel:5},'einmal schütteln'), {passata:120,expressreis:90,reibekaese:15},
 ['Putenhack mit Ei, Kräutern und Salz mischen und zu Bällchen formen.','Zucchini und Aubergine würfeln.','Passata in der Mikrowelle erwärmen und über Bällchen und Reis geben.']);
R('lachsteriyaki','Teriyaki-Lachs mit Spargel','#FF7F50','fisch asia schnell', K(180,10,{lachs:150,teriyaki:20}), K(190,10,{spargel:200,edamame:60,oel:3},'einmal schütteln'), {expressreis:125},
 ['Lachs mit Teriyaki bestreichen.','Spargel in Stücke schneiden. Außerhalb der Saison gehen grüne Bohnen.','Mit Reis anrichten und zuerst aufessen.']);
R('chiliboat','Süßkartoffel mit Chili-Hack','#B7410E','rind mexiko', K(190,14,{rinderhack:140,bohnen:80,tacogewuerz:7},'zweimal umrühren'), K(200,22,{suesskartoffel:280,oel:3},'einmal wenden'), {passata:60,skyr:50,reibekaese:15},
 ['Süßkartoffeln längs halbieren und einschneiden.','Hack mit Bohnen und Gewürz garen, danach Passata unterrühren.','Hack in die Süßkartoffeln füllen, Skyr dazu.']);
R('schweinefilet','Schweinefilet mit Rosenkohl','#8F5D3B','schwein klassiker', K(190,16,{schwein:180,honigsenf:15},'einmal wenden'), K(200,18,{rosenkohl:180,drillinge:180,oel:6},'zweimal schütteln'), {},
 ['Filet in 3 cm dicke Medaillons schneiden und mit Honig-Senf einreiben.','Rosenkohl und Drillinge halbieren, ölen und salzen.','Fleisch 5 Minuten ruhen lassen, dann aufteilen.']);
R('bbqchicken','BBQ-Chicken mit Maissalat','#7A1F12','gefluegel usa', K(195,16,{schenkel:190,bbq:35},'einmal wenden'), K(200,20,{kartoffeln:240,oel:5},'zweimal schütteln'), {mais:80,tomaten:80,zwiebel:20},
 ['Fleisch mit BBQ-Soße mischen.','Kartoffeln würfeln, salzen und ölen.','Mais, Tomaten und Zwiebel mit Zitrone zu einem kalten Salat mischen.']);
R('eierbox','Frühstücksbox mit Ei und Kartoffeln','#FFB627','veggie fruehstueck', K(160,12,{eier:165}), K(200,18,{kartoffeln:200,paprika:100,oel:5},'zweimal schütteln'), {huettenkaese:80,tomaten:80},
 ['Eier mit Schale in den Korb legen, danach kalt abschrecken.','Kartoffeln und Paprika klein würfeln.','Eier halbieren und mit Hüttenkäse und Tomaten einpacken.']);
R('halloumipfanne','Halloumi mit Süßkartoffel','#E08E1B','veggie griechisch', K(200,9,{halloumi:100},'einmal wenden'), K(200,18,{suesskartoffel:200,paprika:120,oel:4},'zweimal schütteln'), {skyr:80,spinat:40},
 ['Halloumi in dicke Scheiben schneiden, Öl ist nicht nötig.','Süßkartoffel und Paprika würfeln.','Mit Spinat und Kräuterskyr einpacken.']);
R('tortelloni','Knusper-Tortelloni mit Hähnchen','#D8A31A','gefluegel italien schnell', K(190,14,{haehnchen:140,italkraeuter:1,oel:3},'einmal wenden'), K(190,10,{tortelloni:150,oel:4},'zweimal schütteln'), {tomaten:100,spinat:40,pesto:15},
 ['Hähnchen in kleine Würfel schneiden und würzen.','Tortelloni 1 Minute in heißes Wasser legen, abtropfen, ölen, dann in Korb 2.','Mit Pesto, Tomaten und Spinat mischen.']);
R('raeuchertofu','Räuchertofu-Linsen-Box','#6B8E23','veggie vegan lowcal', K(195,12,{raeuchertofu:130,oel:2},'einmal schütteln'), K(195,16,{karotten:150,kuerbis:120,oel:4},'zweimal schütteln'), {expresslinsen:120,spinat:40},
 ['Räuchertofu würfeln.','Karotten und Kürbis in Stifte schneiden.','Linsen kalt oder warm dazu, mit Zitrone und Senf abschmecken.']);
R('erdnusshuhn','Erdnuss-Hähnchen mit Karotten','#C68642','gefluegel asia', K(190,15,{haehnchen:180,currypaste:8},'einmal wenden'), K(190,16,{karotten:130,brokkoli:130,oel:3},'zweimal schütteln'), {expressreis:100,erdnuss:18,limette:15},
 ['Hähnchen mit Currypaste marinieren.','Karotten in dünne Stifte schneiden, Brokkoli gefroren dazu.','Erdnussmus mit heißem Wasser und Limette glatt rühren und darüber geben.']);
R('seelachskruste','Seelachs mit Knusperkruste','#2A9DB0','fisch klassiker lowcal', K(195,14,{seelachs:200,paniermehl:20,eier:15,oel:4}), K(200,20,{kartoffeln:250,oel:4},'zweimal schütteln'), {gurke:120,skyr:60},
 ['Seelachs auftauen, trocken tupfen, durch Ei ziehen und in Cornflakes wenden.','Kartoffeln in Spalten schneiden.','Gurke mit Skyr und Dill zu einem Salat mischen.']);
R('mozzahuhn','Caprese-Hähnchen','#D62839','gefluegel italien lowcal', K(185,17,{haehnchen:190,mozzarella:50,pesto:10}), K(190,14,{zucchini:180,tomaten:120,oel:4},'einmal schütteln'), {expressreis:90},
 ['Hähnchenbrust einschneiden, mit Pesto und Mozzarella füllen.','Zucchini in Scheiben, Tomaten ganz lassen.','Mit Reis in Boxen verteilen.']);
R('wrapbox','Chicken-Wraps zum Mitnehmen','#E9724C','gefluegel mexiko', K(195,14,{haehnchen:160,tacogewuerz:5,oel:3},'einmal wenden'), K(195,12,{paprika:120,zwiebel:50,champignons:80,oel:3},'einmal schütteln'), {wraps:62,skyr:40,reibekaese:15},
 ['Hähnchen in dünne Streifen schneiden und würzen.','Gemüse in Streifen schneiden.','Wraps erst am Essenstag füllen, sonst weichen sie durch.']);
R('pilzpfanne','Rinderstreifen mit Champignons','#5C4033','rind lowcal schnell', K(200,8,{steak:170,oel:3},'einmal schütteln'), K(195,13,{champignons:200,zwiebel:50,bohnengruen:120,oel:4},'zweimal schütteln'), {expressreis:100,skyr:30},
 ['Steaks in Streifen schneiden.','Champignons halbieren, Bohnen gefroren dazugeben.','Skyr mit Senf verrühren und nach dem Garen unterheben.']);
R('kichererbsen','Kichererbsen-Blumenkohl mit Feta','#D99E2B','veggie orient', K(200,15,{kichererbsen:140,paprikapulver:2,oel:4},'zweimal schütteln'), K(195,16,{blumenkohl:250,curry:2,oel:3},'zweimal schütteln'), {feta:60,spinat:40,skyr:50},
 ['Kichererbsen gut trocknen, dann werden sie knusprig.','Blumenkohl in Röschen teilen und würzen.','Mit Feta, Spinat und Zitronenskyr einpacken.']);
R('puteerdaepfel','Kräuter-Pute mit Drillingen','#4C9F70','gefluegel klassiker lowcal', K(190,14,{pute:200,italkraeuter:2,oel:4},'einmal wenden'), K(200,20,{drillinge:230,karotten:100,oel:4},'zweimal schütteln'), {huettenkaese:70},
 ['Pute in Stücke schneiden und mit Kräutern und Öl mischen.','Drillinge halbieren, Karotten in Stücke schneiden.','Hüttenkäse mit Schnittlauch getrennt einpacken.']);
R('pizzatoasties','Pizza-Toasties mit Hähnchen','#E84A27','gefluegel italien fruehstueck schnell', K(190,12,{haehnchen:120,italkraeuter:1,oel:2},'einmal wenden'), K(180,7,{toasties:67,mozzarella:40,tomaten:60}), {passata:40,spinat:50},
 ['Hähnchen fein würfeln und würzen.','Toasties halbieren, mit Passata bestreichen und mit Mozzarella und Tomaten belegen.','Hähnchen darauf verteilen, Spinat als Salat dazu.']);
R('sesamgarnelen','Garnelen-Curry-Bowl','#FF6F3C','fisch asia lowcal schnell', K(200,8,{garnelen:190,currypaste:10,oel:2},'einmal schütteln'), K(190,12,{paprika:120,bohnengruen:120,oel:3},'einmal schütteln'), {expressreis:125,limette:15},
 ['Garnelen auftauen und mit Currypaste mischen.','Paprika in Streifen, Bohnen gefroren dazu.','Mit Reis und Limette anrichten. Innerhalb von 2 Tagen essen.']);
R('loadedfries','Loaded Fries mit Putenhack','#F9A620','gefluegel usa', K(190,13,{putenhack:170,zwiebel:40,paprikapulver:3},'zweimal umrühren'), K(200,18,{pommes:180},'zweimal schütteln'), {reibekaese:20,tomaten:70,skyr:50},
 ['Putenhack mit Zwiebel und Paprikapulver krümelig garen.','Pommes gefroren in Korb 2.','Hack, Käse und Tomaten über die Pommes geben, Skyr als Soße.']);
R('griechauflauf','Zucchini-Feta-Röllchen mit Hack','#3E8E7E','rind griechisch lowcal', K(190,13,{rinderhack:140,gyros:4},'zweimal umrühren'), K(195,14,{zucchini:200,paprika:100,feta:50,oel:2}), {expresslinsen:90,skyr:50},
 ['Hack mit Gyros-Gewürz krümelig garen.','Zucchini längs in dünne Streifen schneiden, mit Feta aufrollen, Paprika daneben.','Mit Linsen und Skyr einpacken.']);

const REIHEN = [
  ['Schnell fertig', r => r.tags.includes('schnell')],
  ['Fernweh Asien', r => /asia|indien/.test(r.tags)],
  ['Unter 500 kcal', r => naehrwert(r).kcal < 500],
  ['Italien und Griechenland', r => /italien|griechisch/.test(r.tags)],
  ['Fisch', r => r.tags.includes('fisch')],
  ['Burger, Tacos, Loaded Fries', r => /usa|mexiko/.test(r.tags) || r.id === 'burgerbowl'],
  ['Ohne Fleisch', r => r.tags.includes('veggie')],
  ['Klassiker', r => r.tags.includes('klassiker')]
];
function zutatenVon(r) {
  const alle = {};
  [r.k1.i, r.k2.i, r.dazu].forEach(o => Object.entries(o).forEach(([k, g]) => { alle[k] = (alle[k] || 0) + g; }));
  return alle;
}
function naehrwert(r) {
  const s = { kcal: 0, p: 0, c: 0, f: 0 };
  Object.entries(zutatenVon(r)).forEach(([k, g]) => { const z = ZUTATEN[k]; ['kcal', 'p', 'c', 'f'].forEach(n => { s[n] += z[n] * g / 100; }); });
  Object.keys(s).forEach(k => { s[k] = Math.round(s[k]); });
  return s;
}
