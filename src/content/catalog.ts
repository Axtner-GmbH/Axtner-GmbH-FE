import { photoMaterials, photoProducts } from "./catalog-photos";
import type { BudgetRule, CatalogCategory, PlannerMaterial, Product, RoomType, Style, StylePackage } from "@/lib/data/types";

export const roomLabels: Record<RoomType, string> = {
  bad: "Bad",
  wc: "Gäste-WC",
  kueche: "Küche",
  wohnen: "Wohnzimmer",
  schlafen: "Schlafzimmer",
  flur: "Flur",
  kinder: "Kinderzimmer",
  abstell: "Abstellraum",
  balkon: "Balkon",
};

export const styleLabels: Record<Style, string> = {
  modern: "Modern",
  natuerlich: "Natürlich",
  abwechslungsreich: "Abwechslungsreich",
  klassisch: "Klassisch",
};

/*
 * Bathroom products come from Axtner's product photos (./catalog-photos.ts, npm run produkte).
 * The neutral items below cover furniture, kitchen, light and decor; their bathroom items are hidden from the
 * catalogue (kept so older plans still render).
 *
 * PLACEHOLDER catalogue. Real products come only from the GC-Gruppe DATANORM/BMEcat export
 * (/data/import) and manufacturer 3D downloads (/data/models) – see the brief's hard rule.
 * Until the importer runs, these neutral items keep the catalogue and planner usable.
 * Prices are example values (VERIFY / replaced by the import).
 */

export const categoryLabels: Record<CatalogCategory, string> = {
  badewanne: "Badewannen",
  dusche: "Duschen & Duschwände",
  waschtisch: "Waschtische & Unterschränke",
  armatur: "Armaturen",
  badmoebel: "Badmöbel",
  spiegel: "Spiegel & Spiegelschränke",
  wc: "WCs",
  bidet: "Bidets & Urinale",
  heizkoerper: "Heizkörper",
  accessoire: "Accessoires",
  moebel: "Möbel",
  kueche: "Küche",
  licht: "Licht",
  deko: "Deko & Bilder",
};

const white = { id: "weiss", label: "Weiß", color: "#f6f4f0" };
const oak = { id: "eiche", label: "Eiche", color: "#b88a5a" };
const anthracite = { id: "anthrazit", label: "Anthrazit", color: "#3b3a38" };
const sage = { id: "salbei", label: "Salbeigrau", color: "#9aa594" };
const black = { id: "schwarz", label: "Mattschwarz", color: "#1b1a18" };
const chrome = { id: "chrom", label: "Chrom", color: "#c9ccd0" };
const sand = { id: "sand", label: "Sand", color: "#d9c8ae" };

type Seed = Omit<Product, "slug" | "sku" | "brand" | "categoryLabel" | "placeholder"> & { key: string };

