import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as frappe from "./adapters/frappe";
import * as mock from "./adapters/mock";
import type { ProductFilters } from "./types";

/**
 * Data repository. Same functions as the planned Frappe API
 * (get_page, get_news, get_jobs, get_settings, get_products, get_product, get_catalog …).
 * FRAPPE_URL set → Frappe app axtner_web (./adapters/frappe), with the local content as fallback;
 * otherwise only the local content in src/content (./adapters/mock).
 * Cache tags match the revalidate webhook (/api/revalidate).
 */
type Frappe = typeof frappe;
type Name = { [K in keyof Frappe]: K extends keyof typeof mock ? K : never }[keyof Frappe];
type Result<K extends Name> = Awaited<ReturnType<Frappe[K]>>;

/**
 * Frappe first; on any error (server down, timeout, 5xx, invalid data) the local content from src/content is used,
 * so the website never shows an error because of the backend. A fallback result is cached for minutes only,
 * so the site switches back to Frappe on its own once it is reachable again.
 */
async function load<K extends Name>(name: K, ...args: Parameters<Frappe[K]>): Promise<Result<K>> {
  const fromMock = async (): Promise<unknown> => (mock[name] as (...a: unknown[]) => unknown)(...args);
  if (!process.env.FRAPPE_URL) return (await fromMock()) as Result<K>;
  try {
    const result = await (frappe[name] as (...a: unknown[]) => Promise<unknown>)(...args);
    if (result == null && name === "getHome") throw new Error("leerer Inhalt");
    return result as Result<K>;
  } catch (e) {
    console.warn(`[data] ${name}: Frappe nicht verfügbar, lokale Inhalte werden verwendet. ${e instanceof Error ? e.message : String(e)}`);
    cacheLife("minutes");
    return (await fromMock()) as Result<K>;
  }
}

export async function getSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  return load("getSettings");
}

export async function getHome() {
  "use cache";
  cacheTag("pages", "page:home");
  cacheLife("days");
  return load("getHome");
}

export async function getNavigation() {
  "use cache";
  cacheTag("settings");
  cacheLife("days");
  return load("getNavigation");
}

export async function getPage(slug: string) {
  "use cache";
  cacheTag("pages", `page:${slug}`);
  cacheLife("days");
  return load("getPage", slug);
}

export async function getAllPageSlugs() {
  "use cache";
  cacheTag("pages");
  return load("getAllPageSlugs");
}

export async function getNews(page = 1, pageSize = 100) {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  return load("getNews", page, pageSize);
}

export async function getNewsArticle(slug: string) {
  "use cache";
  cacheTag("news", `news:${slug}`);
  cacheLife("hours");
  return load("getNewsArticle", slug);
}

export async function getJobs() {
  "use cache";
  cacheTag("jobs");
  cacheLife("hours");
  return load("getJobs");
}

export async function getJob(slug: string) {
  "use cache";
  cacheTag("jobs", `job:${slug}`);
  cacheLife("hours");
  return load("getJob", slug);
}

/** Products of the public catalogue: no placeholders, no hidden ones (the 3D planner has getPlannerCatalog). */
export async function getProducts(filters: ProductFilters = {}) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return load("getProducts", filters);
}

export async function getProduct(slug: string) {
  "use cache";
  cacheTag("products", `product:${slug}`);
  cacheLife("hours");
  return load("getProduct", slug);
}

/** Planner catalogue payload (products + materials + style packages). */
export async function getPlannerCatalog() {
  "use cache";
  cacheTag("products", "planner");
  cacheLife("minutes"); // a tile added in Frappe shows up within minutes, also without the webhook
  return load("getPlannerCatalog");
}

export async function getBudgetRules() {
  "use cache";
  cacheTag("budget");
  return load("getBudgetRules");
}

/* ───────── Editorial content: Ratgeber Article, Funding Program, Author, Topic Cluster ───────── */

export async function getArticle(slug: string) {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  cacheLife("days");
  return load("getArticle", slug);
}

export async function getArticles() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return load("getArticles");
}

export async function getClusters() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return load("getClusters");
}

export async function getAuthors() {
  "use cache";
  cacheTag("articles");
  cacheLife("days");
  return load("getAuthors");
}

export async function getFundingPrograms() {
  "use cache";
  cacheTag("funding");
  cacheLife("days");
  return load("getFundingPrograms");
}
