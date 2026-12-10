# Axtner GmbH – Frontend Plan (Phase 1)

Scope: **frontend only** (Next.js + Tailwind + the frontend libraries from the brief). No Frappe yet.
Source of truth: `docs/Axtner-GmbH-Website-Dokumentation.pdf` (55 URLs, 6 forms, findings in chapter 8).

---

## 1. Key decisions

| # | Decision | Why |
|---|----------|-----|
| D1 | **Next.js 16.5** (installed), not 15. Cache Components are on, so data functions use `"use cache"` + `cacheTag()`. Redirects live in `next.config.ts`; `proxy.ts` replaces `middleware.ts` in v16 (only used if needed). | Newest stable version. 16 changes several APIs, so I follow `node_modules/next/dist/docs/`. |
| D2 | **Data layer with mock adapter.** `src/lib/data/` exposes the exact functions from the brief's Frappe API (`getPage`, `getNews`, `getJobs`, `getSettings`, `getProducts`, `getCatalog` …) with zod-typed return values. Today they read local seed files in `src/content/`; later a `frappe` adapter is swapped in behind the same interface. | The frontend is finished and testable now, and the backend plugs in with no page changes. |
| D3 | **Forms → Server Actions.** Validation with zod on client (react-hook-form) and server. Without a backend, the action validates, checks honeypot and consent, and returns success (it logs the payload in dev). | Same UX as production; only the action body changes later. |
| D4 | **Service pages = content blocks.** A block renderer (`hero`, `text-image`, `features`, `steps`, `faq`, `brands`, `cta`, `gallery`, `tiles`) matches the planned `Service Page` DocType (child table: block type + JSON). | One renderer covers 20+ pages; FAQ blocks emit FAQPage JSON-LD automatically. |
| D5 | **Page transitions: React `<ViewTransition>`** (built into React 19.3/Next 16) for shared-element morphs (card → hero) and route slides. **Motion** (the current name of Framer Motion) for layout animations, mega-menu and wizard steps. **GSAP** (+ScrollTrigger, SplitText, all free now) for scroll storytelling. | `<ViewTransition>` works with `<Link>` navigation out of the box and runs on the compositor; Framer's page transitions fight the App Router. ⚠ Deviation from the brief, needs your OK. |
| D6 | **Planner state** in Zustand with an undo/redo middleware (patch-based, so memory stays low); `plan_json` schema in zod with `schemaVersion` + migrations. Persistence today: localStorage + a server action stub. | Matches the brief; backend save drops in later. |
| D7 | **Placeholder 3D assets** = parametric primitives (built in code from width/depth/height) until GLBs from `/data/models/` exist. Materials from CC0 (ambientCG / Poly Haven) are downloaded once into `public/textures/`. | Brief's hard rule: no assets from forbidden sources. |
| D8 | **No third-party scripts.** web-vitals is self-hosted (npm package, finding 9), there are no CDN fonts, and the map loads only after consent. Turnstile is added when the backend exists. | Findings 9, 12, consent rules. |

---

## 2. URL map (all 55 URLs, same slugs)

