/**
 * Validates Ratgeber/Förderung article JSON files against the zod schema without a full build.
 * Usage: node scripts/validate-articles.mts [file.json ...]   (default: all files in src/content/seed/articles)
 * Checks: schema, fact ids ({{f:id}}) exist, internal links point to known or planned URLs (keyword map), word count.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { articleSchema, factsSchema } from "../src/lib/data/content-schema.ts";

const dir = "src/content/seed/articles";
const files = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f));
const facts = factsSchema.parse(JSON.parse(readFileSync("src/content/seed/facts.json", "utf8")));
const factIds = new Set(Object.keys(facts));
// Fact proposals from content agents (merged into facts.json by the lead): .ai/wave2/facts-*.json
const proposalDir = ".ai/wave2";
for (const f of (() => { try { return readdirSync(proposalDir); } catch { return []; } })().filter((f) => /^facts-.*.json$/.test(f)))
  for (const id of Object.keys(factsSchema.parse(JSON.parse(readFileSync(join(proposalDir, f), "utf8"))))) factIds.add(id);
const map = readFileSync("docs/seo/keyword-map.csv", "utf8");
const planned = new Set([...map.matchAll(/^(\/[^,]*),/gm)].map((m) => m[1]));

let failed = 0;
for (const file of files) {
  const raw = JSON.parse(readFileSync(file, "utf8"));
  const res = articleSchema.safeParse(raw);
  const problems: string[] = [];
  if (!res.success) problems.push(...res.error.issues.map((i) => `schema: ${i.path.join(".")}: ${i.message}`));
  const text = JSON.stringify(raw);
  for (const m of text.matchAll(/\{\{f:([a-z0-9-]+)\}\}/g)) if (!factIds.has(m[1])) problems.push(`unknown fact id: ${m[1]}`);
  const hrefs = [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]).concat((raw.related ?? []).map((r: { href: string }) => r.href));
  for (const h of hrefs) {
    const path = h.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    if (!planned.has(path)) problems.push(`link not in keyword map: ${h}`);
  }
  const SKIP = new Set(["slug", "kind", "cluster", "type", "id", "href", "url", "name", "author", "reviewer", "publishedOn", "updatedOn", "accessedOn", "cta", "intent", "primaryKeyword", "secondaryKeywords", "title", "description", "sources", "image", "related"]);
  const collect = (v: unknown, key = ""): string[] =>
    SKIP.has(key) ? [] : typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap((x) => collect(x)) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => collect(x, k)) : [];
  const words = collect(raw).join(" ").split(/\s+/).filter(Boolean).length;
  const status = problems.length ? "FAIL" : "ok";
  if (problems.length) failed++;
  console.log(`${status}  ${file}  (~${words} words)`);
  for (const p of problems) console.log(`   - ${p}`);
}
process.exit(failed ? 1 : 0);
