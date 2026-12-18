import "server-only";
import { categoryLabels } from "@/content/catalog";
import { genauerName } from "@/content/catalog-namen";
import { frappeGet } from "@/lib/frappe";
import { isFixedPath } from "@/lib/fixed-pages";
import { articleSchema, authorSchema, clusterSchema } from "../content-schema";
import type { CatalogCategory, JobOpening, NewsArticle, PlannerMaterial, Product, ProductFilters, StylePackage } from "../types";
import { matchesFilters } from "./mock";
import { z } from "zod";
import { LAY_PATTERNS, PATTERN_LABELS, type TileLook, type TileShape } from "@/lib/tiles/layout";

/**
 * Frappe adapter (app axtner_web): news, jobs, Ratgeber, products and the planner catalogue. Same functions as ./mock, but async:
 * the reverse of scripts/export-frappe-seed.ts. All other content is part of the website (see src/lib/data/index.ts).
 * Active when FRAPPE_URL is set (see src/lib/data/index.ts).
 */

type Row = Record<string, unknown>;
type Doc = Row & { [k: string]: unknown };

/** Frappe sends null or "" for empty fields; the frontend types use "missing". Block content (blocks/body) is kept as stored. */
function noNulls<T>(v: T): T {
  if (Array.isArray(v)) return v.map(noNulls) as T;
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.entries(v)
        .filter(([, x]) => x !== null && x !== undefined && x !== "")
        .map(([k, x]) => [k, k === "blocks" || k === "body" ? x : noNulls(x)]),
    ) as T;
  return v;
}
/** Parses with a zod object schema; an empty Frappe value becomes whatever that field accepts: null, missing or "". */
function fit<S extends z.ZodObject>(schema: S, raw: Record<string, unknown>): z.infer<S> {
  const out: Record<string, unknown> = {};
  for (const [k, field] of Object.entries(schema.shape) as [string, z.ZodType][]) {
    const v = raw[k];
    if (v === null || v === undefined || v === "") {
      if (field.safeParse(v ?? null).success) out[k] = v ?? null;
      else if (field.safeParse(undefined).success) continue;
      else if (field.safeParse("").success) out[k] = "";
      else out[k] = v;
    } else out[k] = v;
  }
  return schema.parse(out);
}
/** A public file uploaded in Frappe ("/files/x.jpg") → same-origin URL of the website's file proxy (src/app/frappe-files). */
const fileUrl = (v: unknown) => (typeof v === "string" && v.startsWith("/files/") ? `/frappe-files/${v.slice("/files/".length)}` : undefined);
const str = (v: unknown) => (typeof v === "string" && v !== "" ? v : undefined);
const num = (v: unknown) => (typeof v === "number" ? v : v == null || v === "" ? undefined : Number(v));
const bool = (v: unknown) => v === 1 || v === true || v === "1";
const lines = (v: unknown) =>
  typeof v === "string"
    ? v
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
const csv = (v: unknown) =>
  typeof v === "string"
    ? v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : Array.isArray(v)
      ? (v as string[])
      : [];
const rows = (v: unknown) => (Array.isArray(v) ? (v as Row[]) : []);
const parse = <T>(v: unknown, fallback: T): T => {
  if (typeof v !== "string") return (v as T) ?? fallback;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
};

/* ───────── news + jobs ───────── */
function toNews(n: Doc): NewsArticle {
  return noNulls({
    slug: String(n.slug),
    title: String(n.title),
    seoTitle: str(n.seo_title),
    cardTitle: String(n.card_title ?? n.title),
    h1: String(n.h1 ?? n.title),
    description: String(n.description ?? ""),
    excerpt: String(n.excerpt ?? ""),
    publishedOn: String(n.published_on ?? ""),
    category: n.category as NewsArticle["category"],
    brand: str(n.brand),
    cover: { src: fileUrl(n.cover) ?? String(n.cover_src ?? ""), alt: String(n.cover_alt ?? "") },
    body: (n.body as NewsArticle["body"]) ?? [],
    manufacturerLinks: rows(n.manufacturer_links).map((l) => ({ label: String(l.label), href: String(l.href) })),
  }) as NewsArticle;
}

export async function getNews(page: number, pageSize: number) {
  const list = await frappeGet<{ items: Doc[]; total: number }>("get_news", { page: 1, page_size: 50 });
  // one broken or half-finished article must not take the whole list down
  const all = await Promise.all((list?.items ?? []).map((i) => getNewsArticle(String(i.slug)).catch(() => null)));
  const items = all.filter((n): n is NewsArticle => Boolean(n)).sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length };
}

export async function getNewsArticle(slug: string) {
  const n = await frappeGet<Doc>("get_news_article", { slug });
  if (!n) return null;
  const news = toNews(n);
  return news.cover.src && news.body.length ? news : null;
}

