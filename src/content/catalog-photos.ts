import type { CatalogCategory, MountType, PlannerMaterial, PrimitiveShape, Product, RoomType } from "@/lib/data/types";
import { genauerName } from "./catalog-namen";
import models from "./product-models.json";
import photos from "./product-photos.json";

/**
 * Catalogue built from Axtner's product photos (scripts/import-product-photos.mjs → product-photos.json).
 * Each photo group gets a catalogue category, a procedural 3D shape and typical dimensions. The dimensions are
 * typical values for the group (approxDimensions), not manufacturer data, and prices are on request (0) until the
 * GC import supplies real ones. A converted manufacturer model (scripts/convert-models.mjs → product-models.json)
 * replaces the procedural shape and brings the real dimensions; a model without a photo becomes its own product.
 */

type CsvData = { category: string; subcategory: string; brand: string; product: string; color: string; dims: string; kbn: string; description: string; manufacturerNumber: string; imageCount?: number };
type Photo = { slug: string; group: string; nr: number; brand: string; model: string; finish: string; image: string; color: string | null; texture?: string; textureSize?: [number, number]; gallery?: string[]; source?: string; data?: CsvData };
type Model = { slug: string; group: string; nr: number; brand: string; model: string; finish: string; glb: string; size: number[]; image?: string };

/** Model for a photo: same group + number (file names share the scheme), or the same slug. */
const modelFor = (p: Photo) => (models as Model[]).find((m) => (m.group === p.group && m.nr === p.nr && m.nr > 0) || m.slug === p.slug);

type Group = {
  /** Singular product name used in the product title */
  label: string;
  /** Plural, for the product type filter */
  plural?: string;
  /** Which dimensions the product data may set (default all); a wall-hung vanity keeps its floor-to-top height */
  dims?: ("w" | "d" | "h")[];
  category: CatalogCategory;
  shape: PrimitiveShape;
  /** width × depth × height in mm */
  size: [number, number, number];
  mount: MountType;
  elevation?: number;
  clearance?: number;
  rooms?: RoomType[];
};

const BAD: RoomType[] = ["bad"];
const BAD_WC: RoomType[] = ["bad", "wc"];

const tapDeck = (label: string, h = 180): Group => ({ label, category: "armatur", shape: "tap", size: [160, 180, h], mount: "wall", elevation: 850, rooms: BAD_WC });
const tapWall = (label: string, elevation: number): Group => ({ label, category: "armatur", shape: "tap-wall", size: [260, 130, 140], mount: "wall", elevation, rooms: BAD });
const accessory = (label: string, size: [number, number, number], elevation: number, rooms = BAD): Group => ({ label, category: "accessoire", shape: "accessory", size, mount: "wall", elevation, rooms });

