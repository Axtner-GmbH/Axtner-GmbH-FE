/**
 * Exports the content that is edited in Frappe (settings, Ratgeber, news, jobs, planner materials) as import files for the Frappe app `axtner_web`.
 *   npx tsx scripts/export-frappe-seed.ts
 * Output: backend/axtner_web/axtner_web/seed/*.json, loaded by axtner_web.setup.import_content.run
 * Field names match the DocTypes in backend/tools/doctypes.mjs.
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { materials, stylePackages } from "../src/content/catalog";
import { jobs } from "../src/content/jobs";
import { news } from "../src/content/news";
import { legalNav, mainNav, settings } from "../src/content/settings";
import { getArticles, getAuthors, getClusters } from "../src/lib/data/adapters/mock";
import { isFixedPath } from "../src/lib/fixed-pages";
import { PATTERN_LABELS } from "../src/lib/tiles/layout";

const OUT = join(process.cwd(), "backend", "axtner_web", "axtner_web", "seed");
mkdirSync(OUT, { recursive: true });

const BLOCK_TYPES = new Set([
  "intro", "textImage", "features", "steps", "tiles", "faq", "brands", "cta", "photoCards", "band", "einwaende", "gallery", "productList",
  "stats", "story", "anfrage", "ablauf", "form", "planningTools", "subsidy", "prose", "foerderBox", "related",
  "h2", "h3", "p", "ul", "ol", "checklist", "table", "callout", "praxis", "diagram", "programs", "links",
]);

const json = (v: unknown) => JSON.stringify(v);
const lines = (a?: string[]) => (a ?? []).join("\n");
const write = (file: string, data: unknown) => {
  writeFileSync(join(OUT, `${file}.json`), JSON.stringify(data, null, 1) + "\n");
  const n = (data as { docs?: unknown[] }).docs?.length ?? 1;
  console.log(`${file.padEnd(18)} ${n}`);
};
function block(b: { type: string } & Record<string, unknown>) {
  if (!BLOCK_TYPES.has(b.type)) throw new Error(`Unknown block type "${b.type}" – add it to BLOCK_TYPES in both doctypes.mjs and this script`);
  const heading = (b.heading ?? b.title ?? b.text ?? "") as string;
  return { block_type: b.type, heading: typeof heading === "string" ? heading.slice(0, 140) : "", data: json(b) };
}

/* ───── settings ───── */
write("settings", {
  doctype: "Axtner Website Settings",
  single: {
    company_name: settings.companyName,
    owner_name: settings.owner,
    tagline: settings.tagline,
    founded_year: settings.foundedYear,
    phone: settings.phone,
    phone_href: settings.phoneHref,
    email: settings.email,
    street: settings.street,
    zip: settings.zip,
    city: settings.city,
    latitude: settings.geo.lat,
    longitude: settings.geo.lng,
    register_court: settings.legal.registerCourt,
    register_number: settings.legal.registerNumber,
    vat_id: settings.legal.vatId,
    content_responsible: settings.legal.contentResponsible,
    data_protection_officer: settings.legal.dataProtectionOfficer,
    hosting_provider: settings.legal.hostingProvider,
    chamber_name: settings.legal.chamber.name,
    chamber_address: settings.legal.chamber.address,
    chamber_phone: settings.legal.chamber.phone,
    chamber_email: settings.legal.chamber.email,
    chamber_url: settings.legal.chamber.url,
    default_og_image: settings.defaultOgImage,
    opening_hours: settings.openingHours.map((h) => ({ days: h.days, hours: h.hours, day_of_week: h.dayOfWeek.join(","), opens: h.opens, closes: h.closes })),
    showrooms: settings.showrooms.map((s) => ({ showroom_name: s.name, city: s.city, url: s.url })),
    socials: Object.entries(settings.socials)
      .filter(([, url]) => url)
      .map(([k, url]) => ({ platform: k.charAt(0).toUpperCase() + k.slice(1), url })),
    main_navigation: json(mainNav),
    legal_navigation: json(legalNav),
  },
});