const seeds: Seed[] = [
  // Bad
  { key: "badewanne-rechteck-170", name: "Badewanne Rechteck 170 × 75", category: "badewanne", roomTypes: ["bad"], styles: ["modern", "klassisch"], price: 890, description: "Rechteck-Badewanne aus Acryl für Wand- oder Nischeneinbau.", width: 1700, depth: 750, height: 580, mount: "floor", shape: "bathtub", variants: [white], clearance: 700 },
  { key: "badewanne-freistehend-180", name: "Badewanne freistehend 180", category: "badewanne", roomTypes: ["bad"], styles: ["modern", "natuerlich", "abwechslungsreich"], price: 2490, description: "Freistehende Badewanne mit schlanker Wandung – der Mittelpunkt im Bad.", width: 1800, depth: 800, height: 600, mount: "floor", shape: "bathtub", variants: [white, black], clearance: 700 },
  { key: "dusche-bodengleich-120", name: "Duschfläche bodengleich 120 × 90 mit Glaswand", category: "dusche", roomTypes: ["bad"], styles: ["modern", "natuerlich"], price: 1650, description: "Bodengleiche Duschfläche mit fester Glaswand – ideal auch barrierefrei.", width: 1200, depth: 900, height: 2000, mount: "corner", shape: "shower", variants: [chrome, black], clearance: 800 },
  { key: "dusche-eck-90", name: "Eckdusche 90 × 90", category: "dusche", roomTypes: ["bad"], styles: ["klassisch", "modern"], price: 980, description: "Kompakte Eckdusche mit Drehtüren für kleine Bäder.", width: 900, depth: 900, height: 2000, mount: "corner", shape: "shower", variants: [chrome], clearance: 700 },
  { key: "waschtisch-60", name: "Waschtisch 60 cm mit Unterschrank", category: "waschtisch", roomTypes: ["bad", "wc"], styles: ["modern", "klassisch"], price: 690, description: "Kompakter Waschtisch mit zwei Auszügen.", width: 600, depth: 470, height: 850, mount: "wall", elevation: 0, shape: "vanity", variants: [white, oak, anthracite], clearance: 550 },
  { key: "waschtisch-doppel-120", name: "Doppelwaschtisch 120 cm mit Unterschrank", category: "waschtisch", roomTypes: ["bad"], styles: ["modern", "natuerlich", "abwechslungsreich"], price: 1490, description: "Doppelwaschtisch für das Familienbad mit viel Stauraum.", width: 1200, depth: 490, height: 850, mount: "wall", elevation: 0, shape: "vanity", variants: [oak, sage, white], clearance: 550 },
  { key: "aufsatzbecken-rund", name: "Aufsatzbecken rund 45", category: "waschtisch", roomTypes: ["bad", "wc"], styles: ["natuerlich", "abwechslungsreich"], price: 390, description: "Rundes Aufsatzbecken für Waschtischplatten.", width: 450, depth: 450, height: 150, mount: "wall", elevation: 850, shape: "basin", variants: [white, sand], clearance: 550 },
  { key: "spiegel-led-80", name: "LED-Spiegel 80", category: "spiegel", roomTypes: ["bad", "wc", "flur"], styles: ["modern", "natuerlich"], price: 420, description: "Spiegel mit umlaufender LED-Beleuchtung.", width: 800, depth: 30, height: 700, mount: "wall", elevation: 1100, shape: "mirror", variants: [chrome], light: { lumen: 1200, kelvin: 4000 } },
  { key: "spiegelschrank-100", name: "Spiegelschrank 100", category: "spiegel", roomTypes: ["bad"], styles: ["klassisch", "modern"], price: 790, description: "Spiegelschrank mit drei Türen und Beleuchtung.", width: 1000, depth: 150, height: 700, mount: "wall", elevation: 1100, shape: "mirror", variants: [white, oak], light: { lumen: 900, kelvin: 4000 } },
  { key: "wc-wandhaengend", name: "Wand-WC spülrandlos", category: "wc", roomTypes: ["bad", "wc"], styles: ["modern", "natuerlich", "klassisch", "abwechslungsreich"], price: 540, description: "Spülrandloses Wand-WC inklusive Vorwandelement und Betätigungsplatte.", width: 360, depth: 540, height: 400, mount: "wall", elevation: 0, shape: "toilet", variants: [white, black], clearance: 600 },
  { key: "dusch-wc", name: "Dusch-WC", category: "wc", roomTypes: ["bad", "wc"], styles: ["modern"], price: 1990, description: "Dusch-WC mit Warmwasser-Reinigung und Föhn.", width: 380, depth: 580, height: 420, mount: "wall", elevation: 0, shape: "toilet", variants: [white], clearance: 600 },
  { key: "bidet-wand", name: "Wand-Bidet", category: "bidet", roomTypes: ["bad"], styles: ["klassisch"], price: 380, description: "Wandhängendes Bidet passend zum WC.", width: 360, depth: 540, height: 400, mount: "wall", elevation: 0, shape: "bidet", variants: [white], clearance: 600 },
  { key: "handtuchheizkoerper", name: "Handtuchheizkörper 120", category: "heizkoerper", roomTypes: ["bad", "wc"], styles: ["modern", "klassisch", "natuerlich", "abwechslungsreich"], price: 460, description: "Badheizkörper mit Elektro-Zusatzheizung.", width: 600, depth: 80, height: 1200, mount: "wall", elevation: 200, shape: "radiator", variants: [white, anthracite, black] },
  { key: "flachheizkoerper", name: "Flachheizkörper 100 × 60", category: "heizkoerper", roomTypes: ["wohnen", "schlafen", "kinder", "kueche", "flur"], styles: ["modern", "klassisch"], price: 380, description: "Flachheizkörper mit glatter Front.", width: 1000, depth: 100, height: 600, mount: "wall", elevation: 150, shape: "radiator", variants: [white] },
  { key: "hochschrank-bad", name: "Hochschrank Bad 40", category: "accessoire", roomTypes: ["bad"], styles: ["modern", "natuerlich", "klassisch"], price: 520, description: "Schmaler Hochschrank für Handtücher und Pflegeprodukte.", width: 400, depth: 350, height: 1700, mount: "floor", shape: "cabinet", variants: [white, oak, sage] },
  // Möbel
  { key: "bett-180", name: "Doppelbett 180 × 200", category: "moebel", roomTypes: ["schlafen"], styles: ["modern", "natuerlich"], price: 1290, description: "Polsterbett mit Kopfteil.", width: 1800, depth: 2100, height: 1000, mount: "floor", shape: "bed", variants: [sand, anthracite], clearance: 600 },
  { key: "bett-90", name: "Einzelbett 90 × 200", category: "moebel", roomTypes: ["kinder", "schlafen"], styles: ["modern", "natuerlich", "abwechslungsreich"], price: 590, description: "Einzelbett aus Massivholz.", width: 900, depth: 2050, height: 800, mount: "floor", shape: "bed", variants: [oak, white], clearance: 600 },
  { key: "kleiderschrank-200", name: "Kleiderschrank 200", category: "moebel", roomTypes: ["schlafen", "kinder", "flur"], styles: ["modern", "klassisch"], price: 990, description: "Kleiderschrank mit Schiebetüren.", width: 2000, depth: 600, height: 2200, mount: "floor", shape: "cabinet", variants: [white, oak], clearance: 800 },
  { key: "sofa-3", name: "Sofa 3-Sitzer", category: "moebel", roomTypes: ["wohnen"], styles: ["modern", "natuerlich", "abwechslungsreich"], price: 1490, description: "Bequemes 3-Sitzer-Sofa mit Stoffbezug.", width: 2200, depth: 950, height: 850, mount: "floor", shape: "sofa", variants: [sand, sage, anthracite], clearance: 600 },
  { key: "esstisch-160", name: "Esstisch 160", category: "moebel", roomTypes: ["wohnen", "kueche"], styles: ["natuerlich", "modern", "klassisch"], price: 890, description: "Massivholztisch für sechs Personen.", width: 1600, depth: 900, height: 750, mount: "floor", shape: "table", variants: [oak, anthracite], clearance: 800 },
  { key: "stuhl", name: "Stuhl", category: "moebel", roomTypes: ["wohnen", "kueche"], styles: ["natuerlich", "modern"], price: 160, description: "Stuhl mit Holzgestell.", width: 460, depth: 520, height: 820, mount: "floor", shape: "chair", variants: [oak, black] },
  { key: "regal", name: "Wandregal 120", category: "moebel", roomTypes: ["wohnen", "kinder", "flur", "bad"], styles: ["natuerlich", "abwechslungsreich"], price: 190, description: "Schlankes Wandregal.", width: 1200, depth: 250, height: 300, mount: "wall", elevation: 1200, shape: "shelf", variants: [oak, white] },
  { key: "teppich", name: "Teppich 200 × 300", category: "moebel", roomTypes: ["wohnen", "schlafen", "kinder"], styles: ["natuerlich", "abwechslungsreich"], price: 340, description: "Flachgewebter Teppich.", width: 2000, depth: 3000, height: 10, mount: "floor", shape: "rug", variants: [sand, sage] },
  { key: "pflanze", name: "Zimmerpflanze groß", category: "deko", roomTypes: ["wohnen", "bad", "flur", "schlafen"], styles: ["natuerlich", "abwechslungsreich"], price: 89, description: "Große Zimmerpflanze im Keramiktopf.", width: 500, depth: 500, height: 1500, mount: "floor", shape: "plant", variants: [white] },
  { key: "bild-90", name: "Wandbild 90 × 60", category: "deko", roomTypes: ["wohnen", "schlafen", "flur", "bad"], styles: ["modern", "abwechslungsreich"], price: 120, description: "Kunstdruck im schlanken Rahmen.", width: 900, depth: 30, height: 600, mount: "wall", elevation: 1300, shape: "picture", variants: [black, oak] },
  // Küche
  { key: "kueche-unterschrank-60", name: "Küchen-Unterschrank 60", category: "kueche", roomTypes: ["kueche"], styles: ["modern", "klassisch", "natuerlich"], price: 420, description: "Unterschrank mit Arbeitsplatte und Auszügen.", width: 600, depth: 600, height: 900, mount: "floor", shape: "kitchen-base", variants: [white, anthracite, oak] },
  { key: "kueche-oberschrank-60", name: "Küchen-Oberschrank 60", category: "kueche", roomTypes: ["kueche"], styles: ["modern", "klassisch", "natuerlich"], price: 280, description: "Oberschrank mit Klappe.", width: 600, depth: 350, height: 700, mount: "wall", elevation: 1450, shape: "kitchen-wall", variants: [white, anthracite, oak] },
  // Licht
  { key: "deckenleuchte", name: "Deckenleuchte rund", category: "licht", roomTypes: ["bad", "wohnen", "schlafen", "kinder", "flur", "kueche", "wc"], styles: ["modern", "klassisch"], price: 149, description: "LED-Deckenleuchte, dimmbar.", width: 400, depth: 400, height: 80, mount: "ceiling", shape: "lamp-ceiling", variants: [white], light: { lumen: 2400, kelvin: 3000 } },
  { key: "pendelleuchte", name: "Pendelleuchte", category: "licht", roomTypes: ["wohnen", "kueche", "schlafen"], styles: ["natuerlich", "abwechslungsreich"], price: 229, description: "Pendelleuchte mit Stoffschirm.", width: 450, depth: 450, height: 600, mount: "ceiling", shape: "lamp-pendant", variants: [sand, black], light: { lumen: 1600, kelvin: 2700 } },
  { key: "einbauspot", name: "Einbaustrahler", category: "licht", roomTypes: ["bad", "wc", "flur", "kueche", "wohnen"], styles: ["modern"], price: 59, description: "LED-Einbaustrahler, schwenkbar.", width: 90, depth: 90, height: 60, mount: "ceiling", shape: "spot", variants: [white, black], light: { lumen: 600, kelvin: 3000 } },
  { key: "wandleuchte", name: "Wandleuchte", category: "licht", roomTypes: ["bad", "wohnen", "schlafen", "flur"], styles: ["klassisch", "natuerlich"], price: 129, description: "Wandleuchte mit Opalglas.", width: 250, depth: 120, height: 250, mount: "wall", elevation: 1800, shape: "lamp-wall", variants: [white, black], light: { lumen: 800, kelvin: 2700 } },
];