| URL | Route file | Notes |
|-----|-----------|-------|
| `/` | `app/(site)/page.tsx` | One H1 (fix H2-before-H1), HVACBusiness+Plumber JSON-LD |
| `/leistungen`, `/leistungen/bad`, `/leistungen/heizung`, `/leistungen/haustechnik` | `app/(site)/leistungen/[[...slug]]/page.tsx` | Hubs + all service pages through the block renderer |
| 3 Bad, 5 Heizung (except wartung), 3 Haustechnik, Lüftung/Klima | same catch-all | noindex removed (finding 0); Lüftung expanded (finding 11) |
| `/leistungen/heizung/wartung-und-service` | catch-all + `ServiceForm` block | **adds consent checkbox** (finding 2) |
| `/leistungen/planungshilfen` | `app/(site)/leistungen/planungshilfen/page.tsx` | |
| `…/3d-planer` | `app/(planner)/leistungen/planungshilfen/3d-planer/page.tsx` | Full-screen layout, first-party, never blank (finding 3) |
| `…/heizungsanfrage-assistent` | own page + `HeizungWizard` | |
| `…/bad-budgetkalkulator` | own page + `BadBudgetWizard` | **shows a price range** before contact (finding 14) |
| `…/elements-plus` | own page | Our own showroom entry (styles, brands, links to `/produkte`); H1 added |
| `/samsung-klimaanlage` | own page + `SamsungLeadForm` | Duplicate H2/H3 block removed |
| `/ueber-uns`, `/ueber-uns/partner`, `/ueber-uns/aktuelles` | own pages | |
| `/ueber-uns/jobs` | own page | Job cards are real `<a href>` (finding 8) + quick-apply form |
| 7 root job pages (`/anlagenmechaniker-shk-mwd` …) | `app/(site)/[jobSlug]/page.tsx` | `generateStaticParams` + `dynamicParams = false`, so other root URLs still 404 |
| `/jobs/kaufmnnischermitarbeitermwd` | `app/(site)/jobs/[slug]/page.tsx` | slug kept as-is |
| `/news/*` (16 + 1 duplicate) | `app/(site)/news/[slug]/page.tsx` | `/news/vigourderbyaquawash` → **301** to `/news/dusch-wc-nachruesten` (finding 6); one H1 each (finding 10) |
| `/kontakt`, `/impressum`, `/datenschutz`, `/agb` | own pages | Legal = noindex; `/agb` hidden from footer until content exists (finding 1) |
| **New:** `/produkte`, `/produkte/[slug]` | own pages | Filters (room, brand, style, price), 3D viewer, "Im Planer verwenden", "Angebot anfragen" |
| `sitemap.xml`, `robots.txt`, OG images | `app/sitemap.ts`, `app/robots.ts`, `opengraph-image.tsx` | Generated from the data layer; normal robots (finding 15) |

---

## 3. Folder structure

```
src/
  app/
    layout.tsx                 root: <html lang="de">, fonts, consent provider, skip link
    (site)/layout.tsx          top bar, header + mega-menu, side contact bar, footer, back-to-top
    (site)/…                   routes from §2
    (planner)/layout.tsx       full-screen app shell (no footer), loads planner chunks on demand
    actions/                   server actions: submitLead, savePlan, submitPlan
    api/revalidate/route.ts    webhook stub for later Frappe revalidation (secret header)
    sitemap.ts  robots.ts  opengraph-image.tsx  not-found.tsx  global-error.tsx
  components/
    ui/                        Button, MagneticButton, Input, Select, Radio, Checkbox, Accordion, Dialog, Tooltip
    layout/                    TopBar, Header, MegaMenu, MobileMenu, SideContactBar, Footer, BackToTop, SkipLink
    blocks/                    content-block renderer + one component per block type
    motion/                    SplitReveal, ClipReveal, Parallax, Counter, HorizontalScroll, PinnedStory, Cursor, SmoothScroll
    illustrations/             animated SVGs: Drop, Flame, Sun, HeatPump (own designs)
    forms/                     ContactForm, ServiceForm, SamsungLeadForm, JobApplyForm, Wizard (+ steps), ConsentField
    seo/                       JsonLd, Breadcrumbs
    consent/                   ConsentBanner, ConsentSettings, ConsentGate (placeholder + "aktivieren" button)
    three/                     HeroScene (caustics shader), ProductViewer
  features/planner/
    schema/                    plan.schema.ts (zod), migrations.ts
    store/                     zustand store, history (undo/redo), selectors
    editor2d/                  SVG floor-plan editor: walls, rooms, snapping, dimensions, openings
    view3d/                    R3F scene: room builder, items, lights, decals, walk/dollhouse cameras, rapier
    catalog/                   catalog panel, filters, placeholder item factory
    steps/                     Start, Grundriss, Ausbau, Einrichten, 3D, Kontakt
    export/                    PDF export (lazy)
  lib/
    data/                      types.ts, index.ts (repository), adapters/mock.ts, (later adapters/frappe.ts)
    validation/                zod schemas for forms (clean keys, no umlauts)
    seo/                       metadata helpers, JSON-LD builders
    consent/                   categories, storage (first-party cookie), hooks
    motion/                    tokens.ts, useReducedMotion, gsap registration
  content/                     seed data: settings, pages/*.ts, news/*.ts, jobs/*.ts, products, catalog, budget-rules
  styles/                      tokens.css (colours, type scale, spacing, easing, durations)
public/
  images/  textures/  og/
docs/                          brief, audit PDF, this plan (not public)
```

---

## 4. Libraries to add (Phase 2+)

