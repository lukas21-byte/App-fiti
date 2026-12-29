/* Wochenplan Fitklusiv Saarbrücken */
const WEEK_PLAN = [
  {
    idx:0, short:"Mo", label:"Plan A · Oberkörper + Cardio", shortTitle:"Oberkörper",
    type:"strength", duration:"65–75 Min", location:"Fitklusiv Saarbrücken",
    note:"Kraftteil ca. 45 Min., danach 30 Min. lockeres Fahrradergometer.",
    exercises:[
      { id:"brustpresse", name:"Brustpresse (Maschine)", alt:"Kurzhantel-Bankdrücken", area:"Brust", sets:3, reps:"8–12", repMin:8, repMax:12, restSec:90, defaultKg:45, tip:"Schulterblätter ans Polster drücken, kontrolliert absenken." },
      { id:"latzug_breit", name:"Latzug zur Brust", alt:"Klimmzug-Maschine", area:"Rücken", sets:3, reps:"8–12", repMin:8, repMax:12, restSec:90, defaultKg:45, tip:"Schultern bewusst tief halten und zur oberen Brust ziehen." },
      { id:"schulter_masch", name:"Schulterdrücken (Maschine)", alt:"KH-Schulterdrücken sitzend", area:"Schulter", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:25, tip:"Bauch fest anspannen, kein Hohlkreuz." },
      { id:"rudern_eng", name:"Rudern sitzend (eng)", alt:"Rudern (Maschine)", area:"Rücken", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:40, tip:"Schulterblätter hinten 1 Sek. zusammendrücken." },
      { id:"butterfly_rev", name:"Butterfly Reverse (Maschine)", alt:"Face Pulls (Kabelzug)", area:"Hintere Schulter", sets:3, reps:"12–15", repMin:12, repMax:15, restSec:60, defaultKg:25, tip:"Ruhig ohne Schwung für starke Haltung." },
      { id:"trizeps_seil", name:"Trizepsdrücken Kabelzug (Seil)", alt:"Trizepsdrücken Stange", area:"Trizeps", sets:2, reps:"12–15", repMin:12, repMax:15, restSec:60, defaultKg:20, tip:"Ellenbogen eng am Körper halten, unten Seil leicht öffnen." },
      { id:"bizeps_kh", name:"Bizeps-Curls (Kurzhantel)", alt:"Kabel-Curls", area:"Bizeps", sets:2, reps:"12–15", repMin:12, repMax:15, restSec:60, defaultKg:10, tip:"Kein Schwung aus dem Rücken, langsam ablassen." },
      { id:"cardio_mo", name:"Fahrradergometer", alt:"Crosstrainer", area:"Cardio", mode:"cardio", targetMin:30, tip:"Lockeres bis moderates Tempo (Gesprächs-Tempo, Zone 2)." }
    ]
  },
  {
    idx:1, short:"Di", label:"Plan B · Unterkörper & Core", shortTitle:"Unterkörper",
    type:"strength", duration:"45–50 Min", location:"Fitklusiv Saarbrücken",
    note:"Gelenkschonender Bein-Tag mit sauberem Fokus auf Beinpresse & Core.",
    exercises:[
      { id:"beinpresse", name:"Beinpresse", alt:"Goblet Squat (KH)", area:"Beine", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:120, defaultKg:90, tip:"Knie nicht komplett durchstrecken, über die Fersen drücken." },
      { id:"beinbeuger", name:"Beinbeuger sitzend", alt:"Beinbeuger liegend", area:"Beinrückseite", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:35, tip:"Kontrolliert beugen, langsam lösen." },
      { id:"beinstrecker", name:"Beinstrecker", alt:"Split Squat (leicht)", area:"Quadrizeps", sets:3, reps:"12–15", repMin:12, repMax:15, restSec:90, defaultKg:35, tip:"Oben kurz halten, ohne Ruck." },
      { id:"rdl_kh", name:"Rumänisches Kreuzheben (KH)", alt:"Hyperextensions", area:"Beinrückseite", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:16, tip:"Gerader Rücken, Hüfte weit nach hinten schieben." },
      { id:"waden", name:"Wadenheben (Beinpresse/Masch.)", alt:"Wadenheben stehend", area:"Waden", sets:3, reps:"12–15", repMin:12, repMax:15, restSec:60, defaultKg:50, tip:"Unten 1 Sek. dehnen, oben kontrolliert drücken." },
      { id:"crunches", name:"Crunches (Maschine/Kabelzug)", alt:"Crunches auf der Matte", area:"Core", sets:3, reps:"12–15", repMin:12, repMax:15, restSec:60, defaultKg:30, tip:"Aus der Bauchmuskulatur einrollen, nicht am Kopf ziehen." }
    ]
  },
  {
    idx:2, short:"Mi", label:"Aktive Pause · 10.000 Schritte", shortTitle:"Schritte",
    type:"steps", duration:"Alltag", location:"Draußen / Alltag",
    note:"Kein Krafttraining heute – mindestens 10.000 Schritte sammeln.",
    targetSteps:10000
  },
  {
    idx:3, short:"Do", label:"Cardio · 60 Min. Ergometer", shortTitle:"Cardio",
    type:"cardio", duration:"60 Min", location:"Fitklusiv Saarbrücken",
    note:"Lockeres bis moderates Tempo (Gesprächstempo). Alternative: Steigungsgehen oder Crosstrainer.",
    targetMin:60
  },
  {
    idx:4, short:"Fr", label:"Plan C · Ganzkörper", shortTitle:"Ganzkörper",
    type:"strength", duration:"50–55 Min", location:"Fitklusiv Saarbrücken",
    note:"Runder Abschluss der Trainingswoche mit großen Mehrgelenksübungen.",
    exercises:[
      { id:"kniebeuge", name:"Kniebeuge (Multipresse)", alt:"Goblet Squat (KH)", area:"Beine", sets:3, reps:"8–10", repMin:8, repMax:10, restSec:120, defaultKg:40, tip:"Tiefe sauber kontrollieren, Knie in Fußrichtung." },
      { id:"schraegbank", name:"Schrägbankdrücken (KH/Masch.)", alt:"Liegestütze erhöht", area:"Obere Brust", sets:3, reps:"8–12", repMin:8, repMax:12, restSec:90, defaultKg:16, tip:"Schulterblätter fixieren, kontrolliert absenken." },
      { id:"rudern_c", name:"Rudern (KH/Maschine)", alt:"T-Bar Rudern leicht", area:"Rücken", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:18, tip:"Ellenbogen nah am Körper nach hinten ziehen." },
      { id:"schulter_c", name:"Schulterdrücken (KH/Maschine)", alt:"Seitheben (KH)", area:"Schulter", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:12, tip:"Langsam ablassen, Rumpf stabil halten." },
      { id:"beinbeuger_c", name:"Beinbeuger (alt. Ausfallschritte)", alt:"Ausfallschritte kurz", area:"Beinrückseite", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:35, tip:"Bei Knieempfindlichkeit beim Beinbeuger bleiben." },
      { id:"latzug_eng", name:"Latzug (enger Parallelgriff)", alt:"Überzüge Kabelzug", area:"Rücken", sets:3, reps:"10–12", repMin:10, repMax:12, restSec:90, defaultKg:45, tip:"Brust leicht anheben, bis ans Schlüsselbein ziehen." },
      { id:"plank", name:"Plank (Unterarmstütz)", alt:"Dead Bug (Matte)", area:"Core", mode:"time", sets:3, secTarget:45, restSec:60, tip:"Po und Bauch fest anspannen, Rücken gerade halten." }
    ]
  },
  {
    idx:5, short:"Sa", label:"Rest Day · Regeneration", shortTitle:"Pause",
    type:"rest", duration:"Frei", location:"Zuhause",
    note:"Komplette Pause, ausschlafen, gut essen, Meal Prep für die Woche planen."
  },
  {
    idx:6, short:"So", label:"Optional · Walk-Jog Outdoor", shortTitle:"Optional",
    type:"outdoor", duration:"15–45 Min", location:"Draußen",
    note:"Gelenkschonend starten: zügiges Gehen oder Walk-Jog-Intervalle (2 Min. traben, 2–3 Min. gehen).",
    targetMin:30
  }
];
