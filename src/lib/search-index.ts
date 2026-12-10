import "server-only";
import { getAllPageSlugs, getArticles, getJobs, getNews, getPage, getProducts } from "@/lib/data";
import { RECHNER } from "@/lib/rechner/katalog";

/**
 * First-party search index for the command palette (no third-party search service).
 * Built from the same data layer as the pages, so it follows the content automatically.
 * t = title, d = description, h = href, k = kind (shown as group label).
 */
export type SearchEntry = { t: string; d: string; h: string; k: "Leistung" | "Ratgeber" | "Rechner" | "Planungshilfe" | "Aktuelles" | "Jobs" | "Produkt" | "Seite" };

const clean = (title: string) => title.replace(/\s*\|\s*Axtner.*$/, "");

/** Pages with their own route file (titles as used in the navigation). */
const STATIC: SearchEntry[] = [
  { t: "Kontakt", d: "Anfrage senden, Telefon, Anfahrt und Öffnungszeiten.", h: "/kontakt", k: "Seite" },
  { t: "3D-Badplaner", d: "Ihr Bad im Browser planen: Raum zeichnen, Produkte platzieren, in 3D ansehen.", h: "/leistungen/planungshilfen/3d-planer", k: "Planungshilfe" },
  { t: "Heizungsanfrage-Assistent", d: "In wenigen Schritten zur Anfrage für Ihre neue Heizung.", h: "/leistungen/planungshilfen/heizungsanfrage-assistent", k: "Planungshilfe" },
  { t: "Bad-Budgetkalkulator", d: "Größe, Ausstattung und Umfang wählen und einen unverbindlichen Preisrahmen erhalten.", h: "/leistungen/planungshilfen/bad-budgetkalkulator", k: "Planungshilfe" },
  { t: "ELEMENTS Plus: virtueller Showroom", d: "Bäder und Produkte der ELEMENTS-Ausstellung online ansehen.", h: "/leistungen/planungshilfen/elements-plus", k: "Planungshilfe" },
  { t: "Klima-Planer", d: "Raumgröße eingeben, Raum in 3D ansehen und Richtwert für die Zahl der Klimageräte erhalten.", h: "/leistungen/planungshilfen/klima-planer", k: "Planungshilfe" },
  { t: "Ratgeber", d: "Alle Ratgeber zu Wärmepumpe, Heizung, Bad, Haustechnik und Förderung.", h: "/ratgeber", k: "Ratgeber" },
  { t: "Rechner", d: "Alle kostenlosen Rechner für Heizung und Bad.", h: "/rechner", k: "Rechner" },
  { t: "Produkte", d: "Produktkatalog für Bad und Heizung.", h: "/produkte", k: "Seite" },
  { t: "Aktuelles", d: "Neuigkeiten aus Betrieb, Bad und Heizung.", h: "/ueber-uns/aktuelles", k: "Aktuelles" },
  { t: "Jobs", d: "Offene Stellen und Ausbildung bei Axtner.", h: "/ueber-uns/jobs", k: "Jobs" },
  { t: "Partner", d: "Hersteller und Partner, mit denen wir arbeiten.", h: "/ueber-uns/partner", k: "Seite" },
  { t: "Impressum", d: "Anbieterkennzeichnung.", h: "/impressum", k: "Seite" },
  { t: "Datenschutz", d: "Datenschutzerklärung und Cookie-Einstellungen.", h: "/datenschutz", k: "Seite" },
  { t: "AGB", d: "Allgemeine Geschäftsbedingungen.", h: "/agb", k: "Seite" },
];

export async function buildSearchIndex(): Promise<SearchEntry[]> {
  const [slugs, articles, { items: news }, jobs, products] = await Promise.all([getAllPageSlugs(), getArticles(), getNews(1, 500), getJobs(), getProducts({})]);
  const pages = (await Promise.all(slugs.map((s) => getPage(s)))).filter((p) => p !== null);
  const out: SearchEntry[] = [];
  for (const p of pages) {
    if (p.noindex) continue;
    out.push({ t: p.navLabel || clean(p.title), d: p.description, h: `/${p.slug}`, k: p.slug.startsWith("leistungen") ? "Leistung" : "Seite" });
  }
  for (const a of articles) {
    if (a.noindex) continue;
    out.push({ t: a.h1, d: a.description, h: `/${a.slug}`, k: "Ratgeber" });
  }
  for (const r of RECHNER) out.push({ t: r.title, d: r.text, h: `/rechner/${r.slug}`, k: "Rechner" });
  out.push(...STATIC);
  for (const n of news) out.push({ t: n.cardTitle || n.title, d: n.excerpt, h: `/news/${n.slug}`, k: "Aktuelles" });
  for (const j of jobs) out.push({ t: j.title, d: j.description, h: `/${j.slug}`, k: "Jobs" });
  for (const p of products) out.push({ t: p.name, d: p.categoryLabel, h: `/produkte/${p.slug}`, k: "Produkt" });
  const seen = new Set<string>();
  return out.filter((e) => (seen.has(e.h) ? false : (seen.add(e.h), true)));
}