`gsap`, `@gsap/react`, `lenis`, `motion`, `zustand`, `zod`, `react-hook-form`, `@hookform/resolvers`, `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `@react-three/rapier`, `@google/model-viewer` (product pages, lazy), `web-vitals`, `@react-pdf/renderer` (planner PDF, lazy), `clsx`, `tailwind-merge`; dev: `@playwright/test`, `@lhci/cli`.
Rive/Lottie: only if an illustration needs it. Default is animated inline SVG + GSAP, which costs 0 extra KB.

---

## 5. Design tokens

- **Colours:** `--ink #070604`, `--red #CB241E` (with `--red-600` for text on white ≥ 4.5:1), `--paper #FFFFFF`, warm neutrals `--stone-50…900` (sand/greige), `--water` (cool accent only inside illustrations).
- **Type:** display + text pair via `next/font` (self-hosted at build). Proposal: **Bricolage Grotesque** (display: bold, architectural, warm) + **Inter Tight** (text). Fluid scale with `clamp()`, display up to 9rem on desktop.
- **Grid:** 12 columns, max 1440 px, generous whitespace; section rhythm 8/12/16/24 rem.

---

## 6. Motion design spec

### 6.1 Tokens

| Token | Value | Use |
|-------|-------|-----|
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) | default for entrances, reveals |
| `--ease-in-out` | `cubic-bezier(0.76, 0, 0.24, 1)` (quart) | staging: page transitions, menu open, camera moves |
| `--ease-overshoot` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | wizard steps, drop-in items, toggles |
| `--ease-anticipate` | `cubic-bezier(0.36, 0, 0.66, -0.56)` | wind-up before a big move (button press, card lift) |
| spring (Motion) | `stiffness 400, damping 22, mass 0.8` | magnetic CTAs, drag, squash & stretch |
| `--dur-micro` | 120 ms | hover, focus, press |
| `--dur-short` | 240 ms | small UI (tooltips, toggles) |
| `--dur-medium` | 480 ms | cards, menus, wizard steps |
| `--dur-long` | 800 ms | section reveals, page transitions |
| `--dur-cinematic` | 1200–1600 ms | hero headline, camera fly-in |
| stagger | 40 ms (chars), 80 ms (lines/cards) | overlapping action |

Rules: animate **only `transform`, `opacity`, `clip-path` and shader uniforms**. Exits are about 30 % faster than entrances. Never more than one "hero" motion on screen at once (staging).

### 6.2 Per component

| Component | Motion | Principles |
|-----------|--------|-----------|
| Hero headline | Lines slide up from a clipped mask (`translateY 110% → 0`), chars staggered 40 ms, 1.2 s expo-out. Text is **visible and opaque from first paint** (transform only), so LCP is not delayed. | staging, timing, overlapping action |
| Hero WebGL (caustics) | Mounts after `requestIdleCallback` and fades in over a static poster (the poster is the LCP image). Light reacts slowly to the cursor; it pauses when off-screen. | secondary action, appeal |
| Magnetic CTA | The button follows the cursor up to 12 px (spring). On press it squashes (`scale 1.06, 0.92`) with anticipation, then releases with overshoot. | squash & stretch, anticipation, follow-through |
| Custom cursor (desktop, fine pointer only) | Dot plus a trailing ring (lag 0.15) that grows on links and shows "Ansehen" on cards. | follow-through, arcs |
| Mega-menu | Panel clips down (`clip-path inset`) 480 ms in-out; columns stagger 60 ms; images parallax 8 px. Keyboard: arrow keys, Esc, focus trap. | staging, overlapping action |
| Scroll stories (Bad / Heizung / Haustechnik) | Pinned section scrubbed by ScrollTrigger: tiles fly in on arcs with slight rotation and settle with overshoot; water fills (SVG mask); the heat pump fan spins up (ease-in), then glows. | arcs, timing, exaggeration, solid drawing |
| Badinspiration gallery | Horizontal scroll (pinned), images reveal with clip-path, inner image parallax at 0.85× speed. | staging, depth |
| Counters ("seit 1975") | Count up over 1.6 s expo-out when in view; digits roll vertically. | timing |
| Cards → page hero | `<ViewTransition name="…">` shared element morph, 600 ms in-out; the rest of the page cross-fades. | solid drawing, continuity |
| Illustrations (drop, flame, sun) | Idle loops: the drop stretches before it falls and squashes on landing; the flame flickers on overlapping cycles; the sun rays rotate. Loading states use these. | squash & stretch, secondary action, appeal |
| Wizard | Steps slide 40 px with overshoot plus a fade. The progress bar fills with a spring and its leading dot wobbles (secondary). Answer cards press with anticipation. On submit: confetti from drops/tiles (canvas, 1.2 s), then a check mark draws itself. | overshoot, secondary action, exaggeration |
| FAQ accordion | Height via `grid-template-rows 0fr→1fr` (no layout thrash), chevron rotates with overshoot. | timing |
| Planner drop | The item falls 20 cm, squashes 8 % on contact and settles (spring); auto-furnish drops items one by one, 90 ms apart. | squash & stretch, overlapping action |
| 3D camera | Fly-in to eye level (1.60 m) over 1.4 s in-out along a curved path (arc), looking at the most interesting wall. | arcs, staging |

