# Axtner GmbH – Website & 3D Planer

New website for Axtner GmbH (Heizung & Bad, Bad Wörishofen, since 1975) with its own 3D bathroom and apartment planner.

**Current phase: frontend only.** All content comes from a typed data layer (`src/lib/data`) backed by local mock data (`src/content`). It is shaped like the planned Frappe API, so the backend can be connected later without touching the pages.

- Brief: [docs/Axtner-Website-Planner-Prompt.md](docs/Axtner-Website-Planner-Prompt.md)
- Audit, the source of truth for pages, URLs and forms: `docs/Axtner-GmbH-Website-Dokumentation.pdf`
- Plan and decisions: [docs/PLAN.md](docs/PLAN.md)
- Rules for Claude and Gemini: [AGENTS.md](AGENTS.md)

## Stack

Next.js 16 (App Router, Cache Components, Turbopack) · React 19 · Tailwind CSS 4 · GSAP + Lenis + Motion · three.js / React Three Fiber / drei · Zustand · zod + react-hook-form · jsPDF · Playwright

## Setup

Requires Node.js 20 or newer and npm.

```bash
npm install
cp .env.example .env.local   # optional in the frontend phase
npm run dev                  # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run qa:content` | Content QA report for the editorial seed content (see "Inhalte pflegen") |
| `npm run test:e2e` | Playwright tests (desktop + mobile), after `npm run build`. Starts the server on port 3123. |

## Structure

```
src/
  app/
    (site)/             website pages (header, footer, smooth scroll)
    (planner)/          full-screen 3D planner (/leistungen/planungshilfen/3d-planer)
    actions/            server actions: lead.ts (forms), plan.ts (save/load/submit plans)
    api/                /api/revalidate (Frappe webhook), /api/track (heatmap after consent → Frappe app oekovolt_heatmap), /api/heatmap (visual heatmap view), /api/vitals
    sitemap.ts, robots.ts, opengraph-image.tsx, icon.svg, not-found.tsx
  proxy.ts              real 404 for unknown slugs of dynamic routes (see src/lib/routes.ts)
  components/           blocks, layout, motion, forms, consent, products, planner, three, …
  content/              mock content (pages, news, jobs, catalogue, settings, images)
  lib/
    data/               data layer ("use cache" + cacheTag) and the mock adapter
    planner/            plan schema + migrations, geometry, store (undo/redo), auto-furnishing, templates, PDF
    validation/         zod schemas shared by forms and server actions
    seo/, consent/, motion/
e2e/                    Playwright tests
.ai/image-requests.md   image queue for Gemini
```

## Inhalte pflegen

Editorial content (Ratgeber, Förderung, facts, funding programmes) lives as JSON in `src/content/seed/`, shaped like the planned Frappe DocTypes. The schemas are in `src/lib/data/content-schema.ts`. The mock adapter (`src/lib/data/adapters/mock.ts`) validates every file with zod, so **an invalid file fails the build** with the slug and the zod error. In the current mock phase every content change needs a new build/deploy.

### Add a Ratgeber article

1. Create a JSON file in `src/content/seed/articles/` (copy an existing pillar such as `ratgeber-bad.json`).
2. Import it in `src/content/seed/index.ts` and add it to the `articles` array.
3. Required fields (see `articleSchema`):
   - `slug`: full path without leading slash, e.g. `ratgeber/bad/badsanierung-kosten`. The URL comes from the slug.
   - `kind`: `pillar` · `cluster` · `funding` · `hub`; `cluster`: `waermepumpe` · `heizung` · `bad` · `haustechnik` · `foerderung`
   - `title`: **30–65 characters** (meta title) · `description`: **120–165 characters** (meta description)
   - `h1`, `navLabel`, `eyebrow`, `lead` (answer-first: 2–3 sentences that answer the main search question), `primaryKeyword`, `secondaryKeywords`, `intent`
   - `author` / `reviewer`: ids from `authors.json` · `publishedOn` / `updatedOn`: `YYYY-MM-DD`
   - `image`: `{ "name", "alt" }` – queue the image in `.ai/image-requests.md`
   - `body`: at least 3 nodes – `h2` (needs an `id` for the table of contents), `h3`, `p`, `ul`, `ol`, `checklist`, `table`, `callout` (`info`/`tip`/`warn`), `steps`, `praxis` (`text: null` = not shown; never invent a project), `diagram`, `programs` (ids from `funding-programs.json`), `links`
   - `faq`, `sources` (`title`, `url`, `accessedOn`), `related`, `cta` (`heizung-assistent` · `bad-budget` · `3d-planer` · `kontakt`), optional `disclaimer` (funding/law content) and `noindex`
4. Take the keyword, H1, title and description from `docs/seo/keyword-map.csv` and follow `docs/seo/internal-linking.md`.

### Inline markup in text fields

| Markup | Result |
| --- | --- |
| `[Linktext](/pfad)` | Link. External `https://` links open in a new tab. **A link to a page that is not published yet renders as plain text** and becomes a link automatically once the page exists (`isPublishedPath` in `src/lib/routes.ts`). Link cards (`links`, `related`) to unpublished pages are left out. |
| `**fett**` | Bold |
| `{{f:fact-id}}` | Value from `facts.json`. Unverified facts get a visible `PRÜFEN` marker; a `null` value or an unknown id shows a `[PRÜFEN: …]` marker. |
| `[PRÜFEN: Hinweis]` | Open editorial question, always visible. All markers must be gone before go-live. |

### Update a fact

Prices, rates and legal rules are kept once in `src/content/seed/facts.json` and used everywhere via `{{f:id}}`. Ids use `a-z`, `0-9` and `-`.