/** Bathroom categories now filled from the product photos; the placeholders there are hidden. */
const PHOTO_CATEGORIES = new Set<CatalogCategory>(["badewanne", "dusche", "waschtisch", "spiegel", "wc", "heizkoerper", "accessoire"]);
/** Placeholder bathroom items still used: no photo of that kind yet. */
const KEEP = new Set(["bidet-wand", "flachheizkoerper"]);

export const products: Product[] = [
  ...photoProducts(categoryLabels),
  ...seeds.map(({ key, ...p }, i) => ({
    ...p,
    slug: key,
    sku: `PH-${String(1000 + i)}`,
    brand: "Platzhalter",
    categoryLabel: categoryLabels[p.category],
    placeholder: true,
    hidden: PHOTO_CATEGORIES.has(p.category) && !KEEP.has(key) ? true : undefined,
  })),
];

export const materials: PlannerMaterial[] = [
  { id: "fliese-weiss-60", name: "Fliese Weiß matt 60 × 60", type: "tile", color: "#efece6", accent: "#d8d2c8", roughness: 0.6, tileSize: [0.6, 0.6], pricePerM2: 55 },
  { id: "fliese-sand-30", name: "Fliese Sand 30 × 60", type: "tile", color: "#d9c8ae", accent: "#bfae94", roughness: 0.5, tileSize: [0.6, 0.3], pricePerM2: 62 },
  { id: "fliese-anthrazit-60", name: "Fliese Anthrazit 60 × 120", type: "tile", color: "#45423e", accent: "#2e2c29", roughness: 0.45, tileSize: [1.2, 0.6], pricePerM2: 79 },
  { id: "mosaik-salbei", name: "Mosaik Salbei 5 × 5", type: "tile", color: "#9aa594", accent: "#7f8a79", roughness: 0.35, tileSize: [0.05, 0.05], pricePerM2: 110 },
  { id: "metro-weiss", name: "Metro-Fliese Weiß 7,5 × 15", type: "tile", color: "#f6f4f0", accent: "#cfc9bf", roughness: 0.2, tileSize: [0.15, 0.075], pricePerM2: 68 },
  { id: "eiche-natur", name: "Eiche Natur Dielen", type: "wood", color: "#b88a5a", accent: "#9c7146", roughness: 0.55, tileSize: [1.2, 0.2], pricePerM2: 85 },
  { id: "eiche-hell", name: "Eiche Hell Fischgrät", type: "wood", color: "#d4b48c", accent: "#bd9a6f", roughness: 0.55, tileSize: [0.6, 0.12], pricePerM2: 98 },
  { id: "travertin", name: "Travertin", type: "stone", color: "#d8cbb5", accent: "#c4b498", roughness: 0.4, tileSize: [0.6, 0.6], pricePerM2: 140 },
  { id: "beton", name: "Beton-Optik fugenlos", type: "stone", color: "#a7a39d", roughness: 0.7, pricePerM2: 120 },
  { id: "farbe-weiss", name: "Wandfarbe Weiß", type: "paint", color: "#f7f6f3", roughness: 0.9, pricePerM2: 12 },
  { id: "farbe-greige", name: "Wandfarbe Greige", type: "paint", color: "#cfc6ba", roughness: 0.9, pricePerM2: 14 },
  { id: "farbe-salbei", name: "Wandfarbe Salbei", type: "paint", color: "#b4bcab", roughness: 0.9, pricePerM2: 14 },
  { id: "farbe-terracotta", name: "Wandfarbe Terracotta", type: "paint", color: "#c27a5a", roughness: 0.9, pricePerM2: 14 },
  { id: "tapete-leinen", name: "Tapete Leinen", type: "wallpaper", color: "#e6ddcf", accent: "#d6cab8", roughness: 0.95, pricePerM2: 28 },
  ...photoMaterials,
];

