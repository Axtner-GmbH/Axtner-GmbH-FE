#!/usr/bin/env node
/**
 * Converts manufacturer 3D downloads into GLB files for the planner.
 *
 *   npm run modelle            (node scripts/convert-models.mjs [sourceDir])
 *
 * Source: data/models/** (never public/ – raw downloads are not for the web).
 * Readable formats, best first: .glb .gltf .fbx .obj .3ds .stl .dae
 * Not readable: .dwg/.dxf with AutoCAD solids (3DSOLID/SURFACE), .skp, .max, .rfa – export one of the formats above
 * (manufacturer portals usually offer 3DS, FBX or OBJ next to DWG; in AutoCAD: _3DSOUT / _FBXEXPORT / _STLOUT).
 *
 * Which product a model belongs to:
 *   1. its file name, same scheme as the photos:  [Axtner_]<Gruppe>_<Nr>_<Marke>_<Modell>[_<Ausführung>].<ext>
 *   2. otherwise an entry in data/models/zuordnung.json, keyed by the file name without extension:
 *        { "ASYMMETRICDUO_800x1700x425": { "group": "Einbau-Badewannen", "brand": "Kaldewei", "model": "Asymmetric Duo",
 *          "finish": "alpinweiß", "size": [1700, 800, 425], "up": "z", "rotateY": 0 } }
 *      size (mm, W × D × H) fixes the scale; up = the file's up axis (3DS is z-up by default); rotateY turns the front.
 *
 * Output: public/models/produkte/<slug>.glb, a preview image for products without a photo, and
 * src/content/product-models.json (read by src/content/catalog-photos.ts: real dimensions + GLB per product).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ascii, parseName } from "./lib/produkt-name.mjs";

/* ───────── minimal browser shims: loaders want images, the exporter wants FileReader ───────── */
globalThis.self ??= globalThis;
globalThis.window ??= globalThis;
const fakeImage = () => ({ addEventListener() {}, removeEventListener() {}, setAttribute() {}, style: {} });
globalThis.document ??= { createElementNS: fakeImage, createElement: fakeImage };
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((r) => {
      this.result = r;
      this.onloadend?.();
      this.onload?.({ target: this });
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((r) => {
      this.result = `data:${blob.type};base64,${Buffer.from(r).toString("base64")}`;
      this.onloadend?.();
      this.onload?.({ target: this });
    });
  }
};

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const srcDir = path.resolve(root, process.argv[2] ?? "data/models");
const outDir = path.join(root, "public/models/produkte");
const imgDir = path.join(root, "public/images/produkte");
mkdirSync(outDir, { recursive: true });
mkdirSync(imgDir, { recursive: true });

const FORMATS = [".glb", ".gltf", ".fbx", ".obj", ".3ds", ".stl", ".dae"];
const CAD = [".dwg", ".dxf", ".skp", ".max", ".rfa", ".vwx", ".atlo"];
const mapping = existsSync(path.join(srcDir, "zuordnung.json")) ? JSON.parse(readFileSync(path.join(srcDir, "zuordnung.json"), "utf8")) : {};

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** File base name without 2D/TOP suffixes, so all files of one download group together. */
const keyOf = (file) => path.basename(file, path.extname(file)).replace(/-(2D|TOP)$/i, "");

async function load(file) {
  const ext = path.extname(file).toLowerCase();
  const buf = readFileSync(file);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const dir = path.dirname(file) + path.sep;
  switch (ext) {
    case ".3ds": {
      const { TDSLoader } = await import("three/examples/jsm/loaders/TDSLoader.js");
      const l = new TDSLoader();
      l.setResourcePath(dir);
      return l.parse(ab, dir);
    }
    case ".obj": {
      const { OBJLoader } = await import("three/examples/jsm/loaders/OBJLoader.js");
      return new OBJLoader().parse(buf.toString("utf8"));
    }
    case ".stl": {
      const { STLLoader } = await import("three/examples/jsm/loaders/STLLoader.js");
      return new THREE.Mesh(new STLLoader().parse(ab), new THREE.MeshStandardMaterial({ color: "#f4f2ee" }));
    }
    case ".fbx": {
      const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
      return new FBXLoader().parse(ab, dir);
    }
    case ".dae": {
      const { ColladaLoader } = await import("three/examples/jsm/loaders/ColladaLoader.js");
      return new ColladaLoader().parse(buf.toString("utf8"), dir).scene;
    }
    case ".glb":
    case ".gltf": {
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      return new Promise((res, rej) => new GLTFLoader().parse(ext === ".glb" ? ab : buf.toString("utf8"), dir, (g) => res(g.scene), rej));
    }
  }
  throw new Error(`Format ${ext} wird nicht unterstützt`);
}

/** Bakes transforms, drops textures (they are not shipped with downloads reliably), welds vertices, recomputes normals. */
function clean(obj) {
  obj.updateMatrixWorld(true);
  const out = new THREE.Group();
  obj.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    let g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    const src = Array.isArray(o.material) ? o.material[0] : o.material;
    const color = src?.color ? `#${src.color.getHexString()}` : "#f4f2ee";
    const m = new THREE.MeshStandardMaterial({ color, roughness: src?.roughness ?? 0.3, metalness: src?.metalness ?? 0, name: src?.name || "material" });
    const mesh = new THREE.Mesh(g, m);
    mesh.name = o.name || "teil";
    out.add(mesh);
  });
  return out;
}

