/* Bilder, Symbole und Speiseplan liegen nur einmal im Repo, nämlich im Hauptordner. Für Vorschau und Build verweist web/public darauf. */
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
for (const n of ['img', 'icons', 'data']) {
  const ziel = fileURLToPath(new URL(`../../${n}`, import.meta.url)), link = fileURLToPath(new URL(`../public/${n}`, import.meta.url));
  if (!fs.existsSync(link)) { fs.rmSync(link, { force: true }); fs.symlinkSync(ziel, link, 'junction'); }
}