export async function getJobs(): Promise<JobOpening[]> {
  return ((await frappeGet<Doc[]>("get_jobs")) ?? []).map((j) => ({
    slug: String(j.slug),
    title: String(j.title),
    description: String(j.description ?? ""),
    intro: String(j.intro ?? ""),
    tasks: lines(j.tasks),
    profile: lines(j.profile),
    benefits: lines(j.benefits),
    employmentType: (j.employment_type as JobOpening["employmentType"]) ?? "FULL_TIME",
    datePosted: String(j.date_posted ?? ""),
  }));
}

export async function getJob(slug: string) {
  return (await getJobs()).find((j) => j.slug === slug) ?? null;
}

/* ───────── catalogue + planner ───────── */
function toProduct(p: Doc): Product {
  const category = p.category as CatalogCategory;
  const name = genauerName(String(p.product_name), String(p.description ?? ""));
  return noNulls({
    slug: String(p.slug),
    sku: String(p.sku ?? ""),
    name,
    brand: String(p.brand ?? ""),
    category,
    categoryLabel: categoryLabels[category] ?? String(category),
    roomTypes: csv(p.room_types),
    styles: csv(p.styles),
    price: num(p.price) ?? 0,
    description: String(p.description ?? ""),
    width: num(p.width) ?? 0,
    depth: num(p.depth) ?? 0,
    height: num(p.height) ?? 0,
    mount: p.mount,
    elevation: num(p.elevation) || undefined,
    shape: p.shape,
    variants: rows(p.variants).map((v) => ({ id: String(v.variant_id), label: String(v.label), color: String(v.color) })),
    clearance: num(p.clearance) || undefined,
    light: p.light_lumen ? { lumen: num(p.light_lumen) ?? 0, kelvin: num(p.light_kelvin) ?? 3000 } : undefined,
    placeholder: bool(p.placeholder),
    glb: fileUrl(p.glb) ?? str(p.glb),
    image: str(p.image) ? { src: fileUrl(p.image) ?? String(p.image), alt: (str(p.image_alt) ?? name).replace(String(p.product_name), name) } : undefined,
    gallery: rows(p.gallery).length
      ? rows(p.gallery).map((g, i) => ({ src: fileUrl(g.image) ?? String(g.image), alt: (str(g.alt) ?? `${name}, Ansicht ${i + 2}`).replace(String(p.product_name), name) }))
      : undefined,
    approxDimensions: bool(p.approx_dimensions) || undefined,
    hidden: bool(p.hidden) || undefined,
    productType: str(p.product_type),
    features: Array.isArray(p.features) && p.features.length ? p.features.map(String) : undefined,
    manufacturerDims: str(p.manufacturer_dims),
    manufacturerNumber: str(p.manufacturer_number),
    hasProductData: bool(p.has_product_data) || undefined,
    // missing until the server sends it
    updatedOn: str(p.modified)?.slice(0, 10),
  }) as Product;
}

async function allProducts() {
  const list = await frappeGet<Doc[]>("get_products");
  // no list (404, empty answer) is an error: the data layer then falls back for minutes instead of caching an empty catalogue for hours
  if (!Array.isArray(list)) throw new Error("get_products: keine Produktliste erhalten");
  return list.map(toProduct);
}

export async function getProducts(filters: ProductFilters) {
  return (await allProducts()).filter((p) => matchesFilters(p, filters));
}

export async function getProduct(slug: string) {
  const p = await frappeGet<Doc>("get_product", { slug });
  return p ? toProduct(p) : null;
}

/* labels of the Select fields in Frappe (backend/tools/doctypes.mjs) → keys of src/lib/tiles/layout.ts */
const SHAPE_OF: Record<string, TileShape> = { Rechteck: "rechteck", Sechseck: "sechseck", Achteck: "achteck", Raute: "raute", Fischschuppe: "schuppe", "Umriss aus dem Foto": "umriss" };

function toLook(m: Doc): TileLook | undefined {
  const label = str(m.tile_shape);
  if (!label) return undefined;
  const photo = fileUrl(m.tile_photo);
  const joint = num(m.joint_mm) ? num(m.joint_mm)! / 1000 : undefined;
  if (label === "Ganze Musterfläche") return photo ? { shape: "flaeche", photo } : undefined;
  if (label === "Mehrere Teile") {
    const parts = rows(m.parts)
      .map((p) => ({
        shape: SHAPE_OF[String(p.shape)] ?? "rechteck",
        width: num(p.part_width) ?? 0,
        height: num(p.part_height) ?? 0,
        x: num(p.pos_x) ?? 0,
        y: num(p.pos_y) ?? 0,
        rotation: num(p.rotation) || undefined,
        photo: fileUrl(p.photo),
        color: str(p.color),
      }))
      .filter((p) => p.width > 0 && p.height > 0);
    const repeat: [number, number] = [num(m.tile_width) ?? 0, num(m.tile_height) ?? 0];
    return parts.length && repeat[0] > 0 && repeat[1] > 0 ? { shape: "teile", parts, repeat, joint } : undefined;
  }
  const shape = SHAPE_OF[label] ?? "rechteck";
  // an outline without its photo would be a guess: show plain tiles instead
  if (shape === "umriss" && !photo) return undefined;
  const ticked = LAY_PATTERNS.filter((p) => bool(m[`pattern_${p}`]));
  const first = LAY_PATTERNS.find((p) => PATTERN_LABELS[p] === m.default_pattern);
  const patterns = first ? [first, ...ticked.filter((p) => p !== first)] : ticked;
  return { shape, photo, joint, fit: shape === "umriss" ? toFit(m.outline_fit) : undefined, patterns: patterns.length ? patterns : undefined };
}

