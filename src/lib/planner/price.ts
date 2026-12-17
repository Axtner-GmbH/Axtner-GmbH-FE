import type { Product } from "@/lib/data/types";
import { formatEuro } from "@/lib/utils";
import { materialOf } from "./covering";
import { polygonArea, walls, type Pt } from "./geometry";
import { wallMaterialOf } from "./rooms";
import type { Plan } from "./schema";
import type { Catalog } from "./store";

/**
 * Prices in the planner. A product or covering without a price (0) is never counted as free: it is reported as an
 * open position, and a sum that leaves something out is never shown or sent as if it were the total.
 */

type Priced = Pick<Product, "price" | "placeholder" | "category">;

/** Lamps, plants and furniture only show the room: Axtner does not sell them, so their example prices are not used. */
const SCENERY = new Set<Product["category"]>(["moebel", "kueche", "deko", "licht"]);

/** The price the planner may use; 0 = no price. */
export const priceOf = (p: Priced | undefined) => (!p || (p.placeholder && SCENERY.has(p.category)) ? 0 : p.price);

/** Price of one product (or n of them) as text; prices of placeholder products are examples and say so. */
export function priceLabel(p: Priced | undefined, n = 1) {
  const price = priceOf(p) * n;
  if (!p || !(price > 0)) return "Preis auf Anfrage";
  return p.placeholder ? `Beispielpreis ${formatEuro(price)}` : formatEuro(price);
}

/** Price of a floor or wall covering as text (the planner's neutral coverings only have example prices). */
export function coveringLabel(m: { pricePerM2: number }) {
  return m.pricePerM2 > 0 ? `Beispielpreis ${formatEuro(m.pricePerM2)}/m²` : "Preis auf Anfrage";
}

export type Estimate = {
  /** Sums of the positions that have a price */
  products: number;
  materials: number;
  total: number;
  /** Products + one position per covering and room */
  positions: number;
  /** Positions without a price: not part of any sum */
  open: number;
  openProducts: number;
  openMaterials: number;
  /** True when every position has a price */
  complete: boolean;
};

/** Products + floor and wall coverings (material only, without installation). */
export function estimatePlan(plan: Plan, catalog: Catalog, productMap: Map<string, Product>): Estimate {
  let products = 0;
  let openProducts = 0;
  for (const it of plan.items) {
    const price = priceOf(productMap.get(it.productSlug));
    if (price > 0) products += price;
    else openProducts++;
  }
  let materials = 0;
  let coverings = 0;
  let openMaterials = 0;
  for (const r of plan.rooms) {
    // square metres per covering of this room; floor and walls are separate positions
    const m2 = new Map<string, number>([[`boden|${r.floorMaterial}`, polygonArea(r.points as Pt[]) / 1e6]]);
    for (const w of walls(r)) {
      const key = `wand|${wallMaterialOf(r, w.index)}`;
      m2.set(key, (m2.get(key) ?? 0) + (w.length * r.height) / 1e6);
    }
    for (const [key, area] of m2) {
      const price = materialOf(catalog.materials, key.slice(key.indexOf("|") + 1))?.pricePerM2 ?? 0;
      coverings++;
      if (price > 0) materials += area * price;
      else openMaterials++;
    }
  }
  const open = openProducts + openMaterials;
  return {
    products: Math.round(products),
    materials: Math.round(materials),
    total: Math.round(products + materials),
    positions: plan.items.length + coverings,
    open,
    openProducts,
    openMaterials,
    complete: open === 0,
  };
}

/** The same wording for the panels, the Kontakt step, the PDF and the enquiry. */
export function estimateText(e: Estimate): { title: string; amount: string; note: string } {
  const basis = "Die Beträge sind Beispielpreise für Produkte und Beläge, ohne Montage. Ihr verbindliches Angebot erstellen wir nach einem Termin vor Ort.";
  if (!e.positions) return { title: "Noch keine Positionen", amount: "–", note: basis };
  if (e.complete) return { title: `Schätzung für ${e.positions === 1 ? "1 Position" : `alle ${e.positions} Positionen`}`, amount: formatEuro(e.total), note: basis };
  const priced = e.positions - e.open;
  if (!priced) return { title: "Gesamtpreis noch offen", amount: "Preis auf Anfrage", note: "Für Ihre Auswahl liegen noch keine Preise vor. Wir nennen sie Ihnen im Angebot." };
  return {
    title: `Zwischensumme, nur ${priced} von ${e.positions} Positionen`,
    amount: formatEuro(e.total),
    note: `${e.open === 1 ? "1 Position hat noch keinen Preis und ist" : `${e.open} Positionen haben noch keinen Preis und sind`} nicht enthalten. Der Gesamtpreis liegt höher. ${basis}`,
  };
}
