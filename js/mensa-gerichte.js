/* Typische Gerichte und Beilagen der Saarbrücker Mensen.
   Das Studierendenwerk veröffentlicht keine Kalorien, alle Werte sind Schätzungen pro Mensa-Portion. */
/* Name | kcal | P | KH | F | 1 = Beilagen gehören extra dazu, 0 = komplettes Gericht */
const MENSA_GERICHTE = `
Seelachsfilet paniert|360|27|25|16|1
Seelachsfilet im Tempurateig|390|24|31|19|1
Seelachsfilet natur mit Kräutersoße|250|32|6|10|1
Seelachsfilet mit Asia-Gemüsesoße|270|32|14|9|1
Fischfilet im Backteig|390|22|32|20|1
Rotbarschfilet natur|220|34|1|9|1
Pangasiusfilet auf Karotten-Ingwer-Gemüse|250|28|12|10|1
Lachsfilet mit Dill-Sahnesoße|420|32|6|30|1
Hähnchenschnitzel Wiener Art|400|34|25|18|1
Hähnchenbrustfilet natur|230|42|1|6|1
Hähnchenbrustfilet mit Paprikarahmsoße|330|40|9|14|1
Hähnchenbrustfilet überbacken mit Tomate-Mozzarella|370|46|7|17|1
Hähnchenbrustfilet in Backteig, süß-sauer|430|30|42|15|1
Hähnchengeschnetzeltes mit Champignons|320|36|9|15|1
Hähnchen Cordon bleu|450|33|26|23|1
Hähnchenkeule gebacken|410|35|3|28|1
Hähnchennuggets im Tempurateig|390|24|27|20|1
Crispy Chicken Bratling|380|21|29|19|1
Vegane Fingers Chicken Style|330|18|28|16|1
Chickenburger|560|30|55|24|0
Hähnchengyros mit Knoblauchsoße|400|37|9|24|1
Hühnercurry scharf|360|34|13|18|1
Putengeschnetzeltes in Rahmsoße|330|36|9|16|1
Putengeschnetzeltes Teriyaki|310|36|22|7|1
Putenschnitzel paniert|390|34|24|17|1
Putensteak mit Senfsoße|290|40|6|11|1
Putengulasch ungarisch|300|37|11|11|1
Reispfanne mit Putenstreifen|580|36|75|14|0
Pfannengyros vom Schwein|450|34|8|31|1
Schweineschnitzel paniert|430|34|24|22|1
Schnitzel mit Jägersoße|500|36|31|25|1
Schweinebraten mit Soße|380|36|7|22|1
Schweinegulasch Gärtnerin Art|350|35|12|17|1
Schwenkbraten|400|37|2|27|1
Schaschlik vom Schwein|360|31|13|20|1
Fleischkäse gebacken|420|18|3|37|1
Lyonerpfanne mit Bratkartoffeln|680|22|48|44|0
Currywurst|420|16|16|32|1
Bratwurst|380|17|3|33|1
Vegane Bratwurst|280|18|9|19|1
Wurstsalat mit Pommes|800|24|56|52|0
Rindergulasch ungarisch|350|36|12|17|1
Rindergeschnetzeltes mit Gemüse|320|34|11|15|1
Frikadelle mit Rahmsoße|430|25|16|29|1
Rindfleischfrikadelle mit Pfefferrahmsoße|440|28|15|29|1
Köttbullar mit Rahmsoße|430|21|18|30|1
Gemüse-Köttbullar mit Champignonrahmsoße|350|13|26|21|1
Cevapcici mit Tzatziki|450|27|7|35|1
Bifteki mit Knoblauchsoße|460|27|8|35|1
Lammhüfte in Tomaten-Curry-Soße|390|35|9|23|1
Chili con carne|460|32|42|16|0
Chili sin carne|390|19|55|8|0
Chili-Cheese-Fries mit Rinderhack|850|32|75|46|0
Spaghetti Bolognese|680|33|88|20|0
Penne mit Soja- oder Grünkernbolognese|590|23|96|11|0
Pasta Carbonara (Schinken-Sahne)|790|28|88|35|0
Pasta mit Tomatensoße|560|18|98|9|0
Penne all’arrabbiata|570|18|98|11|0
Pasta mit Pesto|730|21|90|31|0
Pasta mit Gemüse und Käse|640|22|92|18|0
Pasta mit Spinat-Erdnusssoße|690|24|91|24|0
Tomatenmakkaroni mit Käse|650|23|95|18|0
Mac and Cheese|780|30|88|33|0
Lasagne|660|33|58|32|0
Gemüselasagne|560|21|60|25|0
Tortellini mit Soße|650|22|85|23|0
Ravioli mit Gemüsefüllung|560|18|82|17|0
Gnocchi mit Tomatensoße und Käse|610|18|102|13|0
Käsespätzle mit Zwiebeln|820|33|88|36|0
Spätzle-Gemüsepfanne|600|20|85|19|0
Schupfnudeln mit Gemüse|560|13|90|15|0
Maultaschen mit Gemüse|580|24|68|22|0
Fleischkäsenudeln|780|25|82|38|0
Nudelgratin mit Seelachs und Spinat|660|36|72|24|0
Bami Goreng mit Nudeln|600|20|88|18|0
Gebratene Nudeln mit Gemüse|570|16|88|16|0
Gebratener Reis|580|14|92|16|0
Sesamnudeln mit Gemüse|620|20|90|20|0
Vietnamesische Nudel-Bowl mit Tofu|540|22|75|16|0
Gemüse-Paella|480|11|82|11|0
Portugiesische Reispfanne|520|12|88|12|0
Risotto mit Pilzen|560|15|80|19|0
Thai-Gemüsecurry|290|7|22|19|1
Red Curry mit Gemüse|300|7|23|20|1
Kichererbsencurry|340|13|40|14|1
Linsencurry indisch|340|17|44|10|1
Süßkartoffelcurry|320|7|44|13|1
Paprikaragout vegetarisch|180|5|20|8|1
Zucchini-Paprika-Ragout|170|5|18|8|1
Kürbis- oder Quinoa-Bowl|480|15|62|18|0
Gemüse-Bowl mit Couscous|480|15|70|14|0
Bowl mit Bulgur und Tofu|540|23|62|21|0
Falafel gebacken|360|13|38|17|1
Gemüseschnitzel|320|9|36|15|1
Gemüsefrikadelle oder Bratling|300|11|30|15|1
Blumenkohl-Käse-Medaillon|330|13|28|18|1
Brokkoli-Nussecke|340|11|31|19|1
Kartoffeltaschen mit Käse-Kräuterfüllung|390|10|46|18|1
Rösti Spinat-Karotte|330|7|38|16|1
Gebackener Camembert|430|21|24|28|1
Fetakäse paniert|410|22|22|26|1
Frühlingsrolle vegetarisch süß-sauer|330|7|49|11|1
Tofu gebacken|260|20|9|16|1
Ofenkartoffeln mariniert|380|8|62|11|0
Kartoffelgratin mit Gemüse|480|16|52|23|0
Kartoffelauflauf mit Blumenkohl und Brokkoli|470|18|48|23|0
Kartoffeln in Currycreme mit Brokkoli|420|11|55|17|0
Kartoffel-Gemüsepfanne|420|10|58|16|0
Kartoffelgulasch|380|10|58|11|0
Erbsensuppe mit Würstchen|480|26|45|21|0
Linseneintopf|400|21|58|8|0
Bohneneintopf|350|16|48|9|0
Kartoffelsuppe|320|8|43|12|0
Tomatensuppe|180|4|20|9|0
Gulaschsuppe|310|20|25|14|0
Kartoffelsalat mit Bratwurst|680|21|42|47|0
Kartoffelsalat mit veganer Bratwurst|570|21|50|31|0
Flammkuchen Elsässer Art|750|25|80|36|0
Flammkuchen vegetarisch|680|21|82|29|0
Pizza Salami|850|35|95|36|0
Pizza vegetarisch|760|31|96|28|0
Lahmacun|540|24|74|16|0
Burrito|590|21|82|19|0
Milchreis mit Zimt und Zucker|560|16|95|13|0
Germknödel mit Vanillesoße|640|17|110|15|0
Waffel mit Kirschen und Sahne|580|8|76|27|0
Crêpes mit Zimt und Zucker|430|11|62|15|0
Spargel mit Hollandaise und Kartoffeln|530|11|43|34|0
Wiener Würstchen|270|13|1|24|1
Eiersalat mit Pommes|760|20|58|49|0
Salatteller groß|180|7|12|11|0
Seelachsfilet im Backteig|390|24|31|19|1
Kabeljaufilet paniert|370|27|26|17|1
Schlemmerfilet Bordelaise|340|26|14|20|1
Heringsfilet Hausfrauen Art|390|18|11|30|1
Fischburger|520|23|54|23|0
Fish and Chips|820|31|80|42|0
Butter Chicken indisch|430|34|12|27|1
Hühnerfrikassee|330|34|11|16|1
Chickentaler mit Teriyaki|400|23|38|17|1
Pulled Turkey|280|36|11|10|1
Hähnchenschwenker|280|37|3|13|1
Kebab-Teller Hähnchen|430|36|10|27|1
Putenstreifen in Kokossoße|340|35|10|18|1
Putenbraten mit Soße|280|38|6|11|1
Schweinegeschnetzeltes in Rahmsoße|360|35|9|20|1
Schweinefiletpfanne mit Champignon-Rahmsoße|360|36|9|20|1
Schweinefilet im Baconmantel mit Käse|480|42|8|31|1
Schweinerückensteak überbacken|400|42|7|22|1
Schweinerückensteak natur|270|40|1|12|1
Rindswurst|370|18|3|32|1
Merguez|400|20|3|34|1
Käsewurst|400|17|3|35|1
Lyoner gebraten mit Ketchup|420|17|9|35|1
Kohlroulade mit Soße|340|21|17|21|1
Hackbraten mit Rahmsoße|430|27|14|30|1
Hackbällchen in Soße (Wikingertopf)|430|25|17|29|1
Hacksteak mit Hirtenkäse|470|31|10|34|1
Asia-Hackfleischtopf vom Rind|400|28|18|24|1
Rinderbäckchen|420|42|10|23|1
Lammcurry|400|33|12|25|1
Chop Suey|310|32|16|13|1
Cheeseburger|600|32|46|32|0
Wrap mit Geflügel|560|32|58|22|0
Pommes Loaded mit Rinderhack|830|32|72|46|0
Nasi Goreng|630|30|82|20|0
Moussaka|520|28|28|33|0
Gefüllte Paprika|390|22|28|21|1
Gefüllte Zucchini oder Aubergine|280|13|22|15|1
Eier in Senfsoße|350|19|14|24|1
Rahmspinat mit Rührei|360|22|10|26|1
Reibekuchen mit Apfelmus|560|9|76|24|0
Dibbelabbes mit Apfelmus|580|17|68|26|0
Semmelknödel mit Pilzrahmsoße|540|17|72|20|0
Ratatouillegemüse|150|4|16|8|1
Buntes Gemüse|130|5|14|6|1
Gemüse in Erdnusssoße|320|11|20|22|1
Gemüse a la Creme|220|6|17|14|1
Gemüse in Teriyakisoße|200|6|30|6|1
Gemüsebolognese|240|11|25|10|1
Linsenbolognese|290|16|38|8|1
Pilzragout oder Pilzpfanne|190|7|12|12|1
Paprikagulasch|190|6|24|7|1
Gemüsereis|430|10|80|8|0
Ebly- oder Cous-Cous-Gemüsepfanne|460|14|76|11|0
Gemüse-Bohnen-Chili|330|16|46|8|0
Sojageschnetzeltes in Soße|300|24|18|14|1
Soja-Gyros|330|28|17|17|1
Mozzarella paniert|400|20|25|24|1
`.trim().split('\n').map(z => { const a = z.split('|'); return { id: 'm:' + a[0], name: a[0], kcal: +a[1], p: +a[2], c: +a[3], f: +a[4], extra: a[5] === '1' }; });

