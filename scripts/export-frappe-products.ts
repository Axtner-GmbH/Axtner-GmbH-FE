/**
 * Exports the product catalogue (src/content/catalog.ts) for Frappe, with its photos and 3D models.
 *   npx tsx scripts/export-frappe-products.ts
 * Output: backend/axtner_web/axtner_web/seed/products.json and seed/files/produkte/* (photos, .glb),
 * loaded by axtner_web.setup.import_products.run, which uploads the files into Frappe.
 */
import { copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { products } from "../src/content/catalog";

const SEED = join(process.cwd(), "backend", "axtner_web", "axtner_web", "seed");
const FILES = join(SEED, "files", "produkte");
rmSync(FILES, { recursive: true, force: true });
mkdirSync(FILES, { recursive: true });

/** Copy a file below /public into the seed folder; returns its name there, or undefined if it is missing. */
const take = (publicPath?: string) => {
  if (!publicPath || !publicPath.startsWith("/")) return undefined;
  const src = join(process.cwd(), "public", publicPath);
  if (!existsSync(src)) {
    console.warn(`fehlt: ${publicPath}`);
    return undefined;
  }
  copyFileSync(src, join(FILES, basename(src)));
  return basename(src);
};

const docs = products.map((p) => ({
  slug: p.slug,
  product_name: p.name,
  sku: p.sku,
  brand: p.brand,
  category: p.category,
  product_type: p.productType,
  price: p.price,
  description: p.description,
  features: p.features?.join("\n"),
  manufacturer_number: p.manufacturerNumber,
  manufacturer_dims: p.manufacturerDims,
  has_product_data: p.hasProductData ? 1 : 0,
  room_types: p.roomTypes.join(","),
  styles: p.styles.join(","),
  width: p.width,
  depth: p.depth,
  height: p.height,
  elevation: p.elevation,
  clearance: p.clearance,
  approx_dimensions: p.approxDimensions ? 1 : 0,
  mount: p.mount,
  shape: p.shape,
  light_lumen: p.light?.lumen,
  light_kelvin: p.light?.kelvin,
  placeholder: p.placeholder ? 1 : 0,
  hidden: p.hidden ? 1 : 0,
  show_on_website: 1,
  image_alt: p.image?.alt,
  variants: p.variants.map((v) => ({ variant_id: v.id, label: v.label, color: v.color })),
  // files below seed/files/produkte, uploaded by the importer
  _files: {
    image: take(p.image?.src),
    glb: take(p.glb),
    gallery: (p.gallery ?? []).map((g) => ({ file: take(g.src), alt: g.alt })).filter((g) => g.file),
  },
}));
writeFileSync(join(SEED, "products.json"), JSON.stringify({ doctype: "Axtner Product", key: "slug", docs }, null, 1) + "\n");
console.log(`products ${docs.length}, Bilder ${docs.filter((d) => d._files.image).length}, Modelle ${docs.filter((d) => d._files.glb).length}`);