### 6.3 Reduced motion

`prefers-reduced-motion: reduce` → no Lenis, no pinning (sections render in their final state), no cursor, no parallax, no WebGL loop (poster only), and every reveal becomes a ≤ 200 ms opacity fade. Planner camera moves cut instantly.

---

## 7. Performance & a11y strategy

- Server Components by default; client islands only for motion, forms, menu and planner.
- GSAP, Lenis, three.js and the planner are **dynamic imports**, loaded on interaction or visibility. The home page JS budget is about 120 KB gz before WebGL.
- Images through `next/image` (AVIF/WebP, sizes), fonts with `display: swap` and fallback metrics (CLS).
- Skip link, visible focus ring (`--red` 2 px offset), real `<a href>` everywhere, menus usable by keyboard, every form field labelled, error messages announced (`aria-live`).
- Targets: LCP < 2.0 s, CLS < 0.05, INP < 200 ms, Lighthouse ≥ 95 in all four categories (checked with LHCI in Phase F6).

---

## 8. Frontend phases (stop after each with a demo)

| Phase | Content |
|-------|---------|
| **F1** | This plan ✅ → **waiting for your OK** |
| **F2** | Design tokens, fonts, UI kit, global layout (top bar, header, mega-menu, mobile menu, side bar, footer, back-to-top, consent manager), motion system, data layer + seed data |
| **F3** | All pages: home (hero + scroll stories), block renderer, service pages, news, jobs, legal, products catalog + detail, SEO (metadata, JSON-LD, sitemap, robots, OG, redirects) |
| **F4** | Forms & wizards: Kontakt, Wartung, Samsung, Jobs, Heizungsanfrage-Assistent, Bad-Budgetkalkulator (with price range) |
| **F5** | Planner: 2D single room + save/load → 3D inside view + materials + walk → Ausbau + Einrichten → lights, decals, snapshots, auto-furnish → multi-room wizard, templates, floors → PDF, mobile, performance |
| **F6** | Playwright e2e, Lighthouse report, `.env.example`, README |

---

## 9. Decisions by the owner (answered 2026-12-07)

1. **Fonts:** keep **Montserrat** (the font of the current website), self-hosted via `next/font`. This replaces the pairing proposed in §5.
2. **Content:** use the **real headings and meta data from the audit**; body text is draft copy until the content migration.
3. **Page transitions:** React `<ViewTransition>` approved (D5).
4. **Package manager:** **npm**.
5. Build all frontend phases in one go (F2–F6) without stopping between phases.

---

## 10. Status (2026-12-07)

F2–F6 are built. `npm run lint`, `npm run typecheck` and `npm run build` pass, and 16 of 16 Playwright tests pass on desktop and mobile. All 51 indexable URLs, the 3 legal pages and the redirect respond correctly. Every page has exactly one H1, a canonical URL and a meta description. Unknown slugs return a real 404 via `src/proxy.ts`.

Open, waiting for others:
- **Images:** 70 requests in `.ai/image-requests.md` for Gemini.
- **Axtner:** street address, e-mail, geo, legal texts, news dates, job texts, budget values.
- **Catalogue:** the GC export (`/data/import`) and manufacturer models (`/data/models`) replace the 31 placeholder products.
- **Backend:** Frappe app `axtner_web` (the API names are already used in `src/app/actions/*`).
- **Not yet built from §8 F5:** planner decals, several floors per plan, a physics-based walk mode with wall collision (currently the walk mode is limited to the plan bounds). Lighthouse has not been measured yet.

---

## 11. Brief v2 (SEO + content expansion) – Phase 1b delivered (2026-12-07)

