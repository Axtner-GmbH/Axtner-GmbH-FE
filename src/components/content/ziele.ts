import "server-only";
import { getAllPageSlugs, getArticles, getJobs, getNews } from "@/lib/data";
import { frappeEnabled } from "@/lib/frappe";
import { isPublishedPath, setLivePaths } from "@/lib/routes";

/**
 * Link check for everything that is rendered from content.
 * Call `await ladeZiele()` once at the top of a page before its content renders. With Frappe connected it hands
 * routes.ts the addresses the data layer really serves (an article that only exists locally would be a 404 there);
 * when Frappe is down the data layer answers with the local content, so the check follows it automatically.
 */
export async function ladeZiele() {
  if (!frappeEnabled()) return;
  const [pages, articles, news, jobs] = await Promise.all([getAllPageSlugs(), getArticles(), getNews(1, 500), getJobs()]);
  setLivePaths([...pages, ...articles.map((a) => a.slug), ...news.items.map((n) => `news/${n.slug}`), ...jobs.map((j) => j.slug)].map((s) => `/${s}`));
}

type Ziel = { label: string; href: string };

const istExtern = (href: string) => /^(#|tel:|mailto:|https?:)/.test(href);

/** true = the link leads somewhere: external, on the same page, or a published page. */
export const zielOk = (href: string) => istExtern(href) || isPublishedPath(href);

/** Names of the overview pages a button may fall back to. */
const UEBERSICHT: Record<string, string> = {
  "/foerderung": "Förderprogramme im Überblick",
  "/ratgeber": "Zum Ratgeber",
  "/ratgeber/waermepumpe": "Ratgeber Wärmepumpe",
  "/ratgeber/heizung": "Ratgeber Heizung",
  "/ratgeber/bad": "Ratgeber Bad",
  "/ratgeber/haustechnik": "Ratgeber Haustechnik",
  "/rechner": "Alle Rechner",
  "/produkte": "Alle Produkte",
  "/leistungen": "Alle Leistungen",
  "/ueber-uns": "Über uns",
};

/** Nearest published overview above a page that does not exist (yet), e.g. /foerderung/xyz → /foerderung. */
function uebersicht(href: string): Ziel | null {
  const segs = href.split(/[?#]/)[0].split("/").filter(Boolean);
  for (let n = segs.length - 1; n > 0; n--) {
    const up = `/${segs.slice(0, n).join("/")}`;
    if (UEBERSICHT[up] && isPublishedPath(up)) return { label: UEBERSICHT[up], href: up };
  }
  return null;
}

/** Button target: the page itself, else its overview page (with that page's name), else null = leave the button out. */
export function ziel<T extends Ziel>(link: T | undefined): T | null {
  if (!link) return null;
  if (zielOk(link.href)) return link;
  const up = uebersicht(link.href);
  return up ? { ...link, ...up } : null;
}

/** Like `ziel`, for a place that must have a button: the contact page is the last resort. */
export const zielOderKontakt = (link: Ziel): Ziel => ziel(link) ?? { label: "Kontakt aufnehmen", href: "/kontakt" };