export const GROUPS: Record<string, Group> = {
  // Armaturen
  "3-Loch-Waschtischarmaturen": tapDeck("3-Loch-Waschtischarmatur"),
  Waschtischarmaturen: tapDeck("Waschtischarmatur"),
  "seitenbediente-Waschtischarmaturen": tapDeck("Waschtischarmatur seitenbedient"),
  "erhoehte-Waschtischarmaturen": tapDeck("Waschtischarmatur erhöht", 300),
  "Wand-Waschtischarmaturen": tapWall("Wand-Waschtischarmatur", 1000),
  Duscharmaturen: tapWall("Duscharmatur", 1100),
  // the product data gives the shower head size for these, not the fitting's
  "Duscharmaturen-fuer-1-Verbraucher": { ...tapWall("Duscharmatur für 1 Verbraucher", 1100), dims: [] },
  "Duscharmaturen-fuer-2-Verbraucher": tapWall("Duscharmatur für 2 Verbraucher", 1100),
  Duschthermostate: tapWall("Duschthermostat", 1100),
  Duschsysteme: { label: "Duschsystem", category: "armatur", shape: "shower-column", size: [300, 450, 1250], mount: "wall", elevation: 900, rooms: BAD, dims: [] },
  Wannenarmaturen: tapWall("Wannenarmatur", 700),
  "Wannenarmaturen-fuer-2-Verbraucher": tapWall("Wannenarmatur für 2 Verbraucher", 700),
  Wannenthermostate: tapWall("Wannenthermostat", 700),
  Wannenrandarmaturen: { label: "Wannenrandarmatur", category: "armatur", shape: "tap", size: [300, 160, 160], mount: "wall", elevation: 580, rooms: BAD },
  "freistehende-Wannenarmaturen": { label: "Wannenarmatur freistehend", category: "armatur", shape: "tap-floor", size: [220, 300, 1050], mount: "floor", rooms: BAD },
  // Badewannen
  "Einbau-Badewannen": { label: "Einbau-Badewanne", plural: "Einbau-Badewannen", category: "badewanne", shape: "bathtub", size: [1700, 750, 580], mount: "floor", clearance: 700, rooms: BAD },
  "Vorwand-Badewannen": { label: "Vorwand-Badewanne", category: "badewanne", shape: "bathtub", size: [1800, 800, 580], mount: "floor", clearance: 700, rooms: BAD },
  "Eck-Badewannen": { label: "Eck-Badewanne", category: "badewanne", shape: "bathtub", size: [1750, 800, 500], mount: "corner", clearance: 700, rooms: BAD },
  "freistehende-Badewannen": { label: "Freistehende Badewanne", category: "badewanne", shape: "bathtub-freestanding", size: [1700, 800, 600], mount: "floor", clearance: 700, rooms: BAD },
  // Duschen
  Duschwannen: { label: "Duschwanne", category: "dusche", shape: "shower-tray", size: [1200, 900, 40], mount: "corner", clearance: 700, rooms: BAD },
  "Duschabtrennungen-Ecke": { label: "Eck-Duschabtrennung", category: "dusche", shape: "shower", size: [900, 900, 2000], mount: "corner", clearance: 700, rooms: BAD },
  "Duschabtrennungen-Walk-In": { label: "Walk-In-Duschwand", category: "dusche", shape: "shower", size: [1200, 900, 2000], mount: "corner", clearance: 800, rooms: BAD },
  // Waschtische & Möbel
  Waschtische: { label: "Waschtisch", category: "waschtisch", shape: "basin", size: [600, 470, 170], mount: "wall", elevation: 680, clearance: 550, rooms: BAD_WC },
  Aufsatzschalen: { label: "Aufsatzschale", category: "waschtisch", shape: "basin", size: [500, 400, 150], mount: "wall", elevation: 850, clearance: 550, rooms: BAD_WC },
  "Waschtisch-Sets": { label: "Waschtisch-Set", category: "waschtisch", shape: "vanity", size: [1000, 480, 850], mount: "wall", elevation: 0, clearance: 550, rooms: BAD, dims: ["w", "d"] },
  "Waschtischunterschraenke-mit-Aufsatzschale": { label: "Waschtischunterschrank mit Aufsatzschale", category: "waschtisch", shape: "vanity", size: [800, 480, 850], mount: "wall", elevation: 0, clearance: 550, rooms: BAD, dims: ["w", "d"] },
  "Halbhoher-Schrank": { label: "Halbhoher Schrank", category: "badmoebel", shape: "cabinet", size: [400, 350, 900], mount: "floor", rooms: BAD },
  Hochschrank: { label: "Hochschrank", category: "badmoebel", shape: "cabinet", size: [400, 350, 1700], mount: "floor", rooms: BAD },
  // Spiegel
  Spiegel: { label: "Spiegel", category: "spiegel", shape: "mirror", size: [800, 30, 700], mount: "wall", elevation: 1100, rooms: BAD_WC },
  Spiegelschraenke: { label: "Spiegelschrank", category: "spiegel", shape: "mirror", size: [900, 150, 700], mount: "wall", elevation: 1100, rooms: BAD },
  Kosmetikspiegel: { label: "Kosmetikspiegel", category: "spiegel", shape: "mirror", size: [250, 40, 250], mount: "wall", elevation: 1350, rooms: BAD },
  // WC
  WCs: { label: "WC", category: "wc", shape: "toilet", size: [370, 540, 400], mount: "wall", elevation: 0, clearance: 600, rooms: BAD_WC },
  "Dusch-WCs": { label: "Dusch-WC", category: "wc", shape: "toilet", size: [390, 580, 420], mount: "wall", elevation: 0, clearance: 600, rooms: BAD_WC },
  "WC-Sitze": accessory("WC-Sitz", [360, 440, 60], 400, BAD_WC),
  Betaetigungsplatten: { label: "Betätigungsplatte", category: "wc", shape: "flush-plate", size: [246, 12, 164], mount: "wall", elevation: 1000, rooms: BAD_WC },
  // Heizkörper
  Badheizkoerper: { label: "Badheizkörper", category: "heizkoerper", shape: "radiator", size: [600, 80, 1200], mount: "wall", elevation: 200, rooms: BAD_WC },
  // Accessoires
  "Accessoires-Dusche": accessory("Duschablage", [300, 120, 60], 1200),
  "Accessoires-Dusche-barrierefrei": accessory("Haltegriff Dusche", [600, 90, 60], 850),
  "Accessoires-Waschbecken": accessory("Waschtisch-Accessoire", [400, 110, 60], 1050),
  "Accessoires-WC": accessory("WC-Accessoire", [180, 110, 120], 700, BAD_WC),
  "Accessoires-WC-barrierefrei": accessory("Stützklappgriff WC", [700, 90, 120], 750, BAD_WC),
  "Accessoires-WC-Modul": accessory("WC-Modul", [160, 140, 600], 300, BAD_WC),
};

