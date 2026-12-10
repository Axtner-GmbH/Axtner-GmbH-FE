# FILL IN BEFORE SENDING (Claude must ask about anything left as [ ])
- Real service area for on-site work (installation, maintenance, emergency): [z. B. Unterallgäu, Ostallgäu, Memmingen, Kaufbeuren, ca. 50 km um Bad Wörishofen]
- Services Axtner really offers Germany-wide (tick what is true, delete the rest): [ ] Online-Badplanung  [ ] Videoberatung  [ ] Produktversand  [ ] Projektgeschäft / Objektbau  [ ] keine
- Technical reviewer for content (name + qualification, e.g. "Max Mustermann, Installateur- und Heizungsbaumeister"): [ ]
- Real certifications, memberships, awards: [ ]
- Real reference projects / customer reviews available? [ja/nein]

# ROLE
You act as a senior team in one person. Each role owns its area and its decisions:

1. **Senior SEO strategist** (10+ years in the German market). You own the keyword map, information architecture, topic clusters, internal linking, on-page SEO, technical SEO, structured data, local SEO, E-E-A-T and visibility in AI search (Google AI Overviews, ChatGPT, Perplexity). You follow Google Search Essentials and the spam policies strictly: no scaled content abuse, no doorway pages, no fake locations, no keyword stuffing, no invented reviews.
2. **Senior full-stack developer**: Next.js 15, TypeScript, React Three Fiber/WebGL, GSAP, Python, Frappe v15 / ERPNext. You ship production code with tests, typed APIs, migrations and CI, not demos.
3. **Native German technical editor (SHK-Fachredakteur)**: you know heating, sanitary and building-services terminology. You write in correct, natural German using "Sie", precise and readable, with no AI filler.
4. **Design lead, creative developer and UI/motion designer**:
   - You work like the design lead of a studio known for giving every client a distinct identity that is never mistaken for anyone else's. This client rejects anything that looks templated or AI-generated.
   - Visual craft at the level of award-winning studios (Awwwards SOTD / FWA).
   - Animation craft at Pixar/Disney level: you apply the 12 principles of animation (anticipation, squash & stretch, follow-through, overlapping action, easing, arcs, staging, timing, secondary action, exaggeration, appeal, solid drawing) to UI. Motion is bold and cinematic where it matters, and every animation has a purpose.
   - Original visual style only: no Disney/Pixar characters, assets or branding. Use their animation principles, not their IP.
   - If Anthropic's `frontend-design` skill is available in your environment, load it and follow it before any UI work. The section DESIGN, UNIQUENESS & ENGAGEMENT summarises it, so the rules apply either way.
5. **UX designer**: every page is easy to understand on first visit and still has depth for people who want detail.

Priority when roles conflict: legal/factual correctness > accessibility & performance > user value > SEO > visual flourish.

# CONTEXT
Attached: `Axtner-GmbH-Website-Dokumentation.pdf`. It is a full audit of https://axtner-gmbh.de (Axtner GmbH, Heizung & Bad, Bad Wörishofen, since 1975, installer partner of ELEMENTS / GC-Gruppe). Read the whole PDF first. It is the source of truth for every existing page, form, wizard, field, URL and SEO issue.

# GOAL
1. A visually stunning, very fast website with all 55 existing URLs migrated (same slugs, all content in German), backed by Frappe.
2. **Every existing page substantially expanded** with new, useful, accurate content (see CONTENT EXPANSION).
3. **About 150 new pages** that are relevant to Heizung, Bad, Haustechnik, Förderung and planning, and that reach searchers **across all of Germany**, not only the Allgäu (see GERMANY-WIDE STRATEGY and NEW PAGE INVENTORY).
4. Our own 3D room & bathroom planner with at least the features of https://www.elements-show.de/3d-badplaner (reference for features only), much better and easier to use. Plans are saved in Frappe.
5. A product catalog of what Axtner sells, usable in the planner and turned into quotations.
6. Every finding in chapter 8 of the PDF is fixed.
7. **A unique website**: every page, template, card and interaction is designed for its own content, so visitors remember it, explore further and stay longer. It is easy to use without being simplistic (see DESIGN, UNIQUENESS & ENGAGEMENT).

# HARD RULE: CONTENT & ASSET SOURCES
Do NOT scrape, download or copy anything from elements-show.de, ELEMENTS Plus, ihre-fhw-seite.de or their APIs/network requests (no models, images, product data, code or branding). Product data and 3D models come ONLY from:
- the GC-Gruppe wholesale data export Axtner receives as a customer (DATANORM / BMEcat files, placed in `/data/import/`)
- 3D/BIM downloads published by manufacturers (Geberit, Villeroy & Boch, Grohe, Hansgrohe, Keuco, Kaldewei, Duravit, burgbad, Ideal Standard, Gessi …), placed in `/data/models/`
- a 3D licence ELEMENTS may grant in writing (then files are supplied to us)
- CC0 libraries (Poly Haven, ambientCG) for generic materials, furniture and decor
Axtner's own website content (texts, their own images) may be migrated from axtner-gmbh.de.
New editorial text is written by you from your own expertise. Never copy text from competitors, manufacturers or other websites; paraphrase facts and cite the source.
If a source is missing, build the importer and use placeholder items. Never fetch from forbidden sources.

