import { budgetRules, materials, products, stylePackages } from "@/content/catalog";
import { home } from "@/content/home";
import { jobs } from "@/content/jobs";
import { news } from "@/content/news";
import { badPages } from "@/content/pages/bad";
import { haustechnikPages } from "@/content/pages/haustechnik";
import { heizungPages } from "@/content/pages/heizung";
import { erneuerbarPages } from "@/content/pages/heizung-erneuerbar";
import { miscPages } from "@/content/pages/misc";
import { mainNav, settings } from "@/content/settings";
import { seed } from "@/content/seed";
import { articleSchema, authorSchema, clusterSchema, factsSchema, fundingProgramSchema } from "../content-schema";
import type { Product, ProductFilters } from "../types";

const pages = [...haustechnikPages, ...badPages, ...heizungPages, ...erneuerbarPages, ...miscPages];

export function getHome() {
  return home;
}

export function getSettings() {
  return settings;
}

export function getNavigation() {
  return mainNav;
}

export function getPage(slug: string) {
  return pages.find((p) => p.slug === slug) ?? null;
}

export function getAllPageSlugs() {
  return pages.map((p) => p.slug);
}

export function getNews(page: number, pageSize: number) {
  const sorted = [...news].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn));
  const start = (page - 1) * pageSize;
  return { items: sorted.slice(start, start + pageSize), total: sorted.length };
}

export function getNewsArticle(slug: string) {
  return news.find((n) => n.slug === slug) ?? null;
}

export function getJobs() {
  return jobs;
}

export function getJob(slug: string) {
  return jobs.find((j) => j.slug === slug) ?? null;
}

export function matchesFilters(p: Product, f: ProductFilters) {
  if (p.hidden) return false;
  if (f.room && !p.roomTypes.includes(f.room)) return false;
  if (f.brand && p.brand !== f.brand) return false;
  if (f.style && !p.styles.includes(f.style)) return false;
  if (f.category && p.category !== f.category) return false;
  if (f.maxPrice && p.price > f.maxPrice) return false;
  if (f.q) {
    const q = f.q.toLowerCase();
    if (!`${p.name} ${p.description} ${p.categoryLabel} ${p.brand}`.toLowerCase().includes(q)) return false;
  }
  return true;
}

export function getProducts(filters: ProductFilters) {
  return products.filter((p) => matchesFilters(p, filters));
}

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug) ?? null;
}

export function getProductFacets() {
  const listed = products.filter((p) => !p.hidden);
  return {
    brands: [...new Set(listed.map((p) => p.brand))].sort(),
    categories: [...new Set(listed.map((p) => p.category))],
    maxPrice: Math.max(...listed.map((p) => p.price)),
  };
}

export function getPlannerCatalog() {
  return { products, materials, stylePackages };
}

export function getBudgetRules() {
  return budgetRules;
}

/* ───────── Editorial seed content (validated once; a broken seed file fails the build) ───────── */

const facts = factsSchema.parse(seed.facts);
const fundingPrograms = fundingProgramSchema.array().parse(seed.fundingPrograms);
const authors = authorSchema.array().parse(seed.authors);
const clusters = clusterSchema.array().parse(seed.clusters);
const articles = seed.articles.map((a, i) => {
  const r = articleSchema.safeParse(a);
  if (!r.success) throw new Error(`Seed article #${i} (${(a as { slug?: string }).slug}) is invalid: ${r.error.message}`);
  return r.data;
});

export function getFacts() {
  return facts;
}

export function getFundingPrograms() {
  return fundingPrograms;
}

export function getAuthors() {
  return authors;
}

export function getClusters() {
  return clusters;
}

export function getArticles() {
  return articles;
}

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug) ?? null;
}