const exportGlb = (obj) => new Promise((res, rej) => new GLTFExporter().parse(obj, (r) => res(Buffer.from(r)), rej, { binary: true }));

const groups = new Map();
for (const f of existsSync(srcDir) ? walk(srcDir) : []) {
  const ext = path.extname(f).toLowerCase();
  if (![...FORMATS, ...CAD, ".png", ".jpg"].includes(ext)) continue;
  const k = keyOf(f);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(f);
}

const results = [];
const skipped = [];
for (const [key, files] of groups) {
  const meshFile = FORMATS.map((ext) => files.find((f) => path.extname(f).toLowerCase() === ext && !/-2D$/i.test(path.basename(f, ext)))).find(Boolean);
  const meta = mapping[key];
  const parsed = parseName(key);
  if (!meshFile) {
    const cad = files.find((f) => CAD.includes(path.extname(f).toLowerCase()));
    if (cad) skipped.push(`${path.basename(cad)}: kein lesbares 3D-Format (CAD-Volumenkörper). Bitte als FBX, OBJ, 3DS oder GLB exportieren.`);
    continue;
  }
  if (!parsed && !meta) {
    skipped.push(`${path.basename(meshFile)}: unbekanntes Produkt – Dateiname nach Schema benennen oder in zuordnung.json eintragen.`);
    continue;
  }
  const info = parsed
    ? { ...parsed, ...meta }
    : { group: meta.group, nr: meta.nr ?? 0, brand: meta.brand, model: meta.model, finish: meta.finish ?? "", slug: ascii(`${meta.group}-${meta.brand}-${meta.model}`) };

  try {
    const raw = await load(meshFile);
    const obj = clean(raw);
    if (!obj.children.length) throw new Error("keine Flächen gefunden");
    const ext = path.extname(meshFile).toLowerCase();
    const up = meta?.up ?? (ext === ".3ds" || ext === ".stl" ? "z" : "y");
    if (up === "z") obj.rotation.x = -Math.PI / 2;
    if (meta?.rotateY) obj.rotation.y = (meta.rotateY * Math.PI) / 180;
    obj.updateMatrixWorld(true);
    // bake the orientation, then scale to metres
    const baked = new THREE.Group();
    obj.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.applyMatrix4(o.matrixWorld);
      baked.add(new THREE.Mesh(o.geometry, o.material));
    });
    let box = new THREE.Box3().setFromObject(baked);
    let size = box.getSize(new THREE.Vector3());
    let scale;
    if (meta?.size) scale = Math.max(...meta.size) / 1000 / Math.max(size.x, size.y, size.z);
    else {
      const max = Math.max(size.x, size.y, size.z);
      scale = max > 20 ? 0.001 : max > 2.5 ? 0.01 : 1; // mm / cm / m
    }
    const center = box.getCenter(new THREE.Vector3());
    for (const m of baked.children) {
      m.geometry.translate(-center.x, -box.min.y, -center.z);
      m.geometry.scale(scale, scale, scale);
    }
    box = new THREE.Box3().setFromObject(baked);
    size = box.getSize(new THREE.Vector3());
    const mm = [size.x, size.z, size.y].map((v) => Math.round(v * 1000));

    const glb = await exportGlb(baked);
    writeFileSync(path.join(outDir, `${info.slug}.glb`), glb);

    // preview for products without a photo: the download's rendering (not the top view)
    let image;
    const preview = files.find((f) => /\.(png|jpg)$/i.test(f) && !/-TOP\./i.test(f));
    if (preview) {
      const out = path.join(imgDir, `${info.slug}.webp`);
      await sharp(preview).flatten({ background: "#ffffff" }).trim({ background: "#ffffff", threshold: 12 }).resize(720, 720, { fit: "inside" }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" }).webp({ quality: 80 }).toFile(out);
      image = `/images/produkte/${info.slug}.webp`;
    }
    const tris = baked.children.reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);
    results.push({ slug: info.slug, group: info.group, nr: info.nr, brand: info.brand, model: info.model, finish: info.finish, glb: `/models/produkte/${info.slug}.glb`, size: mm, ...(image ? { image } : {}), source: path.relative(srcDir, meshFile).replace(/\\/g, "/") });
    console.log(`✓ ${info.slug}  ${mm.join(" × ")} mm  ${Math.round(tris).toLocaleString("de-DE")} Dreiecke  ${(glb.length / 1e6).toFixed(1)} MB`);
  } catch (e) {
    skipped.push(`${path.basename(meshFile)}: ${e.message}`);
  }
}

writeFileSync(path.join(root, "src/content/product-models.json"), JSON.stringify(results, null, 2) + "\n");
console.log(`\n${results.length} Modelle konvertiert, ${skipped.length} übersprungen.`);
for (const s of skipped) console.log(`  – ${s}`);
