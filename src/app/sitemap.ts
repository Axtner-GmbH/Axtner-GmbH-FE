import type { MetadataRoute } from "next";
import { getAllPageSlugs, getArticles, getJobs, getNews, getProducts } from "@/lib/data";
import { kategorienMit } from "@/content/catalog-kategorien";
import { isIndexable } from "@/lib/produkte/oeffentlich";
import { absoluteUrl } from "@/lib/utils";

/** All indexable URLs. Legal pages are noindex and left out; placeholder products too. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, { items: news }, jobs, products, articles] = await Promise.all([getAllPageSlugs(), getNews(1, 500), getJobs(), getProducts(), getArticles()]);
  const fixed = [
    "/",
    "/kontakt",
    "/ueber-uns/partner",
    "/ueber-uns/aktuelles",
    "/ueber-uns/jobs",
    "/leistungen/planungshilfen/3d-planer",
    "/leistungen/planungshilfen/heizungsanfrage-assistent",
    "/leistungen/planungshilfen/bad-budgetkalkulator",
    "/leistungen/planungshilfen/elements-plus",
    "/leistungen/planungshilfen/klima-planer",
    "/produkte",
    "/ratgeber",
    "/rechner",
    "/rechner/waermepumpe-kosten",
    "/rechner/heizungsfoerderung",
    "/rechner/heizkostenvergleich",
    "/rechner/fliesenbedarf",
    "/rechner/heizlast-schaetzung",
  ];
  const paths = new Set([...fixed, ...slugs.map((s) => `/${s}`)]);
  return [
    ...[...paths].map((p) => ({ url: absoluteUrl(p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...articles.filter((a) => !a.noindex).map((a) => ({ url: absoluteUrl(`/${a.slug}`), lastModified: a.updatedOn, changeFrequency: "monthly" as const, priority: a.kind === "cluster" ? 0.6 : 0.8 })),
    ...news.map((n) => ({ url: absoluteUrl(`/news/${n.slug}`), lastModified: n.publishedOn, changeFrequency: "yearly" as const, priority: 0.5 })),
    ...jobs.map((j) => ({ url: absoluteUrl(`/${j.slug}`), lastModified: j.datePosted, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...kategorienMit(products).map((k) => ({ url: absoluteUrl(`/produkte/${k.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...products.filter(isIndexable).map((p) => ({ url: absoluteUrl(`/produkte/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
