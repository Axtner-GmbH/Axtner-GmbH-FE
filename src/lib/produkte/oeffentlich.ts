import { reservedSlugs } from "@/content/catalog-kategorien";
import type { Product } from "@/lib/data/types";

/** In the public catalogue: real products only. The 3D planner keeps placeholders (getPlannerCatalog). */
export function isListed(p: Pick<Product, "slug" | "hidden" | "placeholder">) {
  return !p.hidden && !p.placeholder && !reservedSlugs.has(p.slug);
}

/** Indexed once there is real product data (description + article number) or real dimensions from a manufacturer model. */
export function isIndexable(p: Product) {
  return isListed(p) && (Boolean(p.hasProductData) || !p.approxDimensions);
}