```json
"beg-heizung-grund": {
  "value": "30 %",
  "label": "Grundförderung Heizungstausch (KfW 458)",
  "stand": "12/2026",
  "verified": true,
  "source": { "title": "KfW – Heizungsförderung (458)", "url": "https://www.kfw.de/…" },
  "note": "optional: what to check and where"
}
```

- `value`: the shown text, or `null` if there is no value yet
- `source`: the official source (or `null`)
- `stand`: month/year of the last check, format `MM/YYYY`
- `verified`: set to `true` only after checking against the source; this removes the `PRÜFEN` marker

### Funding programmes

`src/content/seed/funding-programs.json`: `id`, `name`, `provider` (`KfW` · `BAFA` · `Pflegekasse` · `Finanzamt` · `Land` · `Kommune`), `bundesland` (or `null`), `topic` (`heizung` · `effizienz` · `barrierefrei` · `steuer` · `beratung`), `amounts` and `conditions` (may use `{{f:…}}`), `status`, `sourceUrl`, `lastVerified` (`YYYY-MM-DD`, `null` = never checked). Show programmes in an article with a `{ "type": "programs", "ids": [...] }` node. Keep the rates themselves in `facts.json`, so they change in one place.

### Revalidation

Only news, jobs, Ratgeber, products and the planner catalogue are read from Frappe. Service pages, homepage, settings, menu, Förderung and budget prices are fixed content in `src/content` and change with a new build; `/foerderung` and the service pages are listed in `src/lib/fixed-pages.ts`.

Frappe calls the revalidation route after a change (tags of fixed content are accepted and have no effect):

```bash
curl -X POST https://<domain>/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"tags":["articles","article:ratgeber/bad"]}'
```

- Auth: header `x-revalidate-secret` must match `REVALIDATE_SECRET` (server env, see `.env.example`); otherwise `401`.
- Tags (1–50 per call): `settings`, `pages`, `news`, `jobs`, `products`, `planner`, `budget`, `articles`, `funding`, `facts`, or a single item `page:<slug>`, `news:<slug>`, `job:<slug>`, `product:<slug>`, `article:<slug>`. Anything else returns `400`.
- Articles, clusters and authors are cached under `articles`, funding programmes under `funding`. Fact values are rendered inside those pages, so after a fact change revalidate `articles` and `pages`.

### Content QA

`npm run qa:content` runs `scripts/content-qa.mjs` and writes the QA report (`npm run qa:content -- <baseUrl> --out docs/seo/qa/wave-N.md`): open `[PRÜFEN]` markers, unverified facts, links to pages of later waves, title/description lengths.

## Connecting Frappe later

1. Set `FRAPPE_URL` and one token per module, `FRAPPE_TOKEN_INHALTE`, `_RATGEBER`, `_NEWS`, `_PLANER`, `_ANFRAGEN`, `_HEATMAP` (server only, never `NEXT_PUBLIC_`; see `.env.example`). Each token belongs to its own Frappe API user that may only call its module (`backend/axtner_web/axtner_web/api_access.py`); create them with `bench --site <site> execute axtner_web.setup.install.create_api_users`.
2. Write `src/lib/data/adapters/frappe.ts` with the same functions as `mock.ts` and switch `source` in `src/lib/data/index.ts`.
3. `submitLead` and `savePlan` / `loadPlan` / `submitPlan` already call `axtner_web.api.*` as soon as the variables are set.
4. Make Frappe call `POST /api/revalidate` with the header `x-revalidate-secret: $REVALIDATE_SECRET` and the body `{"tags":["news","news:<slug>"]}` after changes.
5. Replace the slug list in `src/lib/routes.ts` with a cached API call.

## Images (Gemini workflow)

Claude never generates images. Components already point at their final paths in `/public/images/*.webp`, and until a file exists a calm tinted area is shown in its place. Every image is queued in [.ai/image-requests.md](.ai/image-requests.md) with path, ratio, minimum width, alt text and prompt. Gemini or Antigravity generates them, saves them as `.webp` and ticks them off. Product images and 3D models never come from generated images or from ELEMENTS / elements-show.de: they come only from the GC export (`/data/import`), manufacturer downloads (`/data/models`) or CC0 sources.

## Things Axtner still needs to supply (marked `VERIFY` / placeholder in the code)

- Street address, e-mail address, map coordinates (`src/content/settings.ts`)
- Legal texts for Impressum and Datenschutz (taken over 1:1 from the current site and updated for the new setup)
- Publication dates of the news articles, job texts, budget values for the Bad-Budgetkalkulator
- Real product catalogue (GC export) and 3D models: the catalogue currently holds 31 neutral placeholder products

## Deployment

Any Node host that runs `next start` (e.g. Vercel, or a VPS next to Frappe). Set `NEXT_PUBLIC_SITE_URL` to the production domain. The old URL `/news/vigourderbyaquawash` redirects with 308 to `/news/dusch-wc-nachruesten` (`next.config.ts`).

## Quality checks

- Lighthouse: `npm run build && npm start`, then in Chrome DevTools → Lighthouse → Mobile, for `/`, a service page, `/produkte` and the planner. Targets: LCP < 2.0 s, CLS < 0.05, INP < 200 ms, Accessibility 100.
- Accessibility: one H1 per page, skip link, visible focus, keyboard alternatives for every drag action in the planner (side panel fields, arrow keys, R, Delete, Ctrl+Z / Ctrl+Y), `prefers-reduced-motion` respected.
- Consent: no third-party script loads before consent. Google Maps only loads after "Funktional", Web Vitals only after "Statistik".

### Quick check for article JSON

`node --no-warnings scripts/validate-articles.mts [files]` validates article files against the schema, checks that every `{{f:id}}` exists in `facts.json` and that internal links are URLs from `docs/seo/keyword-map.csv` – without a full build.
