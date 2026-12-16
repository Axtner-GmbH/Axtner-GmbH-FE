#!/usr/bin/env node
/**
 * Imports Axtner's product photos into the catalogue.
 *
 *   node scripts/import-product-photos.mjs [sourceDir]
 *   (npm run produkte)
 *
 * Source: one photo per product, named  <Gruppe>_<Nr>_<Marke>_<Modell>[_<Ausführung>].<ext>
 *   e.g. Waschtische_3_Geberit_Smyle-Square_weiss.jpg
 * Default source: data/produktbilder (raw supplier files; never under public/, where everything is downloadable).
 *
 * Product data: data/produktdaten.csv (semicolon-separated, UTF-8; columns Kategorie;Unterkategorie;Hersteller;Produkt;
 *   Farbe;Maße;KBN;Beschreibung;…;Artikelnr. (aus Beschreibung);3D-Quelle Hersteller;Hinweis 3D;3D-Suche dieses Produkt;…).
 *   Rows are matched to photos by Kategorie + Hersteller + Produkt (else by position within the Kategorie).
 *   Image links in the CSV are not used (no third-party images); the 3D columns go into docs/3d-modelle-quellen.md.
 *
 * More photos of one product: same file name plus _2, _3 … (Waschtische_3_Geberit_Smyle-Square_weiss_2.jpg).
 *   The CSV column "Anzahl Bilder" says how many photos a product should have; the local dev site shows an empty,
 *   labelled slot for each missing one (never in production).
 *
 * Output:
 *   public/images/produkte/<slug>.webp          cropped, white background, max 800 px
 *   public/images/produkte/textur/<slug>.webp   seamless period of the tile pattern (Fliesen), used as 3D surface;
 *                                               its real size in metres goes to textureSize (scripts/lib/tile-texture.mjs)
 *   src/content/product-photos.json             one entry per photo (read by src/content/catalog-photos.ts)
 *
 * 3D models are converted separately: npm run modelle (scripts/convert-models.mjs).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ascii, parseName } from "./lib/produkt-name.mjs";
import { writeSeamlessTile } from "./lib/tile-texture.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const candidates = [process.argv[2], "data/produktbilder"].filter(Boolean);
const srcDir = candidates.map((d) => path.resolve(root, d)).find((d) => existsSync(d));
if (!srcDir) {
  console.error(`Kein Bilderordner gefunden (gesucht: ${candidates.join(", ")}).`);
  process.exit(1);
}
const outDir = path.join(root, "public/images/produkte");
const texDir = path.join(outDir, "textur");
mkdirSync(texDir, { recursive: true });

const EXT = /\.(jpe?g|png|webp|tiff?)$/i;

/* ───────── product data (CSV) ───────── */
/** RFC-4180-style parser for ";" separated files with quoted fields. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === ";") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f.trim())) rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim())) rows.push(row);
  return rows;
}

const csvPath = ["data/produktdaten.csv", "public/Axtner_Kategorien_5_Produkte_mit_3D.csv"].map((f) => path.resolve(root, f)).find((f) => existsSync(f));
const csvRows = [];
if (csvPath) {
  const [head, ...body] = parseCsv(readFileSync(csvPath, "utf8").replace(/^\uFEFF/, ""));
  const col = (name) => head.findIndex((h) => h.trim().toLowerCase().startsWith(name.toLowerCase()));
  const C = { cat: col("Kategorie"), sub: col("Unterkategorie"), brand: col("Hersteller"), product: col("Produkt"), color: col("Farbe"), dims: col("Maße"), kbn: col("KBN"), desc: col("Beschreibung"), count: col("Anzahl Bilder"), mfr: col("Artikelnr"), src3d: col("3D-Quelle"), hint3d: col("Hinweis 3D"), search3d: col("3D-Suche") };
  const pos = new Map();
  for (const r of body) {
    const v = (k) => (C[k] >= 0 ? (r[C[k]] ?? "").trim() : "");
    const group = ascii(v("cat"));
    const n = (pos.get(group) ?? 0) + 1;
    pos.set(group, n);
    csvRows.push({ group, pos: n, key: ascii(`${v("brand")}-${v("product")}`), used: false, data: { category: v("cat"), subcategory: v("sub"), brand: v("brand"), product: v("product"), color: v("color"), dims: v("dims"), kbn: v("kbn"), description: v("desc"), imageCount: Number(v("count")) || 0, manufacturerNumber: v("mfr"), source3d: v("src3d"), hint3d: v("hint3d"), search3d: v("search3d") } });
  }
}
/** CSV row for a photo: same Kategorie + Hersteller + Produkt, else the row at the same position in the Kategorie. */
function csvFor(n) {
  const group = ascii(n.group);
  const key = ascii(`${n.brand}-${n.model}`);
  const hit = csvRows.find((r) => !r.used && r.group === group && r.key === key) ?? csvRows.find((r) => !r.used && r.group === group && r.pos === n.nr);
  if (hit) hit.used = true;
  return hit?.data;
}

