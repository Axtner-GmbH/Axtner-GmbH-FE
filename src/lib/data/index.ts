import "server-only";
import * as mock from "./adapters/mock";
import type { ProductFilters } from "./types";

/**
 * Data repository. All content is part of the website (src/content, read through ./adapters/mock) and changes with a
 * new build only: pages, news, jobs, Ratgeber, Förderung, products and the planner catalogue. Nothing is read from Frappe.
 * Frappe only receives what visitors send: enquiries and saved plans (src/app/actions) and the heatmap (src/app/api).
 * The getters are async so a page does not change if a source is added later.
 */
export const getSettings = async () => mock.getSettings();
export const getHome = async () => mock.getHome();
export const getNavigation = async () => mock.getNavigation();
export const getPage = async (slug: string) => mock.getPage(slug);
export const getAllPageSlugs = async () => mock.getAllPageSlugs();
export const getBudgetRules = async () => mock.getBudgetRules();
export const getFundingPrograms = async () => mock.getFundingPrograms();

export const getNews = async (page = 1, pageSize = 100) => mock.getNews(page, pageSize);
export const getNewsArticle = async (slug: string) => mock.getNewsArticle(slug);
export const getJobs = async () => mock.getJobs();
export const getJob = async (slug: string) => mock.getJob(slug);

/** Products of the public catalogue: no placeholders, no hidden ones (the 3D planner has getPlannerCatalog). */
export const getProducts = async (filters: ProductFilters = {}) => mock.getProducts(filters);
export const getProduct = async (slug: string) => mock.getProduct(slug);
/** Planner catalogue payload (products + materials + style packages). */
export const getPlannerCatalog = async () => mock.getPlannerCatalog();

export const getArticle = async (slug: string) => mock.getArticle(slug);
export const getArticles = async () => mock.getArticles();
export const getClusters = async () => mock.getClusters();
export const getAuthors = async () => mock.getAuthors();
