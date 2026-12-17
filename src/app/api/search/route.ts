import { kategorienMit } from "@/content/catalog-kategorien";
import { getProducts, getSettings } from "@/lib/data";
import { buildSearchIndex, type SearchEntry } from "@/lib/search-index";

/**
 * Search index for the command palette plus the phone number for "nothing found".
 * Reads only cached data (`use cache` in the data layer), so it is prerendered.
 * The category pages of the catalogue come from here too, only those with products (the others answer 404).
 * Placeholder products never get in: getProducts() returns the public catalogue only.
 */
export async function GET() {
  const [index, settings, products] = await Promise.all([buildSearchIndex(), getSettings(), getProducts({})]);
  const vorhanden = new Set(index.map((e) => e.h));
  const kategorien = kategorienMit(products)
    .map((k): SearchEntry => ({ t: k.name, d: k.description, h: `/produkte/${k.slug}`, k: "Produkt" }))
    .filter((e) => !vorhanden.has(e.h));
  return Response.json({ entries: [...index, ...kategorien], phone: settings.phone, phoneHref: settings.phoneHref });
}
