/**
 * "Last changed" dates of the fixed pages, for the sitemap (src/content/lastmod.json).
 *   npx tsx scripts/content-dates.ts
 * Run it after changing a text in src/content. A page gets today's date only when its content really changed
 * (compared by a hash), so search engines are never told about a change that did not happen.
 * A page seen for the first time starts with the date of the last commit of its source file.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { home } from "../src/content/home";
import { planerFaq } from "../src/content/planer";
import rechner from "../src/content/seed/rechner.json";
import { RECHNER } from "../src/lib/rechner/katalog";
import { getAllPageSlugs, getArticles, getPage } from "../src/lib/data/adapters/mock";
import { isFixedPath } from "../src/lib/fixed-pages";

const OUT = join(process.cwd(), "src", "content", "lastmod.json");
const old: Record<string, { hash: string; date: string }> = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const today = new Date().toISOString().slice(0, 10);
const gitDate = (...files: string[]) => execFileSync("git", ["log", "-1", "--format=%cs", "--", ...files], { encoding: "utf8" }).trim() || today;

const PAGES = join("src", "content", "pages");
const pageFile = (slug: string) => readdirSync(PAGES).map((f) => join(PAGES, f)).find((f) => readFileSync(f, "utf8").includes(`slug: "${slug}"`));

const next: typeof old = {};
function page(path: string, content: unknown, ...sources: (string | undefined)[]) {
  const hash = createHash("sha1").update(JSON.stringify(content)).digest("hex").slice(0, 12);
  const before = old[path];
  next[path] = { hash, date: before ? (before.hash === hash ? before.date : today) : gitDate(...(sources.filter(Boolean) as string[])) };
}

for (const slug of getAllPageSlugs()) page(`/${slug}`, getPage(slug), pageFile(slug));
page("/", home, join("src", "content", "home.ts"), join("src", "content", "home"));
page("/leistungen/planungshilfen/3d-planer", planerFaq, join("src", "content", "planer.ts"));
for (const r of RECHNER) page(`/rechner/${r.slug}`, [r, rechner], join("src", "lib", "rechner", "katalog.ts"), join("src", "content", "seed", "rechner.json"));
// Förderung articles carry their own date (updatedOn); listed here only so a missing one is noticed
for (const a of getArticles()) if (isFixedPath(`/${a.slug}`) && !a.updatedOn) throw new Error(`${a.slug}: updatedOn fehlt`);

writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
const changed = Object.entries(next).filter(([p, v]) => old[p] && old[p].hash !== v.hash).map(([p]) => p);
console.log(`${Object.keys(next).length} Seiten, heute geändert: ${changed.length ? changed.join(", ") : "keine"}`);