The brief in `docs/Axtner-Website-Planner-Prompt.md` was extended (SEO strategy, ~150 new pages, content expansion, planner additions). FILL IN answers are recorded at the top of that file.

Phase 1b deliverables, **waiting for the owner's OK**:
- `docs/seo/keyword-map.csv` – 191 rows: 54 existing URLs + 137 new (104 certain, 31 conditional, 2 technical)
- `docs/seo/cannibalisation.md` – 17 conflicts with decisions, final page list, deviations from the inventory
- `docs/seo/briefs/` – content briefs for the 4 Ratgeber pillars
- `docs/seo/internal-linking.md` – cluster diagram and linking rules

Earlier decisions that still apply and differ from the brief text:
- Font stays **Montserrat** (owner decision §9), not a new pairing.
- Package manager stays **npm** (owner decision §9), not pnpm.
- Scope stays **frontend only** (CLAUDE.md): Frappe phases (2) are prepared through the typed data layer; seed content will be JSON in `src/content/seed/` shaped like the Frappe DocTypes.
- The planner's existing 2D/3D implementation is extended in Phase 5, not rebuilt.

---

## 12. Phase 1b – Welle 1 (wave 1) status (2026-12-07)

Wave 1 of the content expansion is built (frontend only, mock data). Rows with `wave = 1` in `docs/seo/keyword-map.csv` are covered.

**Done**
- **Content schema** `src/lib/data/content-schema.ts` (zod): facts, rich-text nodes, Ratgeber article, author, funding programme, topic cluster. Mirrors the planned Frappe DocTypes; the mock adapter parses every seed file, so a broken file fails the build.
- **Seed JSON** `src/content/seed/`: `facts.json` (41 facts), `funding-programs.json` (9 programmes), `authors.json`, `clusters.json`, and `articles/` with the 4 Ratgeber pillars (`ratgeber/waermepumpe`, `ratgeber/heizung`, `ratgeber/bad`, `ratgeber/haustechnik`) plus the `/foerderung` hub. Registered in `src/content/seed/index.ts`.
- **Templates** `src/components/content/`: `ArticleView`, `RichText` (inline links, bold, fact tokens, `[PRÜFEN]` markers), `RichNodes` (h2/h3, lists, checklist, table, callout, steps, praxis, diagram, programmes table, link cards), `Toc`, `ReadingProgress`, `Diagrams` (own SVGs).
- **Routes**: `/ratgeber` (hub), `/ratgeber/[...slug]` (pillars now, cluster articles later), `/foerderung` (hub).
- **Service pages expanded** (`src/content/pages/*.ts`): answer-first intro, Richtwert tables, Förderbox, FAQ, related links, praxis placeholders (empty = not shown; never invented projects).
- News articles got related links; job pages got the application steps.
- Navigation, footer and sitemap include the new hubs and pillars. Internal links to pages of later waves render as plain text until the page exists (`isPublishedPath` in `src/lib/routes.ts`).

