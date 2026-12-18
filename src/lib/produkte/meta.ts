import type { Product } from "@/lib/data/types";
import { farbeVon } from "./katalog";

/** What a search result shows before it cuts off */
export const TITEL_MAX = 60;
export const BESCHREIBUNG_MAX = 160;

/**
 * Title of a product page for the browser tab and search results (the H1 keeps the full name). Shortened in steps,
 * stopping as soon as it fits: 1 full ending, 2 short ending, 3 brand and series first with the short product type,
 * 4 the name alone.
 */
export function produktTitel(p: Pick<Product, "name" | "brand">) {
  const name = p.name.replace(/\s*\|\s*/g, " "); // a "|" inside the name would read as the end of the title
  const fits = (t: string) => t.length <= TITEL_MAX;
  for (const t of [`${name} | Axtner Bad Wörishofen`, `${name} | Axtner`]) if (fits(t)) return t;
  const at = p.brand ? name.indexOf(` ${p.brand} `) : -1;
  if (at > 0) {
    // "Waschtischunterschrank mit Aufsatzschale" → "Waschtischunterschrank"
    const typ = name.slice(0, at).replace(/\s+(mit|für|fuer)\s.*$/, "");
    const t = `${name.slice(at + 1)} ${typ} | Axtner`;
    if (fits(t)) return t;
  }
  return name;
}

/** Meta description of a product page; the fixed sentence gets shorter before the product name does. */
export function produktBeschreibung(p: Product) {
  const farbe = farbeVon(p);
  const namen = [`${p.name}${farbe ? `, ${farbe}` : ""}`, p.name];
  const saetze = ["Angaben zum Produkt, Beratung und Angebot mit Montage vom Fachbetrieb Axtner in Bad Wörishofen.", "Beratung und Angebot mit Montage vom Fachbetrieb Axtner in Bad Wörishofen.", "Beratung und Montage von Axtner in Bad Wörishofen."];
  for (const satz of saetze) for (const n of namen) if (`${n}: ${satz}`.length <= BESCHREIBUNG_MAX) return `${n}: ${satz}`;
  return `${p.name}: ${saetze[2]}`;
}