/* ───── editorial seed ───── */
write("authors", {
  doctype: "Axtner Author",
  key: "author_id",
  docs: getAuthors().map((a) => ({ author_id: a.id, author_name: a.name, author_type: a.type, role: a.role, qualification: a.qualification, bio: a.bio, confirmed: a.confirmed ? 1 : 0 })),
});
write("clusters", {
  doctype: "Axtner Topic Cluster",
  key: "cluster_id",
  docs: getClusters().map((c) => ({ cluster_id: c.id, cluster_name: c.name, pillar: c.pillar, service: c.service, tone: c.tone ?? "schiefer", description: c.description })),
});
const clusterIds = new Set(getClusters().map((c) => c.id));
write("articles", {
  doctype: "Axtner Ratgeber Article",
  key: "slug",
  docs: getArticles().filter((a) => !isFixedPath(`/${a.slug}`)).map((a) => ({
    slug: a.slug,
    published: 1,
    kind: a.kind,
    cluster: clusterIds.has(a.cluster) ? a.cluster : null,
    cluster_key: a.cluster,
    title: a.title,
    h1: a.h1,
    nav_label: a.navLabel,
    eyebrow: a.eyebrow,
    description: a.description,
    lead: a.lead,
    image_name: a.image.name,
    image_alt: a.image.alt,
    author: a.author,
    reviewer: a.reviewer,
    published_on: a.publishedOn,
    updated_on: a.updatedOn,
    body: a.body.map((n) => block(n as never)),
    faq: a.faq.map((q) => ({ question: q.question, answer: q.answer })),
    sources: a.sources.map((s) => ({ title: s.title, url: s.url, accessed_on: s.accessedOn })),
    related: a.related.map((r) => ({ label: r.label, href: r.href, text: r.text })),
    cta: a.cta,
    disclaimer: a.disclaimer ? 1 : 0,
    haeufig: a.haeufig ? 1 : 0,
    primary_keyword: a.primaryKeyword,
    secondary_keywords: a.secondaryKeywords.map((k) => ({ keyword: k })),
    intent: a.intent,
    noindex: a.noindex ? 1 : 0,
  })),
});

/* ───── news + jobs ───── */
write("news", {
  doctype: "Axtner News Article",
  key: "slug",
  docs: news.map((n) => ({
    slug: n.slug,
    published: 1,
    title: n.title,
    seo_title: n.seoTitle,
    card_title: n.cardTitle,
    h1: n.h1,
    description: n.description,
    excerpt: n.excerpt,
    published_on: n.publishedOn,
    category: n.category,
    brand: n.brand,
    cover_src: n.cover.src,
    cover_alt: n.cover.alt,
    body: n.body.map((b) => block(b as never)),
    manufacturer_links: n.manufacturerLinks.map((l) => ({ label: l.label, href: l.href })),
  })),
});
write("jobs", {
  doctype: "Axtner Job Opening",
  key: "slug",
  docs: jobs.map((j) => ({
    slug: j.slug,
    published: 1,
    title: j.title,
    description: j.description,
    intro: j.intro,
    tasks: lines(j.tasks),
    profile: lines(j.profile),
    benefits: lines(j.benefits),
    employment_type: j.employmentType,
    date_posted: j.datePosted,
  })),
});

/* ───── catalogue + planner ───── */
const SHAPES = { rechteck: "Rechteck", sechseck: "Sechseck", achteck: "Achteck", raute: "Raute", schuppe: "Fischschuppe", umriss: "Umriss aus dem Foto", teile: "Mehrere Teile", flaeche: "Ganze Musterfläche" };
const MATERIAL_FILES = join(OUT, "files", "materialien");
rmSync(MATERIAL_FILES, { recursive: true, force: true });
mkdirSync(MATERIAL_FILES, { recursive: true });
/** Photos share their file name with the product photos, so each gets its purpose in front. */
const takePhoto = (purpose: string, publicPath?: string) => {
  if (!publicPath) return undefined;
  const name = `${purpose}-${basename(publicPath)}`;
  copyFileSync(join(process.cwd(), "public", publicPath), join(MATERIAL_FILES, name));
  return name;
};
write("materials", {
  doctype: "Axtner Planner Material",
  key: "material_id",
  docs: materials.map((m, i) => ({
    material_id: m.id,
    material_name: m.name,
    material_type: m.type,
    color: m.color,
    accent: m.accent,
    roughness: m.roughness,
    metalness: m.metalness,
    tile_width: m.tileSize?.[0],
    tile_height: m.tileSize?.[1],
    price_per_m2: m.pricePerM2,
    show_in_planner: m.hidden ? 0 : 1,
    sort_order: (i + 1) * 10,
    tile_shape: SHAPES[m.look?.shape ?? "rechteck"],
    joint_mm: m.look?.joint && m.look.joint * 1000,
    default_pattern: m.look?.patterns && PATTERN_LABELS[m.look.patterns[0]],
    ...Object.fromEntries((m.look?.patterns ?? []).map((p) => [`pattern_${p}`, 1])),
    // photos are uploaded by setup/import_materials.py, like the product photos
    _files: { tile_photo: takePhoto("flaeche", m.look?.photo), image: takePhoto("auswahl", m.image) },
  })),
});
// products (with photos and 3D models): scripts/export-frappe-products.ts
write("style-packages", {
  doctype: "Axtner Style Package",
  key: "package_id",
  docs: stylePackages.map((s) => ({
    package_id: s.id,
    package_name: s.name,
    style: s.style,
    room_type: s.roomType,
    floor_material: s.floorMaterial,
    wall_material: s.wallMaterial,
    items: s.items.map((i) => ({ product: i.productSlug, rule: i.rule, variant: i.variant })),
  })),
});