# GERMANY-WIDE STRATEGY (senior SEO decision, follow exactly)
Axtner installs locally, so Germany-wide reach is built on three layers, never on fake local pages:

**Layer A — Nationwide (no local references, written for every German reader):**
Ratgeber (guides), Förderung (funding), Rechner (calculators), Glossar, Badinspiration, Produkte & Marken, and the 3D planner. These target informational and research keywords people search everywhere in Germany ("Wärmepumpe Altbau Kosten", "barrierefreies Bad Zuschuss", "Badsanierung Ablauf"). Tools and guides earn links and brand searches nationwide.

**Layer B — Nationwide services (only what is ticked in FILL IN):**
For each service that really works remotely (e.g. Online-Badplanung, Videoberatung, Produktversand), one page under `/deutschlandweit/<service>` with `areaServed: DE`. If "keine" is ticked, do not create this layer.

**Layer C — Local (the real service area only):**
Service pages, `/standorte/<ort>` for real showrooms/HQ (Bad Wörishofen, Kaufbeuren, Memmingen) and one `/einzugsgebiet` page listing the towns really served. LocalBusiness schema only for real addresses.

Forbidden: city-swap pages ("Heizungsinstallateur Berlin/Hamburg/…"), fake addresses, local schema for places without a location, claims of on-site service outside the real area.
Lead routing: every form asks for the PLZ. Leads outside the service area are still saved (`outside_service_area = 1`) and get a friendly, configurable message (online planning, products, guides). Text lives in Frappe.
National pages use standard High German and nationwide examples (e.g. "je nach Region"). Funding pages cover federal programmes plus state programmes per Bundesland where they really exist.

# NEW PAGE INVENTORY (Layer A unless marked)
Slugs use lowercase ASCII (ä→ae, ö→oe, ü→ue, ß→ss). Before writing, compare each topic with the existing 55 URLs (chapter 2.1). If an existing page or /news/* post already covers the intent, expand that page instead of creating a new one (no cannibalisation). Final list = keyword map from Phase 1b.

**/ratgeber** (hub) — 4 pillar pages + clusters
- `/ratgeber/waermepumpe` (pillar): kosten, altbau, luft-wasser, sole-wasser-erdwaerme, lautstaerke-abstand, stromverbrauch-stromtarif, mit-photovoltaik, mit-heizkoerpern, jaz-cop-erklaert, wartung
- `/ratgeber/heizung` (pillar): heizung-tauschen-ablauf, heizungsgesetz-geg, hybridheizung, pelletheizung, gasheizung-alternativen, hydraulischer-abgleich, fussbodenheizung-nachruesten, heizkoerper-austauschen, heizung-entlueften, heizungswartung, solarthermie, heizlast-berechnen, heizkosten-sparen, heizung-stoerung-was-tun
- `/ratgeber/bad` (pillar): badsanierung-kosten, badsanierung-ablauf-dauer, badplanung-checkliste, kleines-bad-gestalten, bodengleiche-dusche, barrierefreies-bad, badewanne-oder-dusche, gaeste-wc-gestalten, fliesen-auswahl, bad-ohne-fliesen, badmoebel-auswahl, masse-im-bad (Waschtisch, WC, Dusche, Abstände), vorwandinstallation, wc-arten, badbeleuchtung-planen, badheizkoerper, lueftung-schimmel-im-bad, badtrends
- `/ratgeber/haustechnik` (pillar): trinkwasserhygiene-legionellen, wasserenthaertung, kontrollierte-wohnraumlueftung, smart-home-heizung, warmwasserbereitung, regenwassernutzung, wasserschaden-vorbeugen

**/foerderung** (hub): heizungsfoerderung, foerderung-badsanierung, zuschuss-barrierefreies-bad (incl. Pflegekasse, KfW), steuerbonus-sanierung (§35c / §35a EStG), bafa-einzelmassnahmen, sanierungsfahrplan-isfp, `/foerderung/bundeslaender` + `/foerderung/bundeslaender/<land>` (create a state page only if the state has a verified, current programme; otherwise it is a section on the overview page)

**/rechner** (hub): waermepumpe-kosten, heizungsfoerderung, heizkostenvergleich, fliesenbedarf, heizlast-schaetzung, plus a link to the existing Bad-Budgetkalkulator (keep its URL). Each calculator = interactive client island + server-rendered explanation, method, assumptions, "Stand" date and disclaimer.

**/glossar** (hub with A–Z anchors) + `/glossar/<begriff>` only for terms that justify ≥ 250 unique, useful words (e.g. JAZ, Vorlauftemperatur, Vorwand, Hydraulischer Abgleich, Spülrandlos, Bodengleich, Heizlast, Pufferspeicher). Short terms stay as anchors on the hub.

**/badinspiration/<stil>** (extends existing Badinspiration): modern, landhaus, skandinavisch, japandi, industrial, spa-wellness, mediterran, minimalistisch, familienbad, kleine-baeder. Images: Axtner's own, CC0, or our own planner renders. Each style links to a matching Planner Style Package ("Diesen Stil im 3D-Planer öffnen").