export const stylePackages: StylePackage[] = [
  {
    id: "bad-modern", name: "Modern", style: "modern", roomType: "bad", floorMaterial: "fliese-anthrazit-60", wallMaterial: "fliese-weiss-60",
    items: [
      { productSlug: "duschabtrennungen-walk-in-ronal-bathrooms-easy-2-0", rule: "corner" },
      { productSlug: "waschtischunterschraenke-mit-aufsatzschale-geberit-caluna", rule: "longest-wall" },
      { productSlug: "spiegel-emco-pure", rule: "longest-wall" },
      { productSlug: "wcs-geberit-one", rule: "any-wall" },
      { productSlug: "badheizkoerper-cosmo-piato-spa", rule: "next-to-window" },
      { productSlug: "einbauspot", rule: "centered" },
    ],
  },
  {
    id: "bad-natuerlich", name: "Natürlich", style: "natuerlich", roomType: "bad", floorMaterial: "eiche-natur", wallMaterial: "fliese-sand-30",
    items: [
      { productSlug: "freistehende-badewannen-knief-fresh", rule: "centered" },
      { productSlug: "waschtisch-sets-burgbad-eqio", rule: "longest-wall" },
      { productSlug: "spiegel-emco-pure", rule: "longest-wall" },
      { productSlug: "wcs-geberit-one", rule: "any-wall" },
      { productSlug: "pflanze", rule: "corner" },
      { productSlug: "pendelleuchte", rule: "centered" },
    ],
  },
  {
    id: "bad-klassisch", name: "Klassisch", style: "klassisch", roomType: "bad", floorMaterial: "fliese-weiss-60", wallMaterial: "fliesen-the-mosaic-factory-kitkat-fingers-mini",
    items: [
      { productSlug: "einbau-badewannen-kaldewei-puro-duo", rule: "longest-wall" },
      { productSlug: "waschtischunterschraenke-mit-aufsatzschale-geberit-caluna", rule: "any-wall" },
      { productSlug: "spiegelschraenke-keuco-somaris", rule: "any-wall" },
      { productSlug: "wcs-geberit-one", rule: "any-wall" },
      { productSlug: "bidet-wand", rule: "any-wall" },
      { productSlug: "deckenleuchte", rule: "centered" },
    ],
  },
  {
    id: "bad-abwechslungsreich", name: "Abwechslungsreich", style: "abwechslungsreich", roomType: "bad", floorMaterial: "travertin", wallMaterial: "fliesen-the-mosaic-factory-paris",
    items: [
      { productSlug: "duschabtrennungen-walk-in-ronal-bathrooms-easy-2-0", rule: "corner" },
      { productSlug: "waschtisch-sets-burgbad-eqio", rule: "longest-wall" },
      { productSlug: "aufsatzschalen-kaldewei-miena", rule: "longest-wall" },
      { productSlug: "wcs-geberit-one", rule: "any-wall" },
      { productSlug: "bild-90", rule: "any-wall" },
      { productSlug: "pendelleuchte", rule: "centered", variant: "schwarz" },
    ],
  },
  {
    id: "wohnen-modern", name: "Modern", style: "modern", roomType: "wohnen", floorMaterial: "eiche-natur", wallMaterial: "farbe-weiss",
    items: [
      { productSlug: "sofa-3", rule: "longest-wall", variant: "anthrazit" },
      { productSlug: "teppich", rule: "centered" },
      { productSlug: "esstisch-160", rule: "next-to-window" },
      { productSlug: "regal", rule: "any-wall" },
      { productSlug: "pendelleuchte", rule: "centered" },
    ],
  },
  {
    id: "schlafen-natuerlich", name: "Natürlich", style: "natuerlich", roomType: "schlafen", floorMaterial: "eiche-hell", wallMaterial: "farbe-greige",
    items: [
      { productSlug: "bett-180", rule: "longest-wall", variant: "sand" },
      { productSlug: "kleiderschrank-200", rule: "any-wall", variant: "eiche" },
      { productSlug: "pflanze", rule: "corner" },
      { productSlug: "deckenleuchte", rule: "centered" },
    ],
  },
  {
    id: "kinder-abwechslungsreich", name: "Abwechslungsreich", style: "abwechslungsreich", roomType: "kinder", floorMaterial: "eiche-hell", wallMaterial: "farbe-salbei",
    items: [
      { productSlug: "bett-90", rule: "longest-wall" },
      { productSlug: "regal", rule: "any-wall" },
      { productSlug: "teppich", rule: "centered", variant: "salbei" },
      { productSlug: "deckenleuchte", rule: "centered" },
    ],
  },
  {
    id: "kueche-modern", name: "Modern", style: "modern", roomType: "kueche", floorMaterial: "fliese-anthrazit-60", wallMaterial: "farbe-weiss",
    items: [
      { productSlug: "kueche-unterschrank-60", rule: "longest-wall" },
      { productSlug: "kueche-unterschrank-60", rule: "longest-wall" },
      { productSlug: "kueche-unterschrank-60", rule: "longest-wall" },
      { productSlug: "kueche-oberschrank-60", rule: "longest-wall" },
      { productSlug: "esstisch-160", rule: "centered" },
      { productSlug: "einbauspot", rule: "centered" },
    ],
  },
];

