/* Kopiert den fertigen Build in den Hauptordner. Von dort liefert GitHub Pages die App aus.
   Bilder, Symbole und Mensa-Daten liegen schon dort (public/ verweist nur darauf). */
import fs from 'node:fs';
const AUS = new URL('../out/', import.meta.url), ZIEL = new URL('../../', import.meta.url), TEILE = ['index.html', '404.html', 'sw.js', 'manifest.webmanifest', '_next'];
for (const t of TEILE) { if (!fs.existsSync(new URL(t, AUS))) throw new Error(`${t} fehlt. Erst "npm run build" ausführen.`); }
fs.rmSync(new URL('_next', ZIEL), { recursive: true, force: true });
for (const t of TEILE) fs.cpSync(new URL(t, AUS), new URL(t, ZIEL), { recursive: true });
fs.writeFileSync(new URL('.nojekyll', ZIEL), ''); /* sonst blendet GitHub Pages den Ordner _next aus */
console.log('Fertig:', TEILE.join(', '));