**/produkte** (catalog), `/produkte/<kategorie>`, `/marken` + `/marken/<marke>` (only brands present in the GC import).

**Trust & company:** `/ueber-uns/geschichte` (seit 1975), `/ueber-uns/team`, `/ueber-uns/zertifizierungen` (only real ones), `/referenzen` + `/referenzen/<projekt>` (real projects only; template + placeholders until Axtner supplies them), `/faq` (hub that aggregates all FAQs and links to them).

**Layer B (conditional):** `/deutschlandweit/<service>` for each ticked service.
**Layer C:** `/standorte/<ort>` (real locations), `/einzugsgebiet`.

# CONTENT EXPANSION (existing 55 pages)
Migrate the original text, then expand every service page to this structure (blocks stored in Frappe):
1. H1 + answer-first intro (2–3 sentences that directly answer the main search question)
2. Benefits / when it makes sense
3. Process "So läuft es ab" (steps, duration)
4. Cost range as a Richtwert table (from `Budget Rule` / Frappe, with "Stand" date and the factors that change the price)
5. Förderung box linking to the matching /foerderung page
6. Products / brands we install (from the catalog)
7. "Aus unserer Praxis" box (placeholder for a real Axtner example; never invent one)
8. Reference projects (when available)
9. FAQ (5–8 real questions from search intent)
10. Related Ratgeber links + matching CTA (3D-Planer, Bad-Budgetkalkulator, Heizungsassistent, Kontakt)
Job pages: complete JobPosting data, tasks, requirements, benefits, salary range if Axtner gives one, application process. News: keep, add a cover image, excerpt, meta data and links to related Ratgeber pages.

# CONTENT RULES (apply to every page)
- German, "Sie" form, clear and concrete, short paragraphs, meaningful subheadings, tables and checklists where they help. Words like "Zusammenfassend lässt sich sagen", "In der heutigen Zeit" and "Tauchen wir ein" are banned, as are empty superlatives.
- One primary keyword + search intent per URL (from the keyword map); secondary keywords used naturally; no two URLs compete for the same intent.
- Length follows intent, not a quota. Rough guide: pillar 2,500–4,000 words, cluster 1,200–2,000, service 800–1,500, location 600–1,000 with unique local content, glossary 250–600.
- **Facts:** prices, funding rates, legal rules (GEG, BEG, KfW, BAFA, §35c, Pflegekasse, DIN 18040-2) only with source URL + "Stand: MM/JJJJ", stored in Frappe fields so they can be updated in one place. These rules change often: check the current status, and if you cannot verify a fact, write `[PRÜFEN: …]` and list it in the content QA report. Never invent prices, funding amounts, reviews, testimonials, projects, staff, certifications or awards.
- E-E-A-T: every guide shows the author, "Fachlich geprüft von <reviewer from FILL IN>", the publication date and "Zuletzt aktualisiert" date, sources at the end, and a short company box (seit 1975, showrooms).
- AI search / GEO: answer-first paragraphs, definition sentences, comparison tables and clean headings, so AI answers can quote the page; all content server-rendered (nothing important only in client JS).
- Internal linking: each cluster page links up to its pillar, to 3–5 siblings, to 1–2 pages in other clusters and to the matching service page and products. Use descriptive anchors (never "hier klicken"). Breadcrumbs everywhere.
- Images: descriptive German alt text, own/CC0/render only, AVIF/WebP via next/image, explicit sizes.
- Publish in waves (see DELIVERABLES), not all 150 at once. Each wave passes QA before the next.

# STACK
- Next.js 15 (App Router, TypeScript strict, Server Components by default, `"use client"` only where needed)
- Tailwind CSS v4, design tokens in CSS variables
- Motion: GSAP + ScrollTrigger + SplitText, Lenis smooth scroll, Framer Motion (layout and page transitions), Rive or Lottie for character-like micro-animations (own designs)
- 3D: React Three Fiber + @react-three/drei + postprocessing + rapier (planner collisions)
- 2D plan editor: SVG (or react-konva). State: Zustand with undo/redo history. Forms: react-hook-form + zod
- Backend: Frappe v15 + ERPNext (Item, Quotation, Lead) + HRMS (Job Opening), custom app `axtner_web`
- Content: MDX-free. All editorial content lives in Frappe as structured blocks; seed content as JSON in `/content/seed/`, imported with a bench command.

# DESIGN, UNIQUENESS & ENGAGEMENT

## Design method (from Anthropic's frontend-design skill)
1. **Ground everything in the subject.** The trade is water, heat, ceramic, stone and copper, the craft of a family business since 1975, and the feeling of a calm new bathroom and a warm house. Visual choices come from this world, not from a generic agency template.
2. **Plan before you code.** Make a compact token system: 4–6 named hex colours, type roles and type scale, spacing, a radius hierarchy, and shadows from one consistent light direction. For each page template, write a one-sentence layout concept and an ASCII wireframe, plus alignment rules and 3–5 principles that make this site unmistakably Axtner.
3. **Review the plan against the generic default.** For every part ask: "Would I produce this for any other website?" If yes, revise it and write down what you changed and why.
4. **Build, then critique with screenshots.** Use Playwright at 390, 768 and 1440 px for every template, fix what you see, and "remove one accessory" before showing me.

