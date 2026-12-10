import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as mock from "./adapters/mock";
import type { ProductFilters } from "./types";

/**
 * Data repository. Same functions as the planned Frappe API
 * (get_page, get_news, get_jobs, get_settings, get_products, get_product, get_catalog …).
 * Today: mock adapter (src/content). Later: swap `mock` for a Frappe adapter here.
 * Cache tags match the revalidate webhook (/api/revalidate).
 */
const source = mock;

export async function getSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  return source.getSettings();
}

export async function getHome() {
  "use cache";
  cacheTag("pages", "page:home");
  cacheLife("days");
  return source.getHome();
}

export async function getNavigation() {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  return source.getNavigation();
}

export async function getPage(slug: string) {
  "use cache";
  cacheTag("pages", `page:${slug}`);
  cacheLife("days");
  return source.getPage(slug);
}

export async function getAllPageSlugs() {
  "use cache";
  cacheTag("pages");
  return source.getAllPageSlugs();
}

export async function getNews(page = 1, pageSize = 100) {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  return source.getNews(page, pageSize);
}

export async function getNewsArticle(slug: string) {
  "use cache";
  cacheTag("news", `news:${slug}`);
  cacheLife("hours");
  return source.getNewsArticle(slug);
}

export async function getJobs() {
  "use cache";
  cacheTag("jobs");
  cacheLife("hours");
  return source.getJobs();
}

export async function getJob(slug: string) {
  "use cache";
  cacheTag("jobs", `job:${slug}`);
  cacheLife("hours");
  return source.getJob(slug);
}

export async function getProducts(filters: ProductFilters = {}) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return source.getProducts(filters);
}

export async function getProduct(slug: string) {
  "use cache";
  cacheTag("products", `product:${slug}`);
  cacheLife("hours");
  return source.getProduct(slug);
}

export async function getProductFacets() {
  "use cache";
  cacheTag("products");
  return source.getProductFacets();
}

/** Planner catalogue payload (products + materials + style packages). */
export async function getPlannerCatalog() {
  "use cache";
  cacheTag("products", "planner");
  cacheLife("hours");
  return source.getPlannerCatalog();
}

export async function getBudgetRules() {
  "use cache";
  cacheTag("budget");
  return source.getBudgetRules();
}

/* ───────── Editorial content: Ratgeber Article, Funding Program, Author, Topic Cluster ───────── */

export async function getArticle(slug: string) {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  cacheLife("days");
  return source.getArticle(slug);
}

export async function getArticles() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return source.getArticles();
}

export async function getClusters() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return source.getClusters();
}

export async function getAuthors() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return source.getAuthors();
}

export async function getFundingPrograms() {
  "use cache";
  cacheTag("funding");
  cacheLife("days");
  return source.getFundingPrograms();
}
