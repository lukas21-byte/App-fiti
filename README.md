# FORM.

Training, Essen, Airfryer-Meal-Prep und Einkaufszettel in einer App. Läuft im Browser, lässt sich auf den Startbildschirm legen und funktioniert offline. Kein Build nötig.

## Online stellen
1. Settings → Pages → „Deploy from a branch“ → `main`, Ordner `/ (root)`.
2. Seite auf dem Handy öffnen: `https://lukas21-byte.github.io/App-fiti/`
3. iPhone: Teilen → Zum Home-Bildschirm. Android: Menü → App installieren.

## Wo liegt was
- `js/rezepte.js`: Rezepte für zwei Körbe
- `js/produkte.js`: Zutaten, Eigenmarken je Markt, Lebensmittel
- `js/mensa-gerichte.js`: Mensa-Gerichte mit geschätzten Kalorien
- `js/bewegungen.js`: 3D-Übungen (Haltung, Geräte, Muskeln), `js/anleitung.js`: Erklärungen dazu, `scripts/figur-bauen.mjs`: baut den Körper
- `js/plan.js`: Trainingsplan, `js/zitate.js`: 365 Zitate
- `scripts/mensa.py`: holt den Speiseplan Campus Rotenbühl, läuft über GitHub Actions (montags und mittwochs)

Persönliche Daten liegen nur im Browser, nicht im Repository.

Quellen: [Open Food Facts](https://world.openfoodfacts.org) (ODbL), [Studierendenwerk Saarland](https://www.stw-saarland.de), Schriften Figtree und Big Shoulders (OFL), 3D mit [three.js](https://threejs.org) (MIT), Barcode-Leser [ZXing](https://github.com/zxing-js/library).
