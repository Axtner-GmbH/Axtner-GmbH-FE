import type { MetadataRoute } from "next";
import lastmod from "@/content/lastmod.json";
import { getAllPageSlugs, getArticles, getJobs, getNews, getPage, getProducts } from "@/lib/data";
import { kategorienMit } from "@/content/catalog-kategorien";
import { isIndexable } from "@/lib/produkte/oeffentlich";
import { absoluteUrl } from "@/lib/utils";

/** "Last changed" of the fixed pages: written by scripts/content-dates.ts, only when a text really changed. */
const DATES: Record<string, { date: string } | undefined> = lastmod;
const latest = (dates: (string | undefined)[]) => dates.filter((d): d is string => Boolean(d)).sort().at(-1);
const pic = (src?: string) => (src ? [absoluteUrl(src)] : undefined);

/**
 * All indexable URLs with their main image. Legal pages are noindex and left out; placeholder products too.
 * lastModified is only set where a real date is known.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, { items: news }, jobs, products, articles] = await Promise.all([getAllPageSlugs(), getNews(1, 500), getJobs(), getProducts(), getArticles()]);
  const pages = await Promise.all(slugs.map((s) => getPage(s)));
  const listed = products.filter(isIndexable);
  const fixed = [
    "/",
    "/kontakt",
    "/ueber-uns/partner",
    "/leistungen/planungshilfen/3d-planer",
    "/leistungen/planungshilfen/heizungsanfrage-assistent",
    "/leistungen/planungshilfen/bad-budgetkalkulator",
    "/leistungen/planungshilfen/elements-plus",
    "/leistungen/planungshilfen/klima-planer",
    "/rechner",
    "/rechner/waermepumpe-kosten",
    "/rechner/heizungsfoerderung",
    "/rechner/heizkostenvergleich",
    "/rechner/fliesenbedarf",
    "/rechner/heizlast-schaetzung",
  ].filter((p) => !slugs.includes(p.slice(1)));
  const entry = (path: string, priority: number, lastModified?: string, images?: string[]) => ({ url: absoluteUrl(path), changeFrequency: "monthly" as const, priority, ...(lastModified ? { lastModified } : {}), ...(images ? { images } : {}) });
  const articleDates = articles.filter((a) => !a.noindex).map((a) => a.updatedOn);
  return [
    ...fixed.map((p) => entry(p, p === "/" ? 1 : 0.7, DATES[p]?.date)),
    ...pages.flatMap((p) => (p && !p.noindex ? [entry(`/${p.slug}`, 0.7, DATES[`/${p.slug}`]?.date, pic(p.hero.image?.src))] : [])),
    // overview pages change when one of their entries does
    entry("/ueber-uns/aktuelles", 0.7, latest(news.map((n) => n.publishedOn))),
    entry("/ueber-uns/jobs", 0.7, latest(jobs.map((j) => j.datePosted))),
    entry("/ratgeber", 0.7, latest(articleDates)),
    entry("/produkte", 0.7, latest(listed.map((p) => p.updatedOn))),
    ...articles.filter((a) => !a.noindex).map((a) => ({ ...entry(`/${a.slug}`, a.kind === "cluster" ? 0.6 : 0.8, a.updatedOn) })),
    ...news.map((n) => ({ ...entry(`/news/${n.slug}`, 0.5, n.publishedOn, pic(n.cover.src)), changeFrequency: "yearly" as const })),
    ...jobs.map((j) => ({ ...entry(`/${j.slug}`, 0.6, j.datePosted), changeFrequency: "weekly" as const })),
    ...kategorienMit(products).map((k) => entry(`/produkte/${k.slug}`, 0.6, latest(listed.filter((p) => p.category === k.category).map((p) => p.updatedOn)))),
    ...listed.map((p) => entry(`/produkte/${p.slug}`, 0.4, p.updatedOn, pic(p.image?.src))),
  ];
}
