import type { Product } from "@/lib/data/types";

/** Catalogue rules shared by server and browser: which filters make sense, searching, sorting. */

/** What a card and the filters need; the long texts stay on the server. */
export type CardProduct = Pick<
  Product,
  "slug" | "sku" | "name" | "brand" | "category" | "categoryLabel" | "roomTypes" | "styles" | "price" | "width" | "height" | "variants" | "image" | "productType"
> & { masse?: string; suche: string };

/** "345x370x540 mm" → "345 × 370 × 540 mm" (order as the manufacturer states it); a single number says nothing without its axis. */
export const masseText = (dims?: string) => (!dims || !/\dx\d/i.test(dims) ? undefined : dims.trim().replace(/\s*x\s*/gi, " × ").replace(/(\d)\.(\d)/g, "$1,$2"));

/** The finish as words; the importer writes "Standard" when none is known. */
export const farbeVon = (p: Pick<Product, "variants">) => {
  const label = p.variants[0]?.label;
  return label && label !== "Standard" ? label : undefined;
};

/**
 * Several products share one number in the data (a group code of the wholesaler, not an article number). Such a number
 * identifies nothing, so it is neither shown nor sent with an enquiry.
 */
export function toCards(products: Product[]): CardProduct[] {
  const anzahl = new Map<string, number>();
  for (const p of products) anzahl.set(p.sku, (anzahl.get(p.sku) ?? 0) + 1);
  return products.map((p) => toCard(anzahl.get(p.sku) === 1 ? p : { ...p, sku: "" }));
}

function toCard(p: Product): CardProduct {
  return {
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    brand: p.brand,
    category: p.category,
    categoryLabel: p.categoryLabel,
    roomTypes: p.roomTypes,
    styles: p.styles,
    price: p.price,
    width: p.width,
    height: p.height,
    variants: p.variants,
    image: p.image,
    productType: p.productType,
    masse: masseText(p.manufacturerDims) ?? (p.approxDimensions ? undefined : `${p.width} × ${p.depth} × ${p.height} mm`),
    suche: `${p.name} ${p.brand} ${p.categoryLabel} ${p.productType ?? ""} ${p.sku} ${p.manufacturerNumber ?? ""} ${farbeVon(p) ?? ""} ${p.description}`.toLowerCase(),
  };
}

/* ───────── filters ───────── */

export const FACETTEN = ["category", "type", "brand", "room", "style"] as const;
export type Facette = (typeof FACETTEN)[number];
export type Filter = Partial<Record<Facette, string>> & { maxPrice?: number; q?: string };

function werte(p: CardProduct, key: Facette): string[] {
  if (key === "category") return [p.category];
  if (key === "type") return p.productType ? [p.productType] : [];
  if (key === "brand") return [p.brand];
  return key === "room" ? p.roomTypes : p.styles;
}

export function zaehle(products: CardProduct[], key: Facette) {
  const m = new Map<string, number>();
  for (const p of products) for (const w of new Set(werte(p, key))) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}

/** A filter is offered only if it separates products: one of its values fits some of them, but not all. */
export function trennt(products: CardProduct[], key: Facette) {
  return [...zaehle(products, key).values()].some((n) => n < products.length);
}

/**
 * Price steps for "bis …", or none. 0 means "price on request", so a price filter needs real prices:
 * at least five, for at least half of the products, and not all the same.
 */
export function preisStufen(products: CardProduct[]): number[] {
  const preise = products.map((p) => p.price).filter((p) => p > 0);
  if (preise.length < 5 || preise.length * 2 < products.length) return [];
  const [min, max] = [Math.min(...preise), Math.max(...preise)];
  return [50, 100, 250, 500, 1000, 2000, 3000, 5000, 10_000].filter((s) => s >= min && s < max);
}

export function filtere(products: CardProduct[], f: Filter) {
  const woerter = f.q?.trim().toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  return products.filter(
    (p) =>
      FACETTEN.every((k) => !f[k] || werte(p, k).includes(f[k])) &&
      // a product without a price is never "cheap"
      (!f.maxPrice || (p.price > 0 && p.price <= f.maxPrice)) &&
      woerter.every((w) => p.suche.includes(w)),
  );
}

/* ───────── sorting ───────── */

export const SORTIERUNG = { name: "Name A–Z", marke: "Marke A–Z", preis: "Preis aufsteigend" } as const;
export type Sortierung = keyof typeof SORTIERUNG;

const de = new Intl.Collator("de", { numeric: true });

export function sortiere(products: CardProduct[], sort?: Sortierung) {
  if (!sort) return products;
  const name = (a: CardProduct, b: CardProduct) => de.compare(a.name, b.name);
  return [...products].sort((a, b) =>
    sort === "marke"
      ? de.compare(a.brand, b.brand) || name(a, b)
      : sort === "preis"
        ? // products without a price come last, not first
          (a.price || Infinity) - (b.price || Infinity) || name(a, b)
        : name(a, b),
  );
}

/** Takes one product of each group in turn, so the first screen shows the whole range instead of 15 similar taps. */
export function mische<T>(products: T[], gruppe: (p: T) => string, reihenfolge: string[] = []) {
  const m = new Map<string, T[]>(reihenfolge.map((r) => [r, []]));
  for (const p of products) m.set(gruppe(p), [...(m.get(gruppe(p)) ?? []), p]);
  const listen = [...m.values()];
  const out: T[] = [];
  for (let i = 0; out.length < products.length; i++) for (const l of listen) if (i < l.length) out.push(l[i]);
  return out;
}
