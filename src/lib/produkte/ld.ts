import type { Product } from "@/lib/data/types";
import { productLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

/** schema.org ItemList for the category pages. */
export function itemListLd(name: string, items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.href) })),
  };
}

/** Product data without guesses: approximate dimensions are for the 3D planner and never published as facts. */
export function produktLd(p: Product, sku: string, beschreibung: string) {
  const { width, depth, height, ...rest } = productLd({ ...p, sku, description: beschreibung });
  return {
    ...rest,
    ...(p.manufacturerNumber ? { mpn: p.manufacturerNumber } : {}),
    ...(p.approxDimensions ? {} : { width, depth, height }),
  };
}