const COLORS: [RegExp, string, string][] = [
  [/schwarz|black|nero/i, "#1b1a18", "Schwarz"],
  [/bronze/i, "#8a6a45", "Bronze"],
  [/edelstahl|steel/i, "#a9a8a4", "Edelstahl"],
  [/chrom|cromo|verchromt|\bcr\b/i, "#e6e8ea", "Chrom"],
  [/silber|aluminium/i, "#d8dadc", "Silber"],
  [/weiss|weiß|white|bianco|alpin|optiwhite/i, "#f6f4f0", "Weiß"],
];

function variantOf(p: Photo, group: Group) {
  const hit = COLORS.find(([re]) => re.test(p.finish));
  // Furniture and tiles take their colour from the photo; sanitary ceramics and fittings from the finish name.
  const fromPhoto = (group.category === "badmoebel" || group.shape === "vanity") && p.color;
  const color = fromPhoto ? p.color! : (hit?.[1] ?? p.color ?? "#f4f2ee");
  return { id: p.finish ? p.finish.toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-") : "standard", label: p.finish || hit?.[2] || "Standard", color };
}

const ALL_STYLES: Product["styles"] = ["modern", "natuerlich", "klassisch", "abwechslungsreich"];

/**
 * The product data states dimensions in no fixed order ("165x600x470 mm" = H × B × T, "1800x800 mm" = B × T,
 * "2000x1200 mm" = H × B, shower systems give only the head). Each number is assigned to the planner dimension it
 * fits best, compared with the group's typical size; a value more than 3× off is ignored (it describes a part).
 */
function fitDims(text: string | undefined, typical: [number, number, number], allowed: ("w" | "d" | "h")[] = ["w", "d", "h"]) {
  const vals = (text ?? "")
    .replace(/,/g, ".")
    .match(/\d+(\.\d+)?/g)
    ?.map(Number)
    .filter((v) => v > 0);
  if (!vals || vals.length < 2 || vals.length > 3) return null;
  const dims = (["w", "d", "h"] as const).map((k, i) => (allowed.includes(k) ? i : -1)).filter((i) => i >= 0);
  // greedy: best-fitting (value, dimension) pairs first, each value and dimension used once
  const pairs = vals.flatMap((v, vi) => dims.map((di) => ({ vi, di, cost: Math.abs(Math.log(v / typical[di])) }))).sort((a, b) => a.cost - b.cost);
  const out = [...typical] as [number, number, number];
  const usedV = new Set<number>();
  const usedD = new Set<number>();
  for (const p of pairs) {
    if (p.cost > Math.log(3) || usedV.has(p.vi) || usedD.has(p.di)) continue;
    out[p.di] = Math.round(vals[p.vi]);
    usedV.add(p.vi);
    usedD.add(p.di);
  }
  return usedD.size ? { size: out, complete: usedD.size === 3 } : null;
}

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Satz 1 / Satz 2 / …" → short description (first part) and feature lines. */
function splitDescription(text: string | undefined) {
  const parts = (text ?? "")
    .split(/\s+\/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { lead: parts[0] ?? "", features: [...new Set(parts)] };
}

export function photoProducts(categoryLabels: Record<CatalogCategory, string>): Product[] {
  const withPhoto = new Set<string>();
  const fromPhotos = (photos as Photo[]).map((p) => {
    const m = modelFor(p);
    if (m) withPhoto.add(m.slug);
    return { ...p, glb: m?.glb, realSize: m?.size };
  });
  // models without a matching photo: use the download's preview rendering
  const modelOnly = (models as Model[])
    .filter((m) => !withPhoto.has(m.slug))
    .map((m) => ({ slug: m.slug, group: m.group, nr: m.nr, brand: m.brand, model: m.model, finish: m.finish, image: m.image ?? "", color: null, glb: m.glb, realSize: m.size }));

  return [...fromPhotos, ...modelOnly].flatMap((p): Product[] => {
    const g = GROUPS[p.group];
    if (!g) return [];
    const real = p.realSize?.length === 3 ? (p.realSize as [number, number, number]) : null;
    const data = "data" in p ? (p.data as CsvData | undefined) : undefined;
    const fitted = real ? null : fitDims(data?.dims, g.size, g.dims);
    const [width, depth, height] = real ?? fitted?.size ?? g.size;
    const text = splitDescription(data?.description);
    const name = genauerName(`${g.label} ${p.brand} ${p.model}`, data?.description ?? "");
    return [
      {
        slug: p.slug,
        sku: data?.kbn ?? "",
        name,
        brand: p.brand,
        category: g.category,
        categoryLabel: categoryLabels[g.category],
        roomTypes: g.rooms ?? BAD,
        styles: ALL_STYLES,
        price: 0,
        description: text.lead
          ? text.lead
          : real
          ? `${g.label} der Serie ${p.model} von ${p.brand}${p.finish ? `, Ausführung ${p.finish}` : ""}. Im 3D-Planer sehen Sie das Originalmodell des Herstellers in Originalmaßen; Varianten und Preis nennen wir Ihnen im Angebot.`
          : `${g.label} der Serie ${p.model} von ${p.brand}${p.finish ? `, Ausführung ${p.finish}` : ""}. Die Maße im Planer sind Richtwerte für diese Produktgruppe; genaue Maße, Varianten und Preis nennen wir Ihnen im Angebot.`,
        width,
        depth,
        height,
        mount: g.mount,
        elevation: g.elevation,
        shape: g.shape,
        variants: [variantOf(p, g)],
        clearance: g.clearance,
        placeholder: false,
        approxDimensions: real || fitted?.complete ? undefined : true,
        productType: upperFirst(data?.category || g.plural || g.label),
        features: text.features.length > 1 ? text.features.slice(1) : undefined,
        manufacturerDims: data?.dims || undefined,
        manufacturerNumber: data?.manufacturerNumber || undefined,
        hasProductData: Boolean(data?.description),
        glb: p.glb,
        image: p.image ? { src: p.image, alt: `${name}${p.finish ? ` in ${p.finish}` : ""}` } : undefined,
        gallery: "gallery" in p && p.gallery?.length ? p.gallery.map((src, i) => ({ src, alt: `${name}, Ansicht ${i + 2}` })) : undefined,
      },
    ];
  });
}

/**
 * File names still missing for a product: the CSV ("Anzahl Bilder") expects more photos than exist.
 * Used only by the local dev site to show labelled empty slots – the names never reach production pages.
 */
export function missingPhotos(slug: string): string[] {
  const p = (photos as Photo[]).find((x) => x.slug === slug);
  if (!p?.source) return [];
  const have = 1 + (p.gallery?.length ?? 0);
  const want = p.data?.imageCount ?? 1;
  const base = p.source.replace(/\.[^.]+$/, "");
  return Array.from({ length: Math.max(0, want - have) }, (_, i) => `${base}_${have + i + 1}.jpg`);
}

/** Tiles (group "Fliesen") become wall/floor materials with the photo as repeating texture. */
export const photoMaterials: PlannerMaterial[] = (photos as Photo[])
  .filter((p) => p.group === "Fliesen" && p.texture)
  .map((p) => ({
    id: p.slug,
    name: `${p.brand} ${p.model}${p.finish ? ` ${p.finish}` : ""}`,
    brand: p.brand,
    type: "tile" as const,
    color: p.color ?? "#e8e4dc",
    roughness: /glossy|glänzend/i.test(p.finish) ? 0.15 : 0.45,
    tileSize: [0.3, 0.3] as [number, number],
    pricePerM2: 0,
    texture: p.texture,
    // the texture is one exact repeat of the sheet's pattern; without a measured size assume a 30 × 30 cm sheet
    textureSize: p.textureSize ?? ([0.3, 0.3] as [number, number]),
    image: p.image,
  }));