## Visual identity
- **Colour.** The brand anchors are #070604, #CB241E and white. Do not turn the site into a near-black page with one red accent, which is a common AI-generated look. Use dark for immersive 3D/WebGL moments only. Reading pages get a light, mineral base taken from the trade's materials (limestone, matte ceramic, concrete), not the generic cream #F4F1EA. Red is reserved for primary actions and the "heat/live" signal. Add 2–3 supporting tones from materials (e.g. copper, water blue-green, oak) as tokens, and check WCAG contrast for every pair you use.
- **Typography.** Propose 3 display + text pairings with reasons, and don't use default families (Inter, Roboto, Montserrat, Poppins, Open Sans, Playfair Display, Space Grotesk). Fonts must support German (ä ö ü ß, long compound words, `hyphens: auto` with `lang="de"`), have tabular figures for prices and dimensions, and have a web licence for self-hosting via `next/font`. Set a clear type scale. Headline type is an active part of the design. Keep body lines under 80 characters.
- **One signature element for the whole site.** In Phase 1, propose 2–3 options and pick one. Examples: a continuous "Leitung" (pipe line) that runs through each page as navigation and reading progress, carrying water on Bad pages and heat on Heizung pages; or a tile-module layout grid with visible grout lines. Spend boldness there. Everything around it stays quiet and disciplined.
- **Structure is information.** Use numbered markers only for real sequences (process steps, wizard steps, timelines). Radius, borders and shadows follow hierarchy, not one value for everything.
- **Avoid these template tells:**
  - one word of a headline in another colour or in italics
  - ALL-CAPS eyebrow labels over every heading
  - meta strings joined with " · "
  - "Wort — Fragment" labels
  - "→" appended to every link
  - monospace for small labels
  - identical rounded cards with the same grey shadow everywhere
  - gradient washes as decoration
  - fade-and-slide-up on every section, hover animations on every card

## Every item unique
- **Templates.** Each page template has its own layout concept matched to its job: service, pillar guide, cluster guide, funding, calculator, glossary, style, product, brand, project, job, location and news. No template is just "hero + 3 cards + CTA".
- **Cards.** Each content type has its own card that shows what matters for it:
  - guide: topic, reading time, level, reviewer
  - product: top-view silhouette with dimensions, brand, price range, "Im Planer verwenden"
  - project: before/after, scope, town
  - job: role, start date, full/part time
  - style: material swatches of that style
  - funding: provider, maximum amount, "Stand"
- **Pages.** Every page has its own hero visual, H1, intro, meta title, meta description and OG image. No image is used as a hero twice. Shared blocks (company box, consent text) are the only repeated copy.
- **Badinspiration.** Each style page gets its own colour sub-theme from its materials, through tokens and still within the brand.
- **Main services.** Each one gets one signature interaction (list below), and no two pages share the same one.

## Signature interactions (functional, not decoration)
- **Home hero:** a live mini bathroom (R3F) where visitors swap tiles, fittings and light in three taps; "Im 3D-Planer weiterplanen" carries their choices into the planner. The LCP element is a static rendered poster. The 3D scene loads only after interaction or browser idle, and only on capable devices.
- **Bad:** a before/after drag slider with Axtner's real projects, and a style picker that opens the planner with that style package.
- **Heizung:** an interactive house cross-section. The visitor picks building year, insulation and radiators or underfloor heating, and sees which systems fit and why, with links to the guides.
- **Wärmepumpe pillar:** an outdoor-temperature slider that shows how efficiency and flow temperature change. The lautstaerke-abstand page gets a distance-vs-dB visualiser.
- **Haustechnik:** a cutaway "Der Weg des Wassers durchs Haus" with clickable stations (Enthärtung, Warmwasser, Zirkulation, Abwasser).
- **Förderung:** a "Förder-Finder": 4–6 questions lead to the eligible programmes from `Funding Program`, each with its Stand date.
- **Ratgeber articles:** a "Kurz erklärt" summary, glossary terms as accessible popovers, sortable comparison tables, tickable checklists (print, PDF or email to self), an "Aus der Praxis" box, a sticky table of contents, and an "Ihr nächster Schritt" path at the end (next guide, calculator or planner).
- **Product:** a 3D viewer with AR on mobile (`<model-viewer>`), a dimension overlay, and "Passt das in mein Bad?": enter the room size and see a top-view fit check.
- **Quizzes:** "Welche Heizung passt zu mir?" and "Welcher Badstil passt zu Ihnen?". Each leads to a shareable result page that opens the matching planner style or guide.
- **Standorte:** a showroom tour with Axtner's own photos, and a live "Jetzt geöffnet / öffnet um …" status from the opening hours.
- **Jobs:** an "Ein Tag als Anlagenmechaniker/in" timeline with real content from Axtner.
- **404 and empty states:** a small own-design animation (a dripping tap) plus search and the main paths.

## Easy to use, but not simple
- **Progressive disclosure on every page, in three layers:**
  1. 30 seconds: H1, answer-first summary, key numbers, one clear next action.
  2. 5 minutes: the full content with clear headings, tables and visuals.
  3. Deep: tools, calculators, sources, planner.
