import { z } from "zod";

/**
 * Schemas for the editorial seed content in src/content/seed/*.json.
 * They mirror the planned Frappe DocTypes (Ratgeber Article, Funding Program, Author, Topic Cluster)
 * and the facts registry (one place to update prices, rates and legal rules).
 * The mock adapter parses every seed file with these schemas, so a broken file fails the build.
 *
 * Inline markup inside text strings (rendered by <RichText>):
 *   [Linktext](/pfad)      internal or external link; an internal link to a page that is not published yet renders as plain text
 *   **fett**               strong
 *   {{f:fact-id}}          value from facts.json; unverified facts get a visible [PRÜFEN] marker
 *   [PRÜFEN: Hinweis]      open editorial question, always visible and counted by the content QA report
 */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const factSchema = z.object({
  /** Shown text, e.g. "30 %". null = no value yet (shown as a [PRÜFEN] marker). */
  value: z.string().nullable(),
  label: z.string(),
  /** Month/year of the last check, e.g. "12/2026". */
  stand: z.string().regex(/^\d{2}\/\d{4}$/),
  verified: z.boolean(),
  source: z.object({ title: z.string(), url: z.string().url() }).nullable(),
  /** Editor note: what has to be checked and where. */
  note: z.string().optional(),
});
export type Fact = z.infer<typeof factSchema>;
export const factsSchema = z.record(z.string().regex(/^[a-z0-9-]+$/), factSchema);

export const richNodeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("h2"), text: z.string(), id: z.string().regex(/^[a-z0-9-]+$/) }),
  z.object({ type: z.literal("h3"), text: z.string() }),
  z.object({ type: z.literal("p"), text: z.string() }),
  z.object({ type: z.literal("ul"), items: z.array(z.string()).min(1) }),
  z.object({ type: z.literal("ol"), items: z.array(z.string()).min(1) }),
  z.object({ type: z.literal("checklist"), title: z.string().optional(), items: z.array(z.string()).min(1) }),
  z.object({
    type: z.literal("table"),
    caption: z.string(),
    head: z.array(z.string()).min(2),
    rows: z.array(z.array(z.string())).min(1),
    note: z.string().optional(),
  }),
  z.object({
    type: z.literal("callout"),
    variant: z.enum(["info", "tip", "warn"]),
    title: z.string(),
    text: z.string(),
  }),
  z.object({
    type: z.literal("steps"),
    items: z.array(z.object({ title: z.string(), text: z.string(), duration: z.string().optional() })).min(2),
  }),
  /** Placeholder for a real Axtner project. Empty text = nothing is shown (never invent a project). */
  z.object({ type: z.literal("praxis"), title: z.string().optional(), text: z.string().nullable() }),
  /** Own SVG illustrations (src/components/content/Diagrams.tsx). */
  z.object({ type: z.literal("diagram"), name: z.enum(["waermepumpe-kreislauf"]), caption: z.string() }),
  /** Table of funding programmes from funding-programs.json. */
  z.object({ type: z.literal("programs"), ids: z.array(z.string()).min(1) }),
  /** Link cards (descriptive anchors). Unpublished targets are left out. */
  z.object({
    type: z.literal("links"),
    title: z.string().optional(),
    items: z.array(z.object({ label: z.string(), href: z.string(), text: z.string().optional() })).min(1),
  }),
]);
export type RichNode = z.infer<typeof richNodeSchema>;

const faqSchema = z.object({ question: z.string(), answer: z.string() });

export const articleSchema = z.object({
  /** Full path without leading slash, e.g. "ratgeber/waermepumpe" */
  slug: z.string().regex(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/),
  kind: z.enum(["pillar", "cluster", "funding", "hub"]),
  /** Topic id from clusters.json, or "foerderung". New topics need no code change. */
  cluster: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(30).max(65),
  description: z.string().min(120).max(165),
  h1: z.string(),
  navLabel: z.string(),
  eyebrow: z.string(),
  /** Answer-first intro: 2–3 sentences that answer the main search question. */
  lead: z.string(),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()),
  intent: z.string(),
  author: z.string(),
  reviewer: z.string(),
  publishedOn: isoDate,
  updatedOn: isoDate,
  image: z.object({ name: z.string(), alt: z.string() }),
  body: z.array(richNodeSchema).min(3),
  faq: z.array(faqSchema),
  sources: z.array(z.object({ title: z.string(), url: z.string().url(), accessedOn: isoDate })),
  related: z.array(z.object({ label: z.string(), href: z.string(), text: z.string().optional() })),
  cta: z.enum(["heizung-assistent", "bad-budget", "3d-planer", "kontakt"]),
  /** Legal/tax disclaimer (funding and law content). */
  disclaimer: z.boolean().default(false),
  noindex: z.boolean().default(false),
  /** Shown under "Kurz beantwortet" on the Ratgeber overview (a question people ask often). */
  haeufig: z.boolean().default(false),
});
export type Article = z.infer<typeof articleSchema>;

export const authorSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["Organization", "Person"]),
  role: z.string(),
  qualification: z.string().nullable(),
  bio: z.string(),
  /** false = placeholder until Axtner names a real person (FILL IN). */
  confirmed: z.boolean(),
});
export type Author = z.infer<typeof authorSchema>;

export const fundingProgramSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(["KfW", "BAFA", "Pflegekasse", "Finanzamt", "Land", "Kommune"]),
  bundesland: z.string().nullable(),
  topic: z.enum(["heizung", "effizienz", "barrierefrei", "steuer", "beratung"]),
  /** Short summary of rates/amounts; may contain {{f:…}} tokens. */
  amounts: z.string(),
  conditions: z.string(),
  status: z.string(),
  sourceUrl: z.string().url(),
  /** Date of the last check against the official source; null = never verified. */
  lastVerified: isoDate.nullable(),
});
export type FundingProgram = z.infer<typeof fundingProgramSchema>;

export const clusterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  pillar: z.string(),
  description: z.string(),
  service: z.string(),
  /** Topic colour: wasser (Bad), kupfer (Heizung), schiefer (neutral), eiche (warm). */
  tone: z.enum(["wasser", "kupfer", "schiefer", "eiche"]).default("schiefer"),
});
export type Cluster = z.infer<typeof clusterSchema>;
