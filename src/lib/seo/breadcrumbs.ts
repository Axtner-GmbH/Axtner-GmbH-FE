import "server-only";
import { getNavigation, getPage } from "@/lib/data";
import type { NavItem } from "@/lib/data/types";

function flatten(items: NavItem[], out = new Map<string, string>()) {
  for (const i of items) {
    out.set(i.href, i.label);
    if (i.children) flatten(i.children, out);
  }
  return out;
}

/** Breadcrumbs from the URL path, labels from navigation/pages. Last item = current page. */
export async function breadcrumbsFor(path: string, currentLabel?: string) {
  const nav = flatten(await getNavigation());
  const parts = path.split("/").filter(Boolean);
  const crumbs = [{ name: "Home", href: "/" }];
  for (let i = 0; i < parts.length; i++) {
    const href = "/" + parts.slice(0, i + 1).join("/");
    const isLast = i === parts.length - 1;
    let name = isLast && currentLabel ? currentLabel : nav.get(href);
    if (!name) name = (await getPage(href.slice(1)))?.navLabel;
    if (!name && parts[i] === "news") name = "Aktuelles";
    if (!name && parts[i] === "jobs") name = "Jobs";
    if (name) crumbs.push({ name, href: parts[i] === "news" && !isLast ? "/ueber-uns/aktuelles" : parts[i] === "jobs" && !isLast ? "/ueber-uns/jobs" : href });
  }
  return crumbs;
}