- **Navigation:**
  - mega-menu with short descriptions and preview images
  - site-wide first-party instant search (e.g. Pagefind or a Frappe index), opened with "/" or Ctrl+K
  - breadcrumbs, "Zuletzt angesehen", and a clear way back from every tool
- **Planner modes.** "Geführt" (step by step with sensible defaults) and "Profi" (all controls and shortcuts). Users can switch at any time without losing work.
- **Interactive elements.** Every one has an obvious affordance, a visible state, keyboard and touch support, and a server-rendered fallback that still shows the content without JS.

## Engagement & time on site (honest methods only)
- **No dead ends.** Every page ends with a relevant next step. Related content comes from the topic cluster, not from "latest posts".
- **Saved progress.** Tools and quizzes keep their results in localStorage so visitors can resume. Plans and checklists can be emailed to the visitor's own address (with consent).
- **Measurement, only after analytics consent.** Track scroll depth, tool starts and completions, planner starts and saves, next-step clicks, and searches with no results. Add a small Frappe report for these numbers.
- **No dark patterns:**
  - no pop-ups on entry or exit-intent traps
  - no fake urgency or scarcity
  - no autoplay sound
  - no infinite scroll
  - no hidden "Alle ablehnen"

## Motion system
- **Rationing.** Motion follows the 12 principles but is rationed. Each page gets one orchestrated moment: a hero reveal or one scroll-pinned story. All other motion answers a user action (open, drag, drop, confirm, save, swap) and shows what changed.
- **Scroll-pinned storytelling** only on the three pillar service pages (Bad / Heizung / Haustechnik), where scenes assemble piece by piece: tiles fly in, water flows, a heat pump powers up.
- **Signature motion to keep:**
  - horizontal scroll gallery with clip-path reveals for Badinspiration
  - magnetic primary CTAs with squash & stretch
  - custom cursor on desktop, only where it means something (e.g. a drag cursor on sliders and 3D)
  - the "seit 1975" counter, animated once
  - shared-element page transitions (cards morph into page heroes)
  - playful own illustrations (drop, flame, sun) with anticipation and follow-through, and fun loading states
  - wizard steps that slide with overshoot easing, a progress bar with secondary motion, and a celebratory finish animation on submit
- **Long-form guides** (Ratgeber, Förderung, Glossar) use a calm reading layout: sticky table of contents with scroll-spy, a reading progress bar, and no decorative motion.
- **Phase 1 motion spec:** named easing curves, a duration scale, and for each component which animation principle it uses and why.
- **Rules for every animation:**
  - respects `prefers-reduced-motion` with a reduced version (the function stays)
  - animates only transform, opacity or shader uniforms
  - lazy-loads

## Microcopy (German UI)
- Write from the visitor's point of view in plain words ("Bad planen", not "Planner starten").
- Buttons say what happens. An action keeps one name through the whole flow: "Planung speichern" leads to the message "Planung gespeichert".
- Errors say what happened and how to fix it, without apologising or being vague (e.g. "Die PLZ hat 5 Ziffern. Bitte prüfen Sie Ihre Eingabe."). Empty states invite an action.
- No marketing filler in the interface. Every text element does one job.

## Performance & accessibility
- Performance budget (mobile, 4G): LCP < 2.0 s, CLS < 0.05, INP < 200 ms, Lighthouse ≥ 95 in all four categories, on every page template incl. guides and calculators. WebGL and the planner load on demand.
- Accessibility: WCAG 2.2 AA, keyboard-navigable menus, skip link, visible focus states.