const MENSA_BEILAGEN = `
Kartoffeln|150|4|31|1|salzkartoffel,petersilienkartoffel,butterkartoffel,butter-kartoffel,kartoffeln
Kartoffelpüree|190|4|28|6|püree,stampf
Bratkartoffeln|280|5|36|12|bratkartoffel
Pommes|430|6|54|20|pommes,fritten,fries,wedges
Kartoffelsalat|250|4|32|11|kartoffelsalat
Rösti|290|4|33|15|rösti
Reis|260|5|56|1|reis,risoni
Nudeln|300|10|60|2|nudel,pasta,penne,spaghetti,fusilli,rigatoni
Spätzle|330|13|58|5|spätzle
Couscous oder Ebly|250|8|50|2|cous,ebly,bulgur,quinoa
Gemüse|70|3|9|2|gemüse,karotten,bohnen,brokkoli,broccoli,erbsen,ratatouille,lauch
Blattsalat|20|1|2|0|blattsalat,vitaminsalat
Rohkost- oder Krautsalat|80|1|9|4|krautsalat,rohkost,karottensalat,gurkensalat,bohnensalat,tomatensalat
Dressing|80|1|4|7|dressing
Soße extra|90|1|6|7|soße,sauce
Dip|100|1|4|9|dip,remoulade,mayonnaise
Brötchen|150|5|30|1|brötchen,baguette
Dessert|160|4|24|5|dessert,pudding,quark,joghurt,mousse,creme,panna
Obst|60|0|14|0|obst
`.trim().split('\n').map(z => { const a = z.split('|'); return { name: a[0], kcal: +a[1], p: +a[2], c: +a[3], f: +a[4], worte: a[5].split(',') }; });