**Decisions approved by the owner**
- Bad cluster slug is `barrierefreies-bad-planen`.
- `/leistungen/heizung/foerderung-heizung` is the service page "we handle your funding application" (Förderantrag-Service); the informational funding content lives under `/foerderung`.
- `/badinspiration/kleine-baeder` is dropped (covered by `/ratgeber/bad/kleines-bad-gestalten`, cannibalisation #9).
- `/badinspiration` redirects 301 to `/leistungen/bad/badinspiration-und-musterbaeder` (decided; the redirect is not yet in `next.config.ts`).
- The 5 glossary terms JAZ, Hydraulischer Abgleich, Vorwand, Bodengleich and Heizlast stay anchors on `/glossar` (linking to their Ratgeber page), no own term pages (cannibalisation #7, #8).
- `/standorte/kaufbeuren` and `/standorte/memmingen` get no own `LocalBusiness` schema (partner showrooms, not Axtner sites).

**Open**
- **Facts:** all 41 facts are `verified: false`; the 11 price/cost facts are `value: null` and show a `[PRÜFEN]` marker. Every fact and every funding programme (`lastVerified: null`) must be checked against its official source before go-live.
- **Reviewer:** author `fachpruefer` is a placeholder (`confirmed: false`); Axtner has to name a real person with qualification.
- **Images:** the wave-1 article and hub images are queued in `.ai/image-requests.md` for Gemini.
- **QA report:** `docs/seo/qa/wave-1.md`, produced by `npm run qa:content` (`scripts/content-qa.mjs`, being added) – counts `[PRÜFEN]` markers, unverified facts, link targets of later waves, title/description lengths.

**Next waves (from `docs/seo/keyword-map.csv`)**
- **Wave 2 (34 URLs):**
  - Wärmepumpe clusters (10): `kosten`, `altbau`, `luft-wasser`, `sole-wasser-erdwaerme` (priority high); `lautstaerke-abstand`, `stromverbrauch-stromtarif`, `mit-photovoltaik`, `mit-heizkoerpern`, `jaz-cop-erklaert`, `wartung`.
  - Bad clusters (18): `badsanierung-kosten`, `badsanierung-ablauf-dauer`, `badplanung-checkliste`, `kleines-bad-gestalten` (high); `bodengleiche-dusche`, `barrierefreies-bad-planen`, `badewanne-oder-dusche`, `gaeste-wc-gestalten`, `fliesen-auswahl`, `bad-ohne-fliesen`, `badmoebel-auswahl`, `masse-im-bad`, `vorwandinstallation`, `wc-arten`, `badbeleuchtung-planen`, `badheizkoerper`, `lueftung-schimmel-im-bad`, `badtrends`.
  - Rechner (6): `/rechner` hub + `waermepumpe-kosten`, `heizungsfoerderung`, `heizkostenvergleich`, `fliesenbedarf`, `heizlast-schaetzung`.
- **Wave 3 (36 URLs):** 14 Heizung clusters, 7 Haustechnik clusters, 7 `/foerderung/*` articles (heizungsfoerderung, foerderung-badsanierung, zuschuss-barrierefreies-bad, steuerbonus-sanierung, bafa-einzelmassnahmen, sanierungsfahrplan-isfp, bundeslaender) and 8 Bundesland pages (only with a verified programme).
- **Wave 4 (61 URLs):** glossary, `/badinspiration/*` styles, product categories and brands (after the GC import), `/ueber-uns/*` trust pages, `/referenzen` (noindex until real projects), `/faq`, `/deutschlandweit/*`, and the location pages `/standorte`, `/standorte/bad-woerishofen` (LocalBusiness), `/standorte/kaufbeuren`, `/standorte/memmingen`, `/einzugsgebiet`, plus the `/badinspiration` 301.

## 13. Wave 2 status (2026-12-07)

**Done**
- 28 cluster articles as seed JSON in `src/content/seed/articles/` (registered in `src/content/seed/index.ts`):
  - Wärmepumpe (10): kosten, altbau, luft-wasser, sole-wasser-erdwaerme, lautstaerke-abstand, stromverbrauch-stromtarif, mit-photovoltaik, mit-heizkoerpern, jaz-cop-erklaert, wartung.
  - Bad (18): badsanierung-kosten, badsanierung-ablauf-dauer, badplanung-checkliste, kleines-bad-gestalten, bodengleiche-dusche, barrierefreies-bad-planen, badewanne-oder-dusche, gaeste-wc-gestalten, fliesen-auswahl, bad-ohne-fliesen, badmoebel-auswahl, masse-im-bad, vorwandinstallation, wc-arten, badbeleuchtung-planen, badheizkoerper, lueftung-schimmel-im-bad, badtrends.
  - Each 1,450–2,000 words, answer-first lead, hidden praxis placeholder, FAQ, 3–5 official sources, internal links per the keyword map (links to later-wave URLs render as plain text until published).
- Pillars list their cluster articles ("Alle Artikel zum Thema", in the TOC).
- `/rechner` hub + 5 calculators (waermepumpe-kosten, heizungsfoerderung, heizkostenvergleich, fliesenbedarf, heizlast-schaetzung): pure functions in `src/lib/rechner/`, client islands in `src/components/rechner/`, parameters with source/Stand in `src/content/seed/rechner.json` (schema `src/lib/data/rechner-schema.ts`). Prices are never defaulted: the user enters own offer/energy prices.
- facts.json: 114 new facts from the content agents merged (4 duplicates folded), all `verified: false`; all new price facts `null`.
- `scripts/validate-articles.mts` (`node --no-warnings scripts/validate-articles.mts`): schema, fact ids, links against the keyword map, word count – without a full build.
- 33 image requests queued (28 articles + 5 calculators).
- Nav: "Rechner" in the Ratgeber menu and footer; sitemap; e2e `e2e/rechner.spec.ts`; QA report `docs/seo/qa/wave-2.md`.

**Open (for Axtner / editors)**
- Verify facts before go-live, especially: BEG rates after the 21.07.2026 reform (70 vs 80 % cap, Klimabonus after 31.01.2027, 20-year rule, Effizienzbonus), F-Gase 2027 limits for monoblock units (EU 2024/573 Annex IV), DIN VDE 0100-701:2025-06 IP classes (IPX4 vs IPX5), DIN 18534 class for level-access shower floors, UBA water figures, Swiss (BFE) efficiency/heat-load values in the calculators → replace with German sources.
- All price facts and the Fliesen-Verschnitt default need Axtner data.
- Badtrends title kept without year (keyword map wanted "Badtrends 2027").

## 14. Design v3 (brief "Design, Uniqueness & Engagement") – status (2026-12-08)

Decisions: type option **C** (Albert Sans display/UI + Literata long-form, self-hosted via `next/font`), signature element **A "Die Leitung"**, all template tells removed. Plan: `docs/design/DESIGN-PLAN.md`.

Built:
- Tokens in `src/app/globals.css`: kalk, keramik, ink, schiefer, signal, wasser, kupfer, eiche, fuge (old names are aliases), radius chip/card/float, shadow-1/2/3, easings flow/settle/snap/anticipate, `label` / `figure` / `measure` utilities. `cn()` knows the custom tokens (tailwind-merge config in `src/lib/utils.ts`).
- Removed: ALL-CAPS eyebrows, " · " meta strings, `data-reveal` fade-ups (RevealObserver deleted), custom cursor, marquee, wobble, scroll cue, SplitHeadline accent word, decorative parallax, image zoom on hover, red CTA slab, dark reading sections (dark only in the home hero / 3D).
- Die Leitung (`src/components/signature/Leitung.tsx`): TOC + reading progress on all guides and Förderung pages (water = Bad, heat = Heizung, both = Wärmepumpe/Haustechnik/Förderung); mobile = top line + "Inhalt" bottom sheet. Also in calculator forms (segment per completed group, result panel = outlet), wizard progress, Steps blocks, 404.
- Signature interactions (`src/components/signature/`): MiniBad (home hero, SVG phase 1, hands choices to the planner via query string – planner does not read them yet), FoerderFinder (/foerderung), Temperaturhub (/ratgeber/waermepumpe), AbstandLautstaerke (/ratgeber/waermepumpe/lautstaerke-abstand), HausSchnitt (/leistungen/heizung), WegDesWassers (/leistungen/haustechnik), dripping-tap 404. All figures come from facts.json and show PRÜFEN while unverified.
- Verified: tsc, eslint, build, 47/47 e2e, content QA 91 pages / 0 flags (`docs/seo/qa/design-v3.md`), screenshots at 390/768/1440 reviewed.

Open (DESIGN-PLAN §9 steps 6–7):
- MiniBad as R3F 3D scene; planner reading `?fliese=&armatur=&licht=`.
- Bad: before/after slider + style picker (needs real project photos); product `<model-viewer>` + "Passt das in mein Bad?"; Standorte "Jetzt geöffnet"; job "Ein Tag als …" (needs Axtner content).
- Tickable/printable checklists, glossary popovers, sortable tables (wave 4).
- Site search (Pagefind, "/" or Ctrl+K), "Zuletzt angesehen", quizzes (`/quiz/*`, add to keyword map), consent-gated measurement events.
- Missing images still in `.ai/image-requests.md` (e.g. showroom on the home page renders empty until Gemini delivers).

### 14.1 Interaction round (2026-12-08)

Done and verified (tsc, eslint, build, 47/47 e2e, content QA 91 pages / 0 flags: `docs/seo/qa/design-v4.md`):

- **Page hero** (all inner pages): content centred, image opens once on load, pipe base line draws across.
- **Scroll entrances, CSS only** (`.rise`, `.reveal`, `.leitung-draw`, `.leitung-drop` in `globals.css`): scroll-driven animations; without browser support or with reduced motion the content is simply visible.
- **Home**: three trades as expanding panels with deep links; pipe draws in on scroll.
- **Buttons** fill from the bottom on hover (`ui/Button.tsx`).
- **Opening status** (`layout/OpenStatus.tsx`): "Jetzt geöffnet bis …" from the regular hours, Europe/Berlin. Public holidays are not known.
- **Mobile dock** (`layout/MobileDock.tsx`): Anrufen / 3D-Planer / Anfrage; hidden on contact, planning tools and calculators.
- **Search** (`search/SiteSearch.tsx`, `/api/search`, `lib/search-index.ts`): Strg/⌘+K or "/", first-party index from the data layer.
- **Checklists** (`content/Checklist.tsx`): tickable, progress, print; ticks stay in localStorage (no consent category needed, nothing is sent).
- **HausSchnitt**: rooms, heat-loss arrows and emitters react to the answers (schematic, no numbers).
- **Home hero 3D mini-bath** (`signature/MiniBad*.tsx`): works; fine-tuning parked until the static pages are signed off.

Open:

- Mention the checklist localStorage entry in the Datenschutz text. [PRÜFEN: Wortlaut mit Axtner/Datenschutz abstimmen]
- Opening status ignores public holidays and company holidays.
- 3D planner does not read `?fliese=&armatur=&licht=` from the hero yet.
- Missing images (Gemini): `showroom`, `rechner*`.

### 14.2 3D and animation round (2026-12-08)

Done and verified (tsc, eslint, build, 47/47 e2e, content QA: `docs/seo/qa/design-v5.md`):

- **Klima-Planer** (`/leistungen/planungshilfen/klima-planer`, `components/klima/*`, `lib/klima/kuehllast.ts`): rooms by size, 3D interior with indoor units and air stream, rough cooling load, number and class of units, quote request via `submitLead("kontakt")`. No prices.
- **SolarHaus** (`signature/SolarHaus.tsx`, `SolarScene.tsx`) on `/leistungen/haustechnik/photovoltaik`: 3D cutaway house, five installation steps, time-of-day slider with current flow.
- **BadVerwandlung** (`signature/BadVerwandlung.tsx`) on `/leistungen/bad/badmodernisierung`: five stages with scrubber. Shows a drawn sequence until Gemini delivers `bad-ablauf-1…5.webp` (and optionally `videos/bad-ablauf.mp4`); then photos and film appear automatically.
- **3D planner → realistic image** (`planner/RealRender.tsx`, `POST /api/planner/render`): server-side Gemini call, key in `GEMINI_API_KEY`. Without key: 503 and a notice in the planner.
- **PDF "Planungsmappe"** (`lib/planner/pdf.ts`): redesigned cover, key figures, plan on grid, tables, estimate box, next step. Uses the AI image when one exists.

Open:

- [PRÜFEN] Klima rule-of-thumb values (60/75/100 W/m², 100 W per person, roof ×1.15, unit classes) are unverified.
- [PRÜFEN] Gemini call never ran with a real key (request shape taken from the docs on 2026-12-08). Test after setting `GEMINI_API_KEY`.
- Datenschutz text: mention the transfer of the 3D image to Google for the AI image.
- Rate limit of the render route is in-memory per instance: replace before production.

## 14.3 Homepage round (2026-12-08)

Built from `docs/design/HOME-PLAN.md`. Sections on `/`, in order: hero, situation picker, Leistungen material panels, house cutaway, Heizwetter (live DWD and SMARD data), Bad-Budget mini calculator, 3D-Planer teaser, Badstile gallery, process, Wartung dial, story timeline, brands, Karriere band, news, FAQ, contact (two-step form, source `home`). The showroom section was removed on the client's request (components remain in `src/components/home/ausstellung/`).

Shell additions (all pages): utility bar with mail and "Termin vereinbaren", header shrink, mega-menu keyboard arrows and preview image, custom cursor, tile-wipe page curtain, footer wordmark, "Qualität" toggle, device tier (`src/lib/motion/tier.ts`), `useSection` (`src/lib/motion/useSection.ts`).

Checked: tsc, eslint, build, 51/51 e2e. Not done: shared WebGL canvas with drei `<View>`, gallery WebGL distortion, planner frame sequence, Rive (SVG + GSAP used instead), Lighthouse / axe / fps reports, 768 px screenshots, README section. Off behind flags: Referenzen, crew and fleet.

Open before launch: all `[PRÜFEN]` markers (milestone years, budget Richtwerte and Stand, FAQ answers on duration / service area / emergency, street address); SMARD licence is under review at the source and its JSON endpoint is undocumented; "how we work" sentences and the Ablauf wording need client confirmation.
