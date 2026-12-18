import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as frappe from "./adapters/frappe";
import * as mock from "./adapters/mock";
import { isFixedPath } from "@/lib/fixed-pages";
import { isBathroom, REMOVED_PRODUCTS } from "@/lib/planner/offer";
import type { ProductFilters } from "./types";

/**
 * Data repository, with two sources:
 * - Fixed content is part of the website (src/content, ./adapters/mock): settings, menu, homepage, service pages, Förderung,
 *   budget prices. It changes with a new build only; entries of the same name in Frappe are not read.
 * - Frappe (app axtner_web, ./adapters/frappe) when FRAPPE_URL is set: news, jobs, Ratgeber, products and the planner
 *   catalogue, with the local content as fallback. Cache tags match the revalidate webhook (/api/revalidate).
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
    return (await (frappe[name] as (...a: unknown[]) => Promise<unknown>)(...args)) as Result<K>;
  } catch (e) {
    console.warn(`[data] ${name}: Frappe nicht verfügbar, lokale Inhalte werden verwendet. ${e instanceof Error ? e.message : String(e)}`);
    cacheLife("minutes");
    return (await fromMock()) as Result<K>;
  }
}

/* ───────── fixed content ───────── */
export const getSettings = async () => mock.getSettings();
export const getHome = async () => mock.getHome();
export const getNavigation = async () => mock.getNavigation();
export const getPage = async (slug: string) => mock.getPage(slug);
export const getAllPageSlugs = async () => mock.getAllPageSlugs();
export const getBudgetRules = async () => mock.getBudgetRules();
export const getFundingPrograms = async () => mock.getFundingPrograms();

/* ───────── from Frappe ───────── */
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
  return REMOVED_PRODUCTS.has(slug) ? null : load("getProduct", slug);
}

/** Planner catalogue payload (products + materials + style packages). */
export async function getPlannerCatalog() {
  "use cache";
  cacheTag("products", "planner");
  cacheLife("minutes"); // a tile added in Frappe shows up within minutes, also without the webhook
  const c = await load("getPlannerCatalog");
  // furniture that Frappe may still list
  return { ...c, products: c.products.filter((p) => !REMOVED_PRODUCTS.has(p.slug)), stylePackages: c.stylePackages.filter((s) => isBathroom(s.roomType)) };
}

/* ───────── Ratgeber (the Förderung articles among them are fixed content) ───────── */

export async function getArticle(slug: string) {
  return isFixedPath(`/${slug}`) ? mock.getArticle(slug) : ratgeberArticle(slug);
}

async function ratgeberArticle(slug: string) {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  cacheLife("days");
  return load("getArticle", slug);
}

export async function getArticles() {
  if (!process.env.FRAPPE_URL) return mock.getArticles();
  const remote = await ratgeberArticles();
  return [...mock.getArticles().filter((a) => isFixedPath(`/${a.slug}`)), ...remote.filter((a) => !isFixedPath(`/${a.slug}`))];
}

async function ratgeberArticles() {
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
