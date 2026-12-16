/**
 * Seed content (JSON) as it will be loaded into Frappe by `bench --site … execute axtner_web.import_content`.
 * The files stay plain JSON; the mock adapter validates them with src/lib/data/content-schema.ts.
 * Add a new article: put its JSON file into ./articles – it is picked up automatically (schema: src/lib/data/content-schema.ts).
 * Add a new topic: add it to clusters.json and give its overview article kind "pillar".
 */
import facts from "./facts.json";
import fundingPrograms from "./funding-programs.json";
import authors from "./authors.json";
import clusters from "./clusters.json";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/** Every JSON file in ./articles is an article – no list to maintain (server-only: read once when this module loads, so a running dev server needs a change in this file to see new or edited articles). */
const dir = path.join(process.cwd(), "src/content/seed/articles");
const articles: unknown[] = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")));

export const seed = {
  facts,
  fundingPrograms,
  authors,
  clusters,
  articles,
};