/** Budget Rule – example matrix (VERIFY: Axtner sets real values in Frappe). Gross prices incl. installation. */
export const budgetRules: BudgetRule[] = [
  { size: "bis-8", standard: "basis", scope: "sanierung", min: 12000, max: 17000 },
  { size: "bis-8", standard: "komfort", scope: "sanierung", min: 17000, max: 24000 },
  { size: "bis-8", standard: "premium", scope: "sanierung", min: 24000, max: 34000 },
  { size: "8-15", standard: "basis", scope: "sanierung", min: 17000, max: 24000 },
  { size: "8-15", standard: "komfort", scope: "sanierung", min: 24000, max: 34000 },
  { size: "8-15", standard: "premium", scope: "sanierung", min: 34000, max: 50000 },
  { size: "ueber-15", standard: "basis", scope: "sanierung", min: 24000, max: 32000 },
  { size: "ueber-15", standard: "komfort", scope: "sanierung", min: 32000, max: 46000 },
  { size: "ueber-15", standard: "premium", scope: "sanierung", min: 46000, max: 70000 },
  { size: "bis-8", standard: "basis", scope: "neubau", min: 9000, max: 13000 },
  { size: "bis-8", standard: "komfort", scope: "neubau", min: 13000, max: 19000 },
  { size: "bis-8", standard: "premium", scope: "neubau", min: 19000, max: 28000 },
  { size: "8-15", standard: "basis", scope: "neubau", min: 13000, max: 19000 },
  { size: "8-15", standard: "komfort", scope: "neubau", min: 19000, max: 28000 },
  { size: "8-15", standard: "premium", scope: "neubau", min: 28000, max: 42000 },
  { size: "ueber-15", standard: "basis", scope: "neubau", min: 19000, max: 26000 },
  { size: "ueber-15", standard: "komfort", scope: "neubau", min: 26000, max: 38000 },
  { size: "ueber-15", standard: "premium", scope: "neubau", min: 38000, max: 58000 },
];
