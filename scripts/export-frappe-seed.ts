/**
 * Exports the website's current content (mock data layer) as import files for the Frappe app `axtner_web`.
 *   npx tsx scripts/export-frappe-seed.ts
 * Output: backend/axtner_web/axtner_web/seed/*.json, loaded by axtner_web.setup.import_content.run
 * Field names match the DocTypes in backend/tools/doctypes.mjs.
 */
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { budgetRules, materials, stylePackages } from "../src/content/catalog";
import { home } from "../src/content/home";
import * as ablauf from "../src/content/home/ablauf";
import * as budget from "../src/content/home/budget";
import * as faq from "../src/content/home/faq";
import * as haus from "../src/content/home/haus";
import * as heizung from "../src/content/home/heizung";
import * as heizwetter from "../src/content/home/heizwetter";
import * as leistungen from "../src/content/home/leistungen";
import * as stile from "../src/content/home/stile";
import * as wartung from "../src/content/home/wartung";
import { heroWoerter } from "../src/content/hero-woerter";
import { jobs } from "../src/content/jobs";
import { news } from "../src/content/news";
import { legalNav, mainNav, settings } from "../src/content/settings";
import rechner from "../src/content/seed/rechner.json";
import { getAllPageSlugs, getArticles, getAuthors, getClusters, getFacts, getFundingPrograms, getPage } from "../src/lib/data/adapters/mock";
import type { Block } from "../src/lib/data/types";
import { templates } from "../src/lib/planner/templates";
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
write("facts", {
  doctype: "Axtner Fact",
  key: "fact_id",
  docs: Object.entries(getFacts()).map(([id, f]) => ({
    fact_id: id,
    label: f.label,
    value: f.value,
    stand: f.stand,
    verified: f.verified ? 1 : 0,
    source_title: f.source?.title,
    source_url: f.source?.url,
    note: (f as { note?: string }).note,
  })),
});
write("funding-programs", {
  doctype: "Axtner Funding Program",
  key: "program_id",
  docs: getFundingPrograms().map((p) => ({
    program_id: p.id,
    program_name: p.name,
    provider: p.provider,
    bundesland: p.bundesland,
    topic: p.topic,
    amounts: p.amounts,
    conditions: p.conditions,
    status: p.status,
    source_url: p.sourceUrl,
    last_verified: p.lastVerified,
  })),
});
const clusterIds = new Set(getClusters().map((c) => c.id));
write("articles", {
  doctype: "Axtner Ratgeber Article",
  key: "slug",
  docs: getArticles().map((a) => ({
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

/* ───── service pages ───── */
write("service-pages", {
  doctype: "Axtner Service Page",
  key: "slug",
  docs: getAllPageSlugs().map((slug) => {
    const p = getPage(slug)!;
    return {
      slug: p.slug,
      published: 1,
      title: p.title,
      nav_label: p.navLabel,
      description: p.description,
      hero_eyebrow: p.hero.eyebrow,
      hero_heading: p.hero.heading,
      hero_text: p.hero.text,
      hero_image_src: p.hero.image?.src,
      hero_image_alt: p.hero.image?.alt,
      hero_points: lines(p.hero.points),
      hero_ctas: (p.hero.ctas ?? []).map((c) => ({ label: c.label, href: c.href })),
      answer_question: p.answer?.question,
      answer_text: p.answer?.text,
      answer_facts: p.answer ? json(p.answer.facts) : null,
      blocks: p.blocks.map((b: Block) => block(b as never)),
      og_image: p.ogImage,
      noindex: p.noindex ? 1 : 0,
    };
  }),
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
write("redirects", {
  doctype: "Axtner Redirect",
  key: "from_path",
  docs: [
    { from_path: "/news/vigourderbyaquawash", to_path: "/news/dusch-wc-nachruesten", code: "301" },
    { from_path: "/badinspiration", to_path: "/leistungen/bad/badinspiration-und-musterbaeder", code: "301" },
  ],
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
write("templates", {
  doctype: "Axtner Planner Template",
  key: "template_id",
  docs: templates.map((t) => {
    const plan = t.build(`tpl-${t.id}`);
    const area = plan.rooms.reduce((s, r) => {
      let a = 0;
      r.points.forEach(([x1, y1], i) => {
        const [x2, y2] = r.points[(i + 1) % r.points.length];
        a += x1 * y2 - x2 * y1;
      });
      return s + Math.abs(a) / 2 / 1e6;
    }, 0);
    return { template_id: t.id, template_name: t.name, mode: t.mode, description: t.description, area: Math.round(area * 10) / 10, plan_json: json(plan) };
  }),
});
write("budget-rules", {
  doctype: "Axtner Budget Rule",
  key: "rule_label",
  docs: budgetRules.map((r) => ({
    calculator: "bad-budget",
    rule_label: ["bad-budget", r.size, r.standard, r.scope].join(" / "),
    size: r.size,
    standard: r.standard,
    scope: r.scope,
    price_min: r.min,
    price_max: r.max,
  })),
});

/* ───── everything else the pages render (home sections, hero words, calculator parameters) ───── */
const snippets: { snippet_key: string; description: string; data: string }[] = [
  { snippet_key: "home", description: "Startseite: Hero und Grunddaten", data: json(home) },
  { snippet_key: "hero-woerter", description: "Große Hero-Wörter je Seite", data: json(heroWoerter) },
  { snippet_key: "rechner", description: "Parameter der Rechner (mit Stand)", data: json(rechner) },
];
const homeModules: Record<string, Record<string, unknown>> = { ablauf, budget, faq, haus, heizung, heizwetter, leistungen, stile, wartung };
for (const [file, mod] of Object.entries(homeModules)) {
  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === "function" || value === undefined) continue;
    snippets.push({ snippet_key: `home/${file}/${name}`, description: `Startseite: ${file} (${name})`, data: json(value) });
  }
}
write("snippets", { doctype: "Axtner Content Snippet", key: "snippet_key", docs: snippets });

/* ───── real location from the settings (address known); showrooms need their addresses from Axtner first ───── */
write("locations", {
  doctype: "Axtner Location",
  key: "slug",
  docs: [
    {
      slug: "bad-woerishofen",
      location_name: `${settings.companyName} – Firmensitz`,
      location_type: "Firmensitz",
      street: settings.street,
      zip: settings.zip,
      city: settings.city,
      phone: settings.phone,
      email: settings.email,
      latitude: settings.geo.lat,
      longitude: settings.geo.lng,
      opening_hours: settings.openingHours.map((h) => ({ days: h.days, hours: h.hours, day_of_week: h.dayOfWeek.join(","), opens: h.opens, closes: h.closes })),
    },
  ],
});
