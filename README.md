# FORM.

Training, Essen, Airfryer-Meal-Prep und Einkaufszettel in einer App. Läuft im Browser, lässt sich auf den Startbildschirm legen und funktioniert ohne Internet. Kein Login, kein Server: Alle persönlichen Daten bleiben auf dem Handy.

App: https://lukas21-byte.github.io/App-fiti/
iPhone: Teilen → Zum Home-Bildschirm. Android: Menü → App installieren.

## Aufbau
- `web/`: Quellcode der App (Next.js, React, TypeScript, Tailwind)
- `index.html`, `404.html`, `sw.js`, `manifest.webmanifest`, `_next/`: der fertige Build. GitHub Pages liefert ihn aus dem Hauptordner aus. Nicht von Hand ändern.
- `img/`, `icons/`, `data/`: Bilder, App-Symbol, 3D-Körper und Speiseplan
- `scripts/`: erzeugt Bilder und Daten, gehört nicht zur App
- `_redirects`: nur für die Netlify-Vorschau von Pull Requests

## Etwas ändern
```
cd web
npm ci
npm run dev              # Vorschau auf http://localhost:3000/App-fiti/
npm run pruefen          # Typen, Lint, Tests
npm run veroeffentlichen # baut und kopiert den Build in den Hauptordner
```
Danach alles committen und nach `main` mergen.

## Wo liegt was in `web/src`
- `daten/`: Trainingsplan, Übungsanleitungen, Rezepte, Zutaten, Eigenmarken je Markt, Mensa-Gerichte, 365 Zitate
- `lib/`: Logik ohne Oberfläche. `speicher.ts` liest und schreibt die Daten (Schlüssel `form_app_v5` im Browser), `training.ts`, `essen.ts`, `mensa.ts` und `kueche.ts` rechnen, `figur.ts` enthält Level und Sprüche
- `lib/drei/`: 3D-Übungen, werden erst beim Öffnen einer Anleitung geladen
- `components/`: die fünf Bereiche, `blaetter/` sind die Fenster von unten, `ui/` die Bausteine
- `sw.ts`: Service Worker für den Betrieb ohne Internet

## Bilder und Daten neu erzeugen
- `scripts/mensa.py`: Speiseplan Campus Rotenbühl, läuft montags und mittwochs über GitHub Actions
- `scripts/figur-rendern.py`: die Figur, 11 Stufen je Person. Den Körper baut `scripts/held-bauen.mjs`
- `scripts/bilder-rendern.py`: Rezepte, Symbole und Sammelstücke. Nach neuen Rezepten einmal laufen lassen
- `scripts/uebungen-rendern.py`: Standbilder der Übungen. Den Körper dafür baut `scripts/figur-bauen.mjs`

Quellen: [Open Food Facts](https://world.openfoodfacts.org) (ODbL), [Studierendenwerk Saarland](https://www.stw-saarland.de), Schriften Figtree und Anybody (OFL), Symbole [Lucide](https://lucide.dev) (ISC), 3D mit [three.js](https://threejs.org) (MIT), Barcode-Leser [ZXing](https://github.com/zxing-js/browser) (MIT).
