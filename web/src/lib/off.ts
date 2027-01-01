import { z } from 'zod';
import { norm } from './essen';
import type { Artikel } from './typen';
/* Open Food Facts: freie Datenbank für Barcodes und Nährwerte (ODbL). Die Antworten werden streng geprüft, bevor sie in die App kommen. */
const FELDER = 'code,product_name,product_name_de,brands,quantity,nutriments,serving_quantity,product_quantity';
const wert = z.coerce.number().min(0).max(1000).optional().catch(undefined), text = z.string().max(300).optional().catch(undefined);
const Produkt = z.object({
  code: z.coerce.string(), product_name: text, product_name_de: text, brands: z.union([z.string(), z.array(z.string())]).optional().catch(undefined), serving_quantity: z.coerce.number().positive().max(5000).optional().catch(undefined), product_quantity: z.coerce.number().positive().max(20000).optional().catch(undefined),
  nutriments: z.object({ 'energy-kcal_100g': wert, energy_100g: z.coerce.number().min(0).max(4200).optional().catch(undefined), proteins_100g: wert, carbohydrates_100g: wert, fat_100g: wert, sugars_100g: wert }).optional().catch(undefined)
});
export function lesen(roh: unknown): Artikel | null {
  const r = Produkt.safeParse(roh); if (!r.success) return null; const p = r.data, n = p.nutriments ?? {}, kcal = n['energy-kcal_100g'] ?? (n.energy_100g !== undefined ? n.energy_100g / 4.184 : undefined), name = p.product_name_de || p.product_name; if (kcal === undefined || !name) return null;
  const marke = (Array.isArray(p.brands) ? p.brands[0] : (p.brands ?? '').split(',')[0])?.trim();
  return { id: 'b:' + p.code, code: p.code, name: ((marke && !norm(name).includes(norm(marke)) ? marke + ' ' : '') + name).slice(0, 120), kcal: Math.round(kcal), p: n.proteins_100g ?? 0, c: n.carbohydrates_100g ?? 0, f: n.fat_100g ?? 0, ...(n.sugars_100g === undefined ? {} : { zucker: n.sugars_100g }), g: p.serving_quantity ?? 100, portion: p.serving_quantity ? '1 Portion' : '100 g', ...(p.product_quantity ? { packung: p.product_quantity } : {}) };
}
/* Bricht nach 12 Sekunden ab oder wenn weitergetippt wird. Ohne AbortSignal.any, das fehlt auf iPhones vor iOS 17.4. */
async function holen(url: string, signal?: AbortSignal) {
  const ab = new AbortController(), ende = () => ab.abort(), uhr = setTimeout(ende, 12000); if (signal?.aborted) ende(); signal?.addEventListener('abort', ende);
  try { const r = await fetch(url, { signal: ab.signal }); if (r.status === 404) return {}; if (!r.ok) throw new Error(String(r.status)); return await r.json(); } finally { clearTimeout(uhr); signal?.removeEventListener('abort', ende); }
}
export async function offCode(code: string): Promise<Artikel | null> { const j = await holen(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FELDER}`); return j.product ? lesen({ code, ...j.product }) : null; }
export async function offSuche(q: string, signal?: AbortSignal): Promise<Artikel[]> {
  const e = encodeURIComponent(q); let l: unknown[] | undefined;
  try { l = (await holen(`https://search.openfoodfacts.org/search?q=${e}&langs=de&page_size=24&fields=${FELDER}`, signal)).hits; } catch (x) { if (signal?.aborted) throw x; }
  if (!l) l = (await holen(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${e}&search_simple=1&action=process&json=1&page_size=24&fields=${FELDER}`, signal)).products;
  return (l ?? []).map(lesen).filter(x => !!x).slice(0, 15);
}
