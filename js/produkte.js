/* Zutaten, Eigenmarken je Markt und Lebensmittel-Grundstock.
   Nährwerte: typische Werte pro 100 g. Sobald ein Artikel gescannt wird, zählt das echte Etikett. */
const MAERKTE = {
  rewe:  { name: 'Rewe',  farbe: '#FF6B5E' },
  edeka: { name: 'Edeka', farbe: '#FFD23F' },
  netto: { name: 'Netto', farbe: '#FFB01F' },
  aldi:  { name: 'Aldi', farbe: '#6FB7FF' },
  lidl:  { name: 'Lidl',  farbe: '#8FA8FF' }
};
const MARKEN = {
  gefluegel: { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Gut Ponholz','BioBio'], aldi:['Meine Metzgerei','GUT bio'], lidl:['Metzgerfrisch','Lidl Bio'] },
  fleisch:   { rewe:['Wilhelm Brandenburg','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Gut Ponholz','BioBio'], aldi:['Meine Metzgerei','GUT bio'], lidl:['Metzgerfrisch','Lidl Bio'] },
  fisch:     { rewe:['REWE Beste Wahl','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['Almare','GUT bio'], lidl:['Ocean Sea','Lidl Bio'] },
  milch:     { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Gutes Land','BioBio'], aldi:['Milsani','GUT bio'], lidl:['Milbona','Milbona Bio'] },
  griechisch:{ rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Gutes Land','BioBio'], aldi:['Lyttos','GUT bio'], lidl:['Eridanous','Milbona Bio'] },
  veggie:    { rewe:['REWE Bio + vegan','REWE Bio'], edeka:['EDEKA My Veggie','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['My Vay','GUT bio'], lidl:['Vemondo','Vemondo Bio'] },
  tk:        { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Beste Ernte','BioBio'], aldi:['All Seasons','GUT bio'], lidl:['Freshona','Lidl Bio'] },
  frisch:    { rewe:['','REWE Bio'], edeka:['','EDEKA Bio'], netto:['','BioBio'], aldi:['','GUT bio'], lidl:['','Lidl Bio'] },
  reis:      { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['Bon-Ri','GUT bio'], lidl:['Golden Sun','Lidl Bio'] },
  pasta:     { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Mondo Italiano','BioBio'], aldi:['Cucina Nobile','GUT bio'], lidl:['Combino','Lidl Bio'] },
  vorrat:    { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['Aldi Eigenmarke','GUT bio'], lidl:['Freshona','Lidl Bio'] },
  wuerze:    { rewe:['ja!','REWE Bio'], edeka:['GUT&GÜNSTIG','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['Le Gusto','GUT bio'], lidl:['Kania','Kania Bio'] },
  asia:      { rewe:['REWE Beste Wahl','REWE Bio'], edeka:['EDEKA','EDEKA Bio'], netto:['Netto Eigenmarke','BioBio'], aldi:['Asia Green Garden','GUT bio'], lidl:['Vitasia','Lidl Bio'] }
};
const GAENGE = ['Obst & Gemüse', 'Fleisch & Fisch', 'Kühlregal', 'Tiefkühl', 'Vorrat', 'Gewürze & Soßen', 'Eigene Artikel'];

/* id: Name | Marke-Gruppe | Gang | Packung g | Packungstext | kcal | P | KH | F | Form im Poster | Farbe */
const ZUTATEN = Object.fromEntries(`
haehnchen|Hähnchenbrustfilet|gefluegel|1|400|400 g Packung|106|23.5|0|1.3|stueck|#E8A35C
schenkel|Hähnchen-Oberschenkel ohne Haut|gefluegel|1|500|500 g Packung|145|19|0|7.5|stueck|#C9783A
pute|Putenbrustfilet|gefluegel|1|400|400 g Packung|107|24|0|1|stueck|#EDB374
putenhack|Putenhackfleisch|gefluegel|1|400|400 g Packung|145|20|0|7|ball|#C98754
rinderhack|Rinderhackfleisch mager|fleisch|1|400|400 g Packung|175|20.5|0|10|ball|#8A4128
steak|Rinder-Minutensteaks|fleisch|1|300|300 g Packung|125|22|0|4|filet|#7E3B2A
schwein|Schweinefilet|fleisch|1|450|ca. 450 g|107|22|0|2|filet|#D29468
lachs|Lachsfilet|fisch|1|250|250 g Packung|205|20|0|13.5|filet|#FF8A66
seelachs|Seelachsfilet, tiefgekühlt|fisch|3|800|800 g Beutel|75|17|0|0.7|filet|#F1DFC0
kabeljau|Kabeljaufilet, tiefgekühlt|fisch|3|400|400 g Packung|78|17.7|0|0.7|filet|#F5E9D2
garnelen|Garnelen, tiefgekühlt, geschält|fisch|3|225|225 g Beutel|75|17|0|0.8|bogen|#FF9C7C
tofu|Tofu natur|veggie|2|400|400 g Packung|130|14|2|7.5|wuerfel|#F0D9A8
raeuchertofu|Räuchertofu|veggie|2|200|200 g Packung|165|17|2|10|wuerfel|#B9793F
falafel|Falafel, gekühlt|veggie|2|200|200 g Packung|240|8|24|11|ball|#A9702F
eier|Eier, Größe M|milch|2|600|10er-Pack|137|12|0.7|9.5|ei|#FFF3DA
skyr|Skyr natur|milch|2|500|500 g Becher|63|11|4|0.2|klecks|#FFFFFF
huettenkaese|Körniger Frischkäse leicht|milch|2|200|200 g Becher|66|12|3|0.8|klecks|#FFFDF2
feta|Hirtenkäse leicht|griechisch|2|200|200 g Packung|180|17|1|12|wuerfel|#FFFFFF
halloumi|Halloumi leicht|griechisch|2|225|225 g Packung|250|24|2|16|streifen|#F2C777
mozzarella|Mozzarella light|milch|2|125|125 g Beutel|165|19|1.5|9|scheibe|#FFF8E8
reibekaese|Reibekäse leicht|milch|2|200|200 g Beutel|290|30|1|18|krume|#FFC94A
kartoffeln|Kartoffeln festkochend|frisch|0|1500|1,5 kg Netz|74|2|15.6|0.1|wuerfel|#F2C24E
drillinge|Drillinge|frisch|0|750|750 g Schale|72|2|15|0.1|ball|#E3B04B
suesskartoffel|Süßkartoffeln|frisch|0|500|ca. 500 g|86|1.6|18|0.1|wuerfel|#F47B2A
paprika|Paprika-Mix|frisch|0|500|500 g, 3 Stück|28|1|4.7|0.3|streifen|#E8392F
zucchini|Zucchini|frisch|0|500|ca. 500 g|19|1.6|2.2|0.3|scheibe|#7DB84B
aubergine|Aubergine|frisch|0|300|1 Stück|24|1.2|3.5|0.2|scheibe|#6A3B73
champignons|Champignons|frisch|0|400|400 g Schale|22|2.7|1|0.3|scheibe|#CDB08F
karotten|Karotten|frisch|0|1000|1 kg Beutel|35|0.9|6.8|0.2|stift|#FF8A1F
blumenkohl|Blumenkohl|frisch|0|800|1 Kopf|25|2.2|2.6|0.3|roeschen|#F6EED6
rosenkohl|Rosenkohl|frisch|0|500|500 g Netz|40|4.4|4.2|0.4|ball|#86B94A
kuerbis|Hokkaido-Kürbis|frisch|0|1000|1 Stück|50|1.3|9.5|0.3|stift|#F28A1E
spargel|Grüner Spargel|frisch|0|400|400 g Bund|20|2.4|1.8|0.2|stift|#7FB548
zwiebel|Rote Zwiebeln|frisch|0|500|500 g Netz|36|1.2|7|0.1|ring|#A93B73
tomaten|Cherrytomaten|frisch|0|250|250 g Schale|20|0.9|3|0.2|ball|#EE3B2E
gurke|Salatgurke|frisch|0|400|1 Stück|14|0.7|2|0.1|scheibe|#9BD06B
spinat|Babyspinat|frisch|0|125|125 g Beutel|23|2.8|0.8|0.4|blatt|#4E9A3B
limette|Limette oder Zitrone|frisch|0|100|1 Stück|30|0.7|3|0.3|scheibe|#B8D93C
kichererbsen|Kichererbsen, Dose|vorrat|4|240|Dose, 240 g Abtropfgewicht|120|7|16|2|ball|#E0B25A
bohnen|Kidneybohnen, Dose|vorrat|4|250|Dose, 250 g Abtropfgewicht|105|8|14|0.6|ball|#8E2A2A
mais|Mais, Dose|vorrat|4|285|Dose, 285 g Abtropfgewicht|85|3|15|1.5|krume|#FFD13B
brokkoli|Brokkoli, tiefgekühlt|tk|3|1000|1 kg Beutel|33|3|2.5|0.4|roeschen|#4FA047
bohnengruen|Grüne Bohnen, tiefgekühlt|tk|3|1000|1 kg Beutel|32|2|4|0.2|stift|#5DA545
edamame|Edamame-Kerne, tiefgekühlt|tk|3|300|300 g Beutel|125|11|7|5.5|ball|#9CCB4F
pommes|Backofen-Pommes, tiefgekühlt|tk|3|750|750 g Beutel|140|2.3|22|4.2|stift|#F6C548
expressreis|Express-Basmatireis (Mikrowelle)|reis|4|250|250 g Beutel|150|3.2|31|1.6|krume|#FFFAEC
expresslinsen|Express-Linsen (Beutel)|vorrat|4|250|250 g Beutel|145|10|20|1.6|krume|#8B6B3E
gnocchi|Gnocchi, gekühlt|pasta|2|500|500 g Packung|160|4.2|33|0.7|ball|#F5DDA0
tortelloni|Tortelloni Ricotta-Spinat|pasta|2|400|400 g Packung|205|8.5|31|5|bogen|#F0D27E
wraps|Vollkorn-Wraps|vorrat|4|370|6 Stück, 370 g|290|9|46|6|scheibe|#DDB273
naan|Naan-Brot|vorrat|4|260|2 Stück, 260 g|275|8.5|47|5|scheibe|#EBCB91
toasties|Vollkorn-Toasties|vorrat|4|400|6 Stück, 400 g|225|9|41|2|scheibe|#CC9450
paniermehl|Cornflakes ungesüßt|vorrat|4|375|375 g Packung|375|8|83|0.9|krume|#E9A93A
passata|Passierte Tomaten|vorrat|4|500|500 g Packung|30|1.4|5|0.2|klecks|#D4321F
teriyaki|Teriyaki-Soße|asia|5|250|250 ml Flasche|150|3|33|0.2|klecks|#5B2A16
currypaste|Rote Currypaste|asia|5|200|200 g Glas|120|2.5|13|6|klecks|#C5341C
erdnuss|Erdnussmus|vorrat|4|250|250 g Glas|620|26|12|50|klecks|#C98A45
honigsenf|Honig-Senf-Soße|wuerze|5|250|250 ml Flasche|210|1.3|28|10|klecks|#E8A91C
bbq|BBQ-Soße, zuckerarm|wuerze|5|350|350 ml Flasche|70|1|13|0.3|klecks|#6E1F12
pesto|Pesto rosso|pasta|5|190|190 g Glas|330|4.5|8|31|klecks|#B8371B
ajvar|Ajvar mild|wuerze|5|350|350 g Glas|75|1.3|8|3.8|klecks|#D8471F
oel|Rapsöl oder Olivenöl|vorrat|5|500|500 ml Flasche|828|0|0|92|klecks|#E9C93B
gyros|Gyros-Gewürz|wuerze|5|50|Streuer|280|10|35|8|krume|#A9552B
paprikapulver|Paprikapulver, geräuchert|wuerze|5|50|Streuer|300|14|30|13|krume|#B23A1B
curry|Currypulver|wuerze|5|50|Streuer|320|13|35|14|krume|#DDA01F
tacogewuerz|Taco-Gewürz|wuerze|5|40|Tütchen|290|9|45|7|krume|#A44A22
italkraeuter|Italienische Kräuter|wuerze|5|20|Streuer|270|10|38|7|krume|#6C8F3A
`.trim().split('\n').map(z => {
  const [id, name, marke, gang, pack, packText, kcal, p, c, f, form, farbe] = z.split('|');
  return [id, { id, name, marke, gang: GAENGE[+gang], pack: +pack, packText, kcal: +kcal, p: +p, c: +c, f: +f, form, farbe }];
}));

/* Name | kcal | P | KH | F je 100 g | typische Portion in g | Portionstext */
const GRUNDSTOCK = `
Skyr natur|63|11|4|0.2|250|halber Becher
Magerquark|67|12|4|0.2|250|1 Becher
Protein-Pudding Schoko|76|10|6.5|1.5|200|1 Becher
Proteinjoghurt Frucht|65|9.5|6|0.3|200|1 Becher
Naturjoghurt 1,5 %|48|3.6|5|1.5|150|1 Schale
Griechischer Joghurt 10 %|133|5.8|3.8|10|150|1 Schale
Fruchtjoghurt|95|3.5|14|2.6|150|1 Becher
Körniger Frischkäse leicht|66|12|3|0.8|200|1 Becher
Körniger Frischkäse|98|12.5|2|4.4|200|1 Becher
Milch 1,5 %|47|3.4|4.9|1.5|200|1 Glas
Milch 3,5 %|65|3.4|4.8|3.6|200|1 Glas
Haferdrink|45|0.8|7|1.4|200|1 Glas
Gouda jung|356|24|0|29|25|1 Scheibe
Käse light in Scheiben|270|30|0|16.5|25|1 Scheibe
Mozzarella|250|18|1.5|19|62|halbe Kugel
Feta|275|16|1|23|50|1 Stück
Frischkäse natur|240|6|4|22|25|1 EL
Frischkäse leicht|115|9|5|6|25|1 EL
Butter|741|0.7|0.6|83|10|1 Portion
Ei Größe M|137|12|0.7|9.5|55|1 Stück
Whey-Protein, Pulver|390|78|7|5.5|30|1 Scoop
Proteinriegel|350|33|32|12|50|1 Riegel
Eiweißbrot|260|24|8|13|45|1 Scheibe
Vollkornbrot|215|7|39|1.6|50|1 Scheibe
Toast|265|8|48|3.7|25|1 Scheibe
Vollkorntoast|240|9.5|41|3.2|25|1 Scheibe
Brötchen|270|9|54|1.5|60|1 Stück
Laugenbrezel|290|9|56|3.5|85|1 Stück
Croissant|410|7.5|43|23|60|1 Stück
Bagel|270|10|51|2.5|85|1 Stück
Haferflocken|370|13.5|59|7|60|1 Portion
Müsli ungesüßt|365|11|58|7.5|60|1 Portion
Cornflakes|378|7|84|0.9|40|1 Portion
Reiswaffeln|385|8|81|3|8|1 Stück
Marmelade|250|0.3|61|0.1|20|1 EL
Honig|320|0.4|80|0|20|1 EL
Nuss-Nougat-Creme|540|6|57|31|20|1 EL
Erdnussmus|620|26|12|50|15|1 EL
Banane|90|1.1|20|0.2|120|1 Stück
Apfel|54|0.3|12|0.2|150|1 Stück
Birne|57|0.4|13|0.2|150|1 Stück
Orange|47|0.9|9|0.2|180|1 Stück
Mandarine|50|0.7|10|0.3|70|1 Stück
Weintrauben|70|0.7|16|0.3|150|1 Handvoll
Erdbeeren|32|0.7|5.5|0.4|150|1 Schale
Heidelbeeren|42|0.7|7.5|0.4|125|1 Schale
Himbeeren|38|1.3|5|0.4|125|1 Schale
Wassermelone|37|0.6|8|0.2|300|1 Stück
Ananas|55|0.5|12|0.2|150|1 Portion
Mango|62|0.6|13|0.3|150|1 Portion
Kiwi|58|1|11|0.6|75|1 Stück
Avocado|190|1.9|2|19|80|halbe Frucht
Tomate|20|0.9|3|0.2|100|1 Stück
Gurke|14|0.7|2|0.1|200|halbe Gurke
Paprika rot|37|1|6.4|0.5|150|1 Stück
Karotte|35|0.9|6.8|0.2|80|1 Stück
Eisbergsalat|14|1|2|0.2|100|1 Schale
Brokkoli gekocht|30|3|2.2|0.4|200|1 Portion
Kartoffeln gekocht|72|1.9|15|0.1|250|1 Portion
Süßkartoffel gegart|86|1.6|19|0.1|200|1 Portion
Kartoffelpüree|85|2|13|2.6|250|1 Portion
Pommes frites|290|3.8|37|14|150|1 Portion
Reis gekocht|128|2.7|28|0.3|200|1 Portion
Nudeln gekocht|150|5.3|30|0.9|250|1 Teller
Vollkornnudeln gekocht|140|6|26|1.1|250|1 Teller
Couscous gegart|125|4|25|0.4|200|1 Portion
Gnocchi|160|4.2|33|0.7|250|halbe Packung
Tortelloni Ricotta-Spinat|205|8.5|31|5|200|halbe Packung
Spätzle gekocht|165|6.5|29|2.4|250|1 Teller
Linsen gegart|116|9|16|0.5|200|1 Portion
Kichererbsen, Dose|120|7|16|2|120|halbe Dose
Kidneybohnen, Dose|105|8|14|0.6|125|halbe Dose
Mais, Dose|85|3|15|1.5|140|halbe Dose
Hähnchenbrust gebraten|150|30|0|3|150|1 Stück
Putenbrust gebraten|145|30|0|2|150|1 Stück
Hähnchenbrust-Aufschnitt|105|21|1.5|1.5|20|1 Scheibe
Putenbrust-Aufschnitt|105|22|1|1.2|20|1 Scheibe
Kochschinken|115|20|1|3.5|20|1 Scheibe
Salami|380|21|1|32|15|1 Scheibe
Lyoner|280|13|1|25|20|1 Scheibe
Leberwurst|325|14|2|29|25|1 Portion
Rindersteak gebraten|170|28|0|6|180|1 Stück
Rinderhack gebraten|230|26|0|14|150|1 Portion
Schweineschnitzel paniert|240|19|14|12|180|1 Stück
Bratwurst|290|14|1|26|120|1 Stück
Wiener Würstchen|270|13|1|24|50|1 Stück
Frikadelle|240|16|9|16|100|1 Stück
Chicken Nuggets|245|15|17|13|120|6 Stück
Lachs gegart|220|22|0|14.5|140|1 Filet
Räucherlachs|180|22|0.5|10|50|1 Portion
Thunfisch in eigenem Saft|110|25|0|1|150|1 Dose
Thunfisch in Öl|190|26|0|9.5|150|1 Dose
Fischstäbchen|205|13|18|9|150|5 Stück
Garnelen|85|19|0|1|125|1 Portion
Tofu natur|130|14|2|7.5|150|1 Portion
Vegane Schnitzel|210|15|17|9|90|1 Stück
Hummus|270|7.5|11|20|40|2 EL
Tzatziki|110|4|4.5|8.5|60|2 EL
Ketchup|105|1.3|24|0.1|20|1 EL
Ketchup zuckerarm|45|1.5|8|0.1|20|1 EL
Mayonnaise|700|1|2|77|15|1 EL
Salatmayo leicht|250|0.7|9|23|20|1 EL
Senf|90|6|5|5|10|1 TL
Olivenöl|828|0|0|92|10|1 EL
Tomatensoße|55|1.5|8|1.7|150|1 Portion
Pesto|430|5|7|42|40|2 EL
Pizza Margherita (TK)|235|10|29|8.5|340|1 Pizza
Pizza Salami (TK)|260|11|28|11.5|340|1 Pizza
Döner im Brot|215|12|20|9.5|380|1 Döner
Dürüm|220|12|21|10|400|1 Dürüm
Lahmacun|215|9.5|30|6|250|1 Stück
Cheeseburger|255|13|26|11|120|1 Burger
Hamburger|235|12|27|8.5|105|1 Burger
Currywurst mit Pommes|230|7|18|14|450|1 Portion
Sushi gemischt|150|5.5|27|2|250|1 Box
Falafel-Wrap|215|7|26|9|300|1 Wrap
Gemischter Salat mit Dressing|60|1.5|4|4|250|1 Schüssel
Mandeln|611|24|5.7|53|25|1 Handvoll
Walnüsse|690|16|6|65|25|1 Handvoll
Cashews|580|18|27|44|25|1 Handvoll
Erdnüsse geröstet|600|26|11|50|25|1 Handvoll
Studentenfutter|485|13|37|30|40|1 Handvoll
Vollmilchschokolade|535|7.5|56|31|20|1 Riegel
Zartbitterschokolade|520|7|45|33|20|1 Riegel
Gummibärchen|343|6.9|77|0.1|50|1 Handvoll
Chips|535|6|52|33|50|1 Schale
Salzstangen|385|11|74|4.5|40|1 Portion
Butterkeks|435|8|74|11|15|3 Stück
Eis Vanille|200|3.5|23|10.5|75|1 Kugel
Milchreis|115|3.3|18|3|200|1 Becher
Kuchen Rührteig|390|5.5|48|20|80|1 Stück
Cola|42|0|10.6|0|330|1 Dose
Cola zuckerfrei|0.3|0|0|0|330|1 Dose
Apfelschorle|26|0.1|6|0|330|1 Glas
Orangensaft|43|0.7|9|0.2|200|1 Glas
Eistee|30|0|7.3|0|330|1 Glas
Energydrink|46|0|11|0|250|1 Dose
Energydrink zuckerfrei|3|0|0.2|0|250|1 Dose
Bier|42|0.5|3.1|0|500|1 Flasche
Radler|38|0.3|6|0|500|1 Flasche
Wein trocken|75|0.1|1|0|200|1 Glas
Kaffee schwarz|2|0.2|0.3|0|200|1 Tasse
Cappuccino|35|2|3|1.8|200|1 Tasse
Latte macchiato|50|3|4.5|2.5|300|1 Glas
`.trim().split('\n').map(z => {
  const [name, kcal, p, c, f, g, text] = z.split('|');
  return { id: 'g:' + name, name, kcal: +kcal, p: +p, c: +c, f: +f, g: +g, portion: text };
});