/** Average colour of the non-white pixels (the product itself), or null when the product is white/too small. */
async function productColor(img) {
  const { data, info } = await img.clone().resize(32, 32, { fit: "inside" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const [pr, pg, pb] = [data[i], data[i + 1], data[i + 2]];
    if (pr + pg + pb > 700) continue; // background
    r += pr;
    g += pg;
    b += pb;
    n++;
  }
  if (n < (info.width * info.height) / 12) return null;
  const hex = (v) => Math.round(v / n).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

const fresh = (out, src) => existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs;

const all = readdirSync(srcDir).filter((f) => EXT.test(f)).sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
// extra photos: "<main file name>_<n>" where the main file exists
const bases = new Set(all.map((f) => f.replace(EXT, "")));
const extras = new Map();
const files = all.filter((f) => {
  const m = f.replace(EXT, "").match(/^(.*)_(\d{1,2})$/);
  if (!m || !bases.has(m[1])) return true;
  if (!extras.has(m[1])) extras.set(m[1], []);
  extras.get(m[1]).push({ file: f, n: Number(m[2]) });
  return false;
});
/** Same treatment as the main photo: white background, trimmed, max 800 px. */
async function convert(src, out) {
  if (fresh(out, src)) return false;
  const buf = await sharp(src, { failOn: "none" }).flatten({ background: "#ffffff" }).trim({ background: "#ffffff", threshold: 12 }).toBuffer();
  await sharp(buf).resize(720, 720, { fit: "inside", withoutEnlargement: true }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" }).webp({ quality: 80 }).toFile(out);
  return true;
}
// texture sizes from the last run (a texture is only rebuilt when its photo changed)
const photosJson = path.join(root, "src/content/product-photos.json");
const previous = new Map(existsSync(photosJson) ? JSON.parse(readFileSync(photosJson, "utf8")).map((e) => [e.slug, e]) : []);
const used = new Set();
const entries = [];
let converted = 0;

for (const file of files) {
  const base = file.replace(EXT, "");
  const n = parseName(base);
  if (!n) {
    console.warn(`Übersprungen (Name passt nicht zum Schema Gruppe_Nr_Marke_Modell_Ausführung): ${file}`);
    continue;
  }
  const data = csvFor(n);
  const { group, nr } = n;
  // CSV spelling wins for display ("Empora 2.0", "Villeroy & Boch", "weiß / lackiert hochglänzend")
  const brand = data?.brand || n.brand;
  const model = data?.product || n.model;
  const finish = data?.color || n.finish;
  let slug = n.slug;
  if (used.has(slug)) slug = ascii(`${slug}-${finish || nr}`);
  for (let i = 2; used.has(slug); i++) slug = `${slug}-${i}`;
  used.add(slug);

  const src = path.join(srcDir, file);
  const out = path.join(outDir, `${slug}.webp`);
  const tex = path.join(texDir, `${slug}.webp`);
  const isTile = group === "Fliesen";

  const flat = sharp(src, { failOn: "none" }).flatten({ background: "#ffffff" });
  const trimmed = sharp(await flat.clone().trim({ background: "#ffffff", threshold: 12 }).toBuffer());
  if (!fresh(out, src)) {
    await trimmed
      .clone()
      .resize(720, 720, { fit: "inside", withoutEnlargement: true })
      .extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" })
      .webp({ quality: 80 })
      .toFile(out);
    converted++;
  }
  let textureSize = isTile ? previous.get(slug)?.textureSize : undefined;
  if (isTile && (!fresh(tex, src) || !textureSize)) {
    textureSize = (await writeSeamlessTile(await trimmed.clone().png().toBuffer(), data?.dims, tex)).size;
  }

  const gallery = [];
  for (const x of (extras.get(base) ?? []).sort((a, b) => a.n - b.n)) {
    const name = `${slug}-${x.n}.webp`;
    if (await convert(path.join(srcDir, x.file), path.join(outDir, name))) converted++;
    gallery.push(`/images/produkte/${name}`);
  }

  entries.push({
    slug,
    group,
    nr: Number(nr) || 0,
    brand,
    model,
    finish,
    image: `/images/produkte/${slug}.webp`,
    color: await productColor(trimmed),
    ...(isTile ? { texture: `/images/produkte/textur/${slug}.webp`, textureSize } : {}),
    source: file,
    ...(gallery.length ? { gallery } : {}),
    ...(data ? { data } : {}),
  });
}

writeFileSync(photosJson, JSON.stringify(entries, null, 2) + "\n");
console.log(`${entries.length} Produkte aus ${path.relative(root, srcDir)} · ${converted} Bilder neu konvertiert.`);
if (csvPath) {
  const unmatched = csvRows.filter((r) => !r.used);
  console.log(`Produktdaten: ${entries.filter((e) => e.data).length} von ${entries.length} Produkten mit Daten aus ${path.relative(root, csvPath)}.`);
  for (const r of unmatched) console.log(`  – ohne Foto: ${r.data.category} · ${r.data.brand} ${r.data.product}`);
  for (const e of entries.filter((x) => !x.data)) console.log(`  – ohne Daten: ${e.source}`);

  // internal worklist: where to get each product's 3D model (not published)
  const lines = [
    "# 3D-Modelle: Quellen je Produkt",
    "",
    "Erzeugt von `npm run produkte` aus data/produktdaten.csv. Für den Planer werden 3D-Dateien als **FBX, OBJ, 3DS oder GLB** gebraucht (DWG mit AutoCAD-Volumenkörpern ist nicht lesbar). Datei nach dem Foto benennen, in `data/models/` legen, dann `npm run modelle`.",
    "",
    "| Produkt | Dateiname für das Modell | Herstellerportal | Hinweis |",
    "|---|---|---|---|",
    ...entries.map((e) => {
      const d = e.data ?? {};
      const base = e.source.replace(EXT, "");
      const portal = d.source3d ? `[Portal](${d.source3d})` : d.search3d ? `[Suche](${d.search3d})` : "";
      return `| ${e.brand} ${e.model} (${e.group}) | \`${base}.fbx\` | ${portal} | ${(d.hint3d ?? "").replace(/\|/g, "/")} |`;
    }),
    "",
  ];
  writeFileSync(path.join(root, "docs/3d-modelle-quellen.md"), lines.join("\n"));
}