const fitSchema = z.object({ a: z.number().positive(), c: z.number().positive(), p: z.number().int().min(0), q: z.number().int().min(1).max(8), second: z.tuple([z.number(), z.number()]).optional(), coverage: z.number() });
const toFit = (v: unknown) => fitSchema.safeParse(parse<unknown>(v, null)).data;

export async function getPlannerCatalog() {
  const c = await frappeGet<{ products: Doc[]; materials: Doc[]; stylePackages: Doc[] }>("get_planner_catalog");
  if (!c || !Array.isArray(c.products)) throw new Error("get_planner_catalog: kein Katalog erhalten");
  const materials: PlannerMaterial[] = (c?.materials ?? []).map(
    (m) =>
      noNulls({
        id: String(m.material_id),
        name: String(m.material_name),
        type: m.material_type as PlannerMaterial["type"],
        color: String(m.color),
        accent: str(m.accent),
        roughness: num(m.roughness) || 0.5,
        metalness: num(m.metalness) || undefined,
        tileSize: m.tile_width && m.tile_height ? ([num(m.tile_width), num(m.tile_height)] as [number, number]) : undefined,
        pricePerM2: num(m.price_per_m2) ?? 0,
        image: fileUrl(m.image),
        look: toLook(m),
        // the field is missing until the server has the new version
        hidden: m.show_in_planner === 0 || undefined,
      }) as PlannerMaterial,
  );
  const stylePackages: StylePackage[] = (c?.stylePackages ?? []).map(
    (s) =>
      noNulls({
        id: String(s.package_id),
        name: String(s.package_name),
        style: s.style,
        roomType: s.room_type,
        floorMaterial: String(s.floor_material ?? ""),
        wallMaterial: String(s.wall_material ?? ""),
        items: rows(s.items).map((i) => ({ productSlug: String(i.product), rule: i.rule, variant: str(i.variant) })),
      }) as StylePackage,
  );
  return { products: (c?.products ?? []).map(toProduct), materials, stylePackages };
}

/* ───────── Ratgeber: articles, authors, clusters ───────── */
function toArticle(a: Doc) {
  return fit(articleSchema, {
    slug: a.slug,
    kind: a.kind,
    cluster: a.cluster_key ?? a.cluster,
    title: a.title,
    h1: a.h1,
    navLabel: a.nav_label,
    eyebrow: a.eyebrow,
    description: a.description,
    lead: a.lead,
    image: { name: fileUrl(a.image) ?? a.image_name, alt: a.image_alt },
    author: a.author,
    reviewer: a.reviewer,
    publishedOn: a.published_on,
    updatedOn: a.updated_on,
    body: a.body ?? [],
    faq: rows(a.faq).map((q) => ({ question: q.question, answer: q.answer })),
    sources: rows(a.sources).map((s) => ({ title: s.title, url: s.url, accessedOn: s.accessed_on })),
    related: rows(a.related).map((r) => ({ label: r.label, href: r.href, text: r.text })),
    cta: a.cta,
    disclaimer: bool(a.disclaimer),
    haeufig: bool(a.haeufig),
    primaryKeyword: a.primary_keyword,
    secondaryKeywords: rows(a.secondary_keywords).map((k) => k.keyword),
    intent: a.intent,
    noindex: bool(a.noindex),
  });
}

export async function getArticle(slug: string) {
  const a = await frappeGet<Doc>("get_article", { slug });
  return a ? toArticle(a) : null;
}

export async function getArticles() {
  const list = ((await frappeGet<Doc[]>("get_articles")) ?? []).filter((a) => !isFixedPath(`/${a.slug}`));
  const all = await Promise.all(
    list.map((a) =>
      getArticle(String(a.slug)).catch((e) => {
        console.warn(`[frappe] Ratgeber-Artikel ${a.slug} übersprungen: ${e instanceof Error ? e.message : String(e)}`);
        return null;
      }),
    ),
  );
  return all.filter((a): a is NonNullable<typeof a> => Boolean(a));
}

export async function getAuthors() {
  return ((await frappeGet<Doc[]>("get_authors")) ?? []).map((a) =>
    fit(authorSchema, { id: a.author_id, name: a.author_name, type: a.author_type, role: a.role, qualification: a.qualification, bio: a.bio, confirmed: bool(a.confirmed) }),
  );
}

export async function getClusters() {
  return ((await frappeGet<Doc[]>("get_clusters")) ?? []).map((c) =>
    fit(clusterSchema, { id: c.cluster_id, name: c.cluster_name, pillar: c.pillar, service: c.service, tone: c.tone, description: c.description }),
  );
}
