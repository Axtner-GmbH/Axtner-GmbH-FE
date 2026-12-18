import * as source from "@/lib/data/adapters/mock";
import { kategorienMit } from "@/content/catalog-kategorien";

/**
 * Valid paths of the dynamic routes ([jobSlug], news/[slug], jobs/[slug], produkte/[slug], leistungen/[[...slug]], ratgeber/[...slug], foerderung/[...slug]).
 * proxy.ts uses this to answer unknown slugs with a real 404 status: with Cache Components a notFound()
 * inside the page runs after the shell has been sent with status 200 (soft 404).
 */
const STATIC_TOP = new Set(["", "kontakt", "impressum", "datenschutz", "agb", "produkte", "leistungen", "ueber-uns", "samsung-klimaanlage", "ratgeber", "foerderung", "rechner", "opengraph-image", "sitemap.xml", "robots.txt", "icon.svg", "favicon.ico"]);

/** Pages with their own static route file (no dynamic segment). */
const STATIC_PAGES = [
  "/",
  "/kontakt",
  "/impressum",
  "/datenschutz",
  "/agb",
  "/produkte",
  "/produkte/merkliste",
  "/ueber-uns",
  "/ueber-uns/partner",
  "/ueber-uns/aktuelles",
  "/ueber-uns/jobs",
  "/samsung-klimaanlage",
  "/ratgeber",
  "/rechner",
  "/rechner/waermepumpe-kosten",
  "/rechner/heizungsfoerderung",
  "/rechner/heizkostenvergleich",
  "/rechner/fliesenbedarf",
  "/rechner/heizlast-schaetzung",
  "/leistungen/planungshilfen",
  "/leistungen/planungshilfen/3d-planer",
  "/leistungen/planungshilfen/heizungsanfrage-assistent",
  "/leistungen/planungshilfen/bad-budgetkalkulator",
  "/leistungen/planungshilfen/elements-plus",
  "/leistungen/planungshilfen/klima-planer",
];

let cache: Set<string> | null = null;

function dynamicPaths() {
  if (cache) return cache;
  const set = new Set<string>();
  for (const s of source.getAllPageSlugs()) set.add(`/${s}`);
  for (const a of source.getArticles()) set.add(`/${a.slug}`);
  for (const n of source.getNews(1, 10_000).items) set.add(`/news/${n.slug}`);
  for (const j of source.getJobs()) set.add(`/${j.slug}`);
  // placeholders of the 3D planner keep a (noindex) page because the planner links to it
  for (const p of source.getPlannerCatalog().products) if (!p.hidden) set.add(`/produkte/${p.slug}`);
  for (const k of kategorienMit(source.getProducts({}))) set.add(`/produkte/${k.slug}`);
  cache = set;
  return set;
}

/** false = the path belongs to a dynamic route but no content exists for it. */
export function isKnownPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const has = (p: string) => dynamicPaths().has(p);
  const segs = path.split("/").filter(Boolean);
  if (segs.length === 0) return true;
  if (segs.length === 1) return STATIC_TOP.has(segs[0]) || has(path);
  const [first] = segs;
  if (first === "news" || first === "jobs" || first === "produkte") return segs.length === 2 && (STATIC_PAGES.includes(path) || has(path));
  if (first === "ratgeber" || first === "foerderung") return has(path);
  if (first === "rechner") return STATIC_PAGES.includes(path);
  if (first === "leistungen") {
    if (path.startsWith("/leistungen/planungshilfen")) return true; // static routes; unknown ones 404 on their own
    return has(path);
  }
  return true; // other paths have no dynamic segment: Next.js returns 404 itself
}

/**
 * true = an internal link target exists. Content is written once with its final links;
 * a link to a page of a later content wave renders as plain text until that page exists.
 */
export function isPublishedPath(href: string) {
  const path = (href.split(/[?#]/)[0] ?? "").replace(/\/+$/, "") || "/";
  return STATIC_PAGES.includes(path) || dynamicPaths().has(path);
}