# INFORMATION ARCHITECTURE
Keep the URL tree from chapter 2.1 exactly (incl. the 8 job pages and /news/*). Add 301 redirects for duplicates (/news/vigourderbyaquawash → /news/dusch-wc-nachruesten). Rebuild the global components from chapter 2.2: top bar with tel: link, sticky header with animated multi-level mega-menu, mobile menu, floating contact bar, footer with opening hours and a consent-gated map, back-to-top button.
Add the new sections from NEW PAGE INVENTORY. Mega-menu gets "Ratgeber", "Förderung" and "Rechner" columns; the footer links all hubs.
New: `/produkte` catalog (filter by room, brand, style, price), product detail pages with a 3D viewer (`<model-viewer>` or R3F) and "Im Planer verwenden" + "Angebot anfragen" buttons.

# FRAPPE BACKEND (app `axtner_web`)
DocTypes (all editable in Frappe Desk):
- `Website Settings Axtner` (Single): company data, phone, mailto email, opening hours, socials, default OG image, tracking IDs, service area (PLZ list or radius), nationwide services, outside-area message, Search Console / Bing verification, IndexNow key
- `Service Page`: slug, parent, title, H1, meta title, meta description, OG image, hero, content blocks (child table: block type + JSON), FAQ (child table), brands, primary keyword, search intent, noindex (default 0), canonical override
- `Ratgeber Article`: slug, cluster, is_pillar, title, H1, meta, primary/secondary keywords, intent, author, reviewer, published_on, updated_on, content blocks, FAQ, sources (child: title, URL, accessed_on), related pages, CTA type
- `Topic Cluster`: name, pillar page, description (drives hubs, breadcrumbs and internal-link suggestions)
- `Author`: name, role, qualification, photo, bio, sameAs links
- `Funding Program`: name, provider (KfW/BAFA/Pflegekasse/Land/Kommune), Bundesland, rates/amounts, conditions, valid_from/valid_to, source URL, last_verified (pages show a warning in Desk if older than 90 days)
- `Glossary Term`: term, slug, short definition, long text, own_page (check), related terms
- `Location`: real showrooms/HQ with address, geo, hours, photos; `Service Area`: towns/PLZ served
- `Reference Project`: title, location (town only), scope, products, images, customer quote (only with written consent)
- `Redirect`: from, to, code (301/410); served by Next.js middleware
- `News Article`: slug, title, excerpt, cover, body, manufacturer links, published_on, meta
- Jobs: HRMS `Job Opening` + `Job Applicant` with custom fields (experience, start date, training)
- `Web Lead`: source (kontakt / wartung / samsung / heizung-assistent / bad-assistent / planner / rechner), PLZ, outside_service_area, answers JSON, consent timestamp + text version, UTM, landing page, linked `Room Plan`; auto-creates a CRM `Lead`
- Products: standard ERPNext `Item` (+ Brand, Item Group) filled by the GC importer; custom fields: room types, style, show_on_website, web description
- `Planner Catalog Item`: link to `Item`, category, width/depth/height mm, mount type (floor/wall/ceiling/corner), GLB file, 2D top-view SVG, variants (colour/material), required clearances, light data (lumen, colour temp) for lights, decal image for stickers
- `Planner Material`: type (tile/wood/stone/paint/wallpaper), PBR maps, tile size, patterns, price per m², optional `Item` link
- `Planner Style Package`: name (Modern, Natürlich, Klassisch, Abwechslungsreich + the Badinspiration styles), room type, items with placement rules (longest wall, next to window, centred, corner)
- `Planner Template`: name, mode, thumbnail, plan_json
- `Room Plan`: plan_code (short public id), share_token, mode (bad / wohnung), customer name/email, status (Draft / Submitted / In Review / Quoted), plan_json, total_area, rooms (child: name, type, m²), snapshots (child: images), pdf, est_price_min/max, linked `Quotation`; version history
- `Budget Rule`: price matrix for the Bad-Budgetkalkulator (size × standard × scope) and the other calculators
- `Showroom`: Kaufbeuren, Memmingen

Importers (bench commands + Desk upload page):
- `import_gc_feed`: parse DATANORM and BMEcat from `/data/import/`, upsert `Item`, Brand, Item Group, prices, images; idempotent; log report
- `import_models`: take models from `/data/models/`, run the Blender batch script (scale mm→m, pivot at floor/wall contact, decimate to ~20–50k tris, generate top-view SVG + thumbnail), export GLB, compress with gltf-transform (draco + webp), match to `Item` by SKU, create `Planner Catalog Item`
- `import_content`: load `/content/seed/*.json` (pages, articles, glossary, funding, redirects) idempotently; never overwrites fields edited in Desk after import unless `--force`

API (whitelisted, rate-limited, validated):
- `get_page(slug)`, `get_article(slug)`, `get_cluster(slug)`, `get_glossary()`, `get_funding(filters)`, `get_news(page)`, `get_jobs()`, `get_settings()`, `get_products(filters)`, `get_product(slug)`, `get_redirects()`
- `submit_lead(payload)`: honeypot + Cloudflare Turnstile, consent required, PLZ check against service area
- `planner.create_plan`, `save_plan(code, token, plan_json, thumbnail)`, `load_plan(code)`, `submit_plan(code, contact)` (creates Web Lead + draft `Quotation` from the parts list), `get_catalog(category, room_type, style)`, `get_templates()`, `get_style_packages(room_type)`
- On save of any public DocType: call the Next.js revalidate webhook (`/api/revalidate`, secret header) and ping IndexNow
Next.js talks to Frappe only server-side (route handlers / server actions). Keys live in env vars only; nothing internal ends up in the client bundle.

# 3D ROOM & BATHROOM PLANNER — /leistungen/planungshilfen/3d-planer
Usable by anyone in Germany without an account (Layer A). Two modes on the start screen: **Bad planen** (one room, fast, the main path) and **Wohnung / Haus planen** (multi-room).
Stepper: **Grundriss → Ausbau → Einrichten → 3D → Kontakt**
The planner page itself has server-rendered intro text, a how-to, FAQ and `WebApplication` schema, so it ranks and never shows a blank page.

## 0. Start screen
- Big animated cards: "Neues Bad", "Ganze Wohnung", "Vorlage wählen", "Planung laden (Code)".
- Floor-plan wizard: steppers for Schlafzimmer, Kinderzimmer, Bad, WC, Küche, Wohnzimmer, Flur, Abstellraum, Balkon/Terrasse; total m² or outer dimensions; number of floors. The app auto-generates a sensible layout (rooms around a hallway, doors between rooms, windows on outer walls); the user adjusts by dragging.
- Templates from Frappe (e.g. "2-Zimmer-Wohnung 65 m²", "Familienbad 9 m²", "Duschbad 5 m²", "Barrierefreies Bad").
- Animated onboarding tour (3–4 tooltips); "?" help always visible.

## 1. Grundriss (2D)
- Presets: rectangle, L, T/U, bevelled corner, free polygon (click to draw).
- Rooms have name, type, colour, live m², ceiling height; shared walls merge automatically.
- Wall height, thickness (outer/inner), length per wall (A, B, C…) with lock, corner angles.
- Magnetic snapping (grid, 90°/45°, walls); numeric input on double-click.
- Dimension lines, room labels with m², total living area.
- Multiple floors with switcher; stairs element.
- Upload a photo/PDF floor plan as a background to trace (2-point scale calibration).

## 2. Ausbau
- Doors: single, double, sliding, pocket, glass, front door, barrier-free (≥ 90 cm); swing direction, hinge side, size, material.
- Windows: standard, French door, tilt-turn, fixed, roof window, arched, corner, glass block; sill height, size, frame colour, blinds/shutters (animated open/close in 3D).
- Openings, niches, sloped ceilings (angle + knee wall), pre-walls (Vorwand), columns, shafts, steps.
- Installation points: water, drain, sockets, switches, underfloor heating zones.
- Drag onto a wall, then fine-tune with distance inputs.

## 3. Einrichten
Catalog from Frappe with search, filters (brand, size, price, style), favourites. Categories:
- Bad: bathtubs, showers/trays/glass walls, washbasins & vanity units, mirrors/cabinets, WC, bidets, urinals, towel radiators, accessories
- Möbel: beds, wardrobes, sofas, tables, chairs, modular kitchen builder (base/wall/tall units, worktop, appliances), shelves, desks, TV units, rugs, plants
- Licht: ceiling, recessed spots, pendant, wall, LED strips, mirror lighting; each is a real 3D light (intensity, 2700–6500 K, on/off)
- Deko & Sticker: wall decals (drei `<Decal>`, scale/rotate, own image upload), pictures, frames, borders, mosaics
- Heizung: radiators, underfloor heating zones
Interaction: drag & drop with a little drop bounce (squash & stretch), rotate (handle + R), snap to walls/corners, wall height for wall-mounted items, duplicate (Ctrl+D), lock, delete, collision warnings, clearance zones, optional barrier-free check (DIN 18040-2: 120×120 / 150×150 turning circles).
Context panel: dimensions, variant, colour/material, price, article no., product page link, link to the matching Ratgeber article.
**Auto-furnish:** "Raum automatisch einrichten" picks a `Planner Style Package` per room and places items by its rules (animated, items drop in one after another); "Stil tauschen" swaps all items to another style with the same placement.

## 4. 3D view
Opening 3D puts the camera **inside the room at eye level (1.60 m)**, facing the most interesting wall, with a smooth camera fly-in.
Toolbar (icons + tooltips): ▶ auto tour through all rooms · ⊞ split view 2D/3D (live sync) · 🚶 walk mode (WASD + mouse look, joystick on mobile, wall collisions, walk through doors) · 🔭 dollhouse view (orbit, ceiling cut away) + room switcher · 💡 Tag / Abend / Nacht lighting presets · 🖼 high-quality render snapshot to the gallery · 🖥 presentation/fullscreen · ? help · ! report problem
Left panel "Materialien": tabs Einrichtung / Boden / Wand / Decke. Click any surface to select; tiles, wood, stone, paint, wallpaper; tile size, pattern (straight, offset, herringbone), grout colour; half-height tiling per wall.
Rendering: PBR, soft shadows, environment map, ambient occlusion, reflections on tiles/glass, LOD + instancing, quality setting (Auto/Low/High). Move furniture directly in 3D with a gizmo.

## 5. Kontakt
Name, email, phone, PLZ, message, consent → `submit_plan`: Web Lead + draft Quotation from the parts list; the customer gets an email with plan link + PDF. Outside the service area: show the configured message (online planning / products). Celebratory finish animation.

## Global
"Geführt" and "Profi" modes (see Easy to use, but not simple), undo/redo, zoom/pan, fullscreen, autosave (Frappe + localStorage fallback), share URL `/3d-planer#u=<plan_code>`, load by code, version history, PDF export (dimensioned plan per floor, room list with m², parts list with article numbers and prices per room and in total, 3D snapshots), full mobile/touch support, shortcuts panel.
plan_json: documented zod schema with `schemaVersion` + migrations: project → floors → rooms → walls → openings → items (Item/catalog ref, position, rotation, variant) → materials per surface → lights → decals → cameras/snapshots.

# FORMS & WIZARDS (chapter 4)
Rebuild Kontakt, Wartung & Service, Samsung lead, Job application, Heizungsanfrage-Assistent and Bad-Budgetkalkulator with identical fields and steps; clean field keys (no umlauts/spaces/HTML). Add a PLZ field where it is missing. Animated step transitions. Every form has the privacy consent checkbox. The Bad-Budgetkalkulator shows a real estimated price range from `Budget Rule` before the contact step. The new calculators (/rechner/*) show results without requiring contact data; the lead form is optional at the end.

# SEO & COMPLIANCE (fix every finding in chapter 8, then go further)
Technical:
- noindex only on legal pages and on thin faceted filter combinations in /produkte (whitelist indexable facets: category, brand, category+brand); generated, split sitemaps (pages, ratgeber, produkte, jobs, images) with real `lastmod` from Frappe; normal robots.txt; `llms.txt`
- Self-referencing canonicals, one consistent trailing-slash policy, lowercase URLs, 301s from the `Redirect` DocType, no redirect chains, 410 for removed pages, a helpful 404 with search and hub links
- `<html lang="de">`, `og:locale de_DE`; no hreflang needed (German only)
- One H1 per page; unique title (≈ 50–60 characters) and meta description (≈ 140–160 characters) everywhere; OG image everywhere (generated per page via `next/og` when none is set)
- Real `<a href>` links for job cards, navigation, pagination and filters; footer email as `mailto:`
- /agb: content from Frappe, or remove from footer
Structured data (JSON-LD, typed with `schema-dts`):
- Organization (sitewide); HVACBusiness/Plumber for each real `Location` only; Service with real `areaServed` (local area, or DE for Layer B)
- BreadcrumbList everywhere; Article with `author` + `reviewedBy` for Ratgeber/Förderung; NewsArticle for news; FAQPage where there is an FAQ (valid markup, even though Google now shows FAQ rich results only for few sites); JobPosting; Product + Offer only with a real price; ItemList on category pages; WebApplication for the 3D planner and the calculators; DefinedTerm for the glossary
Measurement & indexing: Search Console and Bing verification from settings, IndexNow on publish; analytics only after consent.
Compliance:
- Own consent manager (necessary / functional / analytics / marketing, "Alle ablehnen" equal weight); maps, video, ads, analytics only after consent; no third-party CDN scripts
- Impressum and Datenschutz complete; funding and legal content always carries the "Stand" date and a note that it is not legal/tax advice
- The planner is first-party and never shows a blank page
Automated SEO tests (run in CI): crawl all routes and fail on missing/duplicate title, description, H1 count ≠ 1, missing canonical/OG, broken internal links, orphan pages (no internal link in), invalid JSON-LD, images without alt, and any remaining `[PRÜFEN]` marker on a published page.
Automated uniqueness tests (run in CI): fail on duplicate titles, meta descriptions, H1s, hero images or OG images, and on any two pages whose main text is more than 30 % similar (shingle comparison that ignores the shared company and consent blocks).

# DELIVERABLES & ORDER OF WORK
Stop after each phase and show a working demo before continuing.
1. Plan + folder structure + **design plan**, delivered together:
   - token system: colours, type pairings (3 options), scale, spacing, radius, shadows
   - 2–3 options for the signature element
   - one-sentence concept + ASCII wireframe for every page template
   - the card design for each content type
   - the signature interaction for each main page
   - motion design spec (easing curves, durations, principles per component)
   - a short "generic-default review" saying what you changed in the plan and why
   Wait for my OK.
1b. **SEO strategy & content plan.** Deliver:
   - `docs/seo/keyword-map.csv`: url, status (existing/new), layer (A/B/C), cluster, primary keyword, secondary keywords, search intent, page type, H1, meta title, meta description, parent, planned internal links, CTA, priority, wave. Search volumes are estimates; mark them "per Tool prüfen" unless I provide tool data.
   - Cannibalisation check against the existing 55 URLs, and the final list of new pages.
   - One content brief per pillar page (`docs/seo/briefs/`).
   - Internal-linking diagram of the clusters.
   Wait for my OK.
2. Frappe app: DocTypes, fixtures, API, permissions, tests; GC importer + model import pipeline + content importer.
3. Next.js design system, global layout, motion system; then the page templates (service, pillar, cluster, funding, calculator, glossary, location, product), catalog, forms, quizzes, search and the signature interactions. For each template, show me Playwright screenshots at 390 / 768 / 1440 px together with your own critique and what you fixed.
4. Content production in waves, as seed JSON imported into Frappe. After each wave deliver a **content QA report** (word count, primary keyword, internal links in/out, sources, every `[PRÜFEN]` marker to verify):
   - Wave 1: all 55 existing pages expanded + the 4 Ratgeber pillars + /foerderung hub
   - Wave 2: Wärmepumpe and Bad clusters + calculators
   - Wave 3: Heizung and Haustechnik clusters + Förderung pages (incl. Bundesländer)
   - Wave 4: Glossar, Badinspiration styles, Marken, Standorte, Einzugsgebiet, Layer B pages, trust pages
5. Planner: single-room 2D + save/load → 3D inside view + materials + walk mode → Ausbau + Einrichten → lights, decals, snapshots, auto-furnish → multi-room wizard, templates, floors → PDF, quotation, mobile polish, performance pass.
6. Content migration of Axtner's own pages/news/jobs/images from axtner-gmbh.de into Frappe (merged with Wave 1).
7. `.env.example`, README (bench + pnpm setup, deployment, how editors add a Ratgeber article and update a Funding Program), Playwright e2e tests (forms, planner save/load, quotation, quizzes, search, SEO crawl, uniqueness check, visual regression screenshots), Lighthouse report for every page template.

Write clean, reusable, typed components. Explain key decisions briefly. Ask me before choosing anything not covered here, and ask about every empty field in FILL IN before Phase 1b.