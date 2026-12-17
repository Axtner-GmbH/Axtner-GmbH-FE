/**
 * Pages whose content is part of the website (src/content) and never read from Frappe: all service pages and Förderung.
 * Other fixed pages have their own route file (STATIC_PAGES in routes.ts).
 */
export const isFixedPath = (path: string) => /^\/(leistungen|foerderung)(\/|$)/.test(path);
