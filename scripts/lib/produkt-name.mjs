/**
 * Shared naming for product photos and 3D models, so a photo and a model of the same product get the same slug.
 * File name scheme:  [Axtner_]<Gruppe>_<Nr>_<Marke>_<Modell>[_<Ausführung>].<ext>
 *   e.g. Waschtische_3_Geberit_Smyle-Square_weiss.jpg  /  Axtner_Waschtische_3_Geberit_Smyle-Square_weiss.dwg
 */

/** Words written without umlauts in file names, restored for display. */
const WORDS = { Meisterstueck: "Meisterstück" };
const BRANDS = { "Villeroy-Boch": "Villeroy & Boch", "Ronal-Bathrooms": "Ronal Bathrooms", "The-Mosaic-Factory": "The Mosaic Factory" };

export const human = (s) =>
  s
    .split("-")
    .map((w) => WORDS[w] ?? w.replace(/weiss/g, "weiß").replace(/glaenz/g, "glänz").replace(/buerst/g, "bürst").replace(/stueck/g, "stück"))
    .join(" ")
    .trim();

export const ascii = (s) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/&/g, "und")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Parses a file name (without extension); null when it does not follow the scheme. */
export function parseName(base) {
  const [group, nr, brandRaw, modelRaw, ...rest] = base.replace(/^Axtner_/, "").split("_");
  if (!group || !brandRaw || !modelRaw || !/^\d+$/.test(nr ?? "")) return null;
  return {
    group,
    nr: Number(nr),
    brandRaw,
    modelRaw,
    brand: BRANDS[brandRaw] ?? human(brandRaw),
    model: human(modelRaw),
    finish: rest.length ? human(rest.join("-")) : "",
    slug: ascii(`${group}-${brandRaw}-${modelRaw}`),
  };
}
