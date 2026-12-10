# Axtner – Design plan (brief v3, deliverable 1)

Status: **approved 2026-12-08 (type C Albert Sans + Literata, signature A "Die Leitung", remove all template tells) – steps 1–6 built, see docs/PLAN.md §14.**
Scope: the new chapter "DESIGN, UNIQUENESS & ENGAGEMENT" of `docs/Axtner-Website-Planner-Prompt.md`.
Everything from the earlier briefs stays: URL tree, SEO and keyword map, content waves 1–2 (55 pages, 4 pillars, /foerderung, 28 clusters, 5 calculators), forms, planner, consent and the data layer. This plan changes how the site looks and behaves, not what it says.

Decisions needed from you are marked **▶ DECIDE**.

---

## 0. Where the current build stands against the new rules

Counted in `src/` on 2026-12-07:

| New rule (brief v3) | Current build | Count |
|---|---|---|
| Don't make a near-black page with one red accent | `bg-ink` sections on reading pages, red as the only accent | 54 uses of `bg-ink` |
| No ALL-CAPS eyebrow over every heading | `eyebrow` utility (uppercase) + `<Eyebrow>` | 31 |
| No meta strings joined with " · " | eyebrows, meta bars, breadcrumbs-like labels | 86 |
| No fade-and-slide-up on every section | `data-reveal` / `data-reveal-stagger` | 58 |
| No "→" on every link | link cards, CTAs, copy | 21 |
| No identical rounded cards everywhere | `rounded-2xl` on almost every card | 53 |
| No one-word accent in headlines | `SplitHeadline accent="1975"` on home | 1 |
| No default font families | Montserrat (banned in v3) | site-wide |
| Gradient washes as decoration | hero overlays (functional) + decorative | 4 |

▶ **DECIDE – font conflict.** You first asked for "the font from the website" (Montserrat). Brief v3 bans Montserrat. Section 2 proposes 3 replacements. Option C keeps the geometric character closest to Montserrat for brand recognition.

---

## 1. Grounding (what the site is made of)

Material world: **water, heat, ceramic, limestone, concrete, copper, oak**, and the craft of a family business since 1975. Every visual choice below comes from that list.

**Five principles that make this site unmistakably Axtner**
1. **The pipe carries you.** One continuous line (the signature element) shows where you are and what flows here: water or heat.
2. **Mineral calm for reading, dark only for immersion.** Light limestone/ceramic surfaces for every reading page. Near-black is reserved for 3D/WebGL moments (home hero, planner, product viewer).
3. **Red means "act" or "live".** Primary buttons, the heat signal and "Jetzt geöffnet". Never decoration.
4. **Drawn like a trade.** Diagrams, dimensions and cross-sections in thin technical line work (like an installer's sketch), not stock icons.
5. **Every number is honest.** Tabular figures, units, Stand dates and the PRÜFEN state are part of the design, not hidden in footnotes.

---

## 2. Token system

### 2.1 Colours (6 named + 2 support)

| Token | Hex | Material | Use |
|---|---|---|---|
| `kalk` | `#ECEAE4` | limestone plaster | page base for reading pages, section bands |
| `keramik` | `#F8F7F4` | matte white ceramic | surfaces: cards, article body, inputs |
| `ink` | `#070604` | brand near-black | text; full-bleed only for 3D/immersive scenes |
| `schiefer` | `#4B4D49` | slate | secondary text, captions, meta |
| `signal` | `#CB241E` | brand red | primary actions, heat/live signal, focus accents |
| `wasser` | `#2C6A6E` | water blue-green | Bad/water flow, links in Bad context, water diagrams |
| `kupfer` | `#9C5A32` | copper | Heizung/heat flow, pipe joints, heat diagrams |
| `eiche` | `#B08A5E` | oak | non-text accents: swatches, small fills, illustrations |
| `fuge` | `#D3D0C8` | grout | hairlines, borders, table rules (non-text, decorative) |

White `#FFFFFF` stays for text on `signal`/`wasser` and inside the 3D UI.

**Contrast (WCAG 2.2, computed):**

| Pair | Ratio | Allowed for |
|---|---|---|
| ink on keramik / kalk | 18.91 / 16.84 | all text |
| schiefer on keramik / kalk | 7.98 / 7.10 | all text |
| signal on keramik | 5.14 | all text, buttons |
| signal on kalk | 4.58 | all text (just above 4.5) |
| white on signal | 5.51 | button labels |
| wasser on keramik / kalk | 5.78 / 5.14 | all text, links |
| white on wasser | 6.19 | labels |
| kupfer on keramik | 5.00 | all text |
| kupfer on kalk | 4.45 | **large text (≥ 24 px / 19 px bold) and UI only** |
| signal / kupfer / wasser on ink | 3.68 / 3.78 / 3.27 | **UI components and large text only** (3D UI) |
| eiche on keramik | 2.95 | **never text**; on ink 6.41 is fine |
| fuge on keramik | 1.44 | decorative lines only; inputs get `schiefer` borders (≥ 3:1) |

Sub-themes (Badinspiration styles) only shift `kalk`/`keramik`/`eiche` within ±1 step and add one style swatch token. `signal` and text colours never change.

### 2.2 Typography – 3 options

All are open-licence (OFL) families, self-hosted at build time with `next/font` (no request to Google at runtime), with full German support (ä ö ü ß, ẞ) and `lang="de"` + `hyphens: auto`.

| | A – "Werkstatt" (recommended) | B – "Ausstellung" | C – "Kontinuität" |
|---|---|---|---|
| Display | **Archivo** (variable width + weight; condensed heavy cuts) | **Newsreader** (editorial serif, optical sizes) | **Albert Sans** (geometric sans) |
| Text | **Source Serif 4** (optical sizes, long-form reading) | **Hanken Grotesk** | **Literata** (designed for long reading) |
| Character | engineered and robust, like stamped fitting plates and technical drawings; the serif body text gives guides a calm, trustworthy read | calm, editorial and premium; strongest for bathroom inspiration, weaker for technical pages | closest to today's Montserrat look, so recognition is kept; less distinctive |
| Tabular figures | Archivo `tnum` ✓, Source Serif 4 `tnum` ✓ | ✓ / ✓ | Albert Sans: **check in build**; Literata ✓ |
| Risk | condensed widths need care with long German compounds → use width 85–100, never below | serif headlines can look like a magazine template | the most generic of the three |

Why A: the trade is precise and physical. A width-variable grotesk lets headlines feel "built" without being loud, and long compounds like "Heizungsmodernisierungsberatung" can switch width instead of breaking badly. A text serif makes 2,000-word guides easy to read and sets them apart from installer sites that use one sans for everything.

**Type roles and scale** (fluid, 390 → 1440 px):

| Role | Family / setting | Size |
|---|---|---|
| `display` | display, wdth 90, wght 800 | clamp(2.6rem → 5.6rem), lh 0.98 |
| `h1` | display, wdth 95, wght 750 | clamp(2.2rem → 4.2rem), lh 1.02 |
| `h2` | display, wdth 100, wght 700 | clamp(1.7rem → 2.8rem), lh 1.1 |
| `h3` | display, wght 650 | clamp(1.2rem → 1.5rem), lh 1.25 |
| `lead` | text, opsz large, wght 400 | clamp(1.15rem → 1.4rem), lh 1.55 |
| `body` | text, wght 400 | 1.0625rem (17 px), lh 1.65, measure **≤ 72ch** |
| `small` | text | 0.875rem, lh 1.5 |
| `figure` | display, `tnum`, wght 700 | for prices, dimensions, results |
| `label` | display, wght 600, **sentence case** (no all-caps) | 0.875rem |

Headlines are an active design element: width animates on the one orchestrated moment per page (wdth 75 → 95), instead of the current word-by-word split.

### 2.3 Spacing, radius, shadow

- **Spacing:** 4 px base; scale `1 2 3 4 6 8 12 16 24 32` (× 4 px). Section rhythm: `24` mobile, `32` desktop. **Tile module:** layouts snap to a 120 px module on desktop (a 30 × 60 tile at 1:2.5), used for grid columns and image heights. It's quiet; only the pipe is loud.
- **Radius by hierarchy** (not one value for everything):
  - `0`: full-bleed media, tables, the pipe
  - `2px`: inputs, chips, tags (technical)
  - `6px`: cards and panels
  - `14px`: floating UI only (dialogs, planner panels, the mini-bath configurator)
  - `999px`: only the round "live" dot and toggle switches
- **Shadows:** one light source, **top-left, 2700–3500 K daylight**, so every shadow falls to the bottom right:
  - `shadow-1`: `1px 2px 0 rgb(7 6 4 / .06)` (resting card)
  - `shadow-2`: `4px 8px 16px -6px rgb(7 6 4 / .14)` (raised / hover)
  - `shadow-3`: `12px 24px 48px -12px rgb(7 6 4 / .22)` (dialogs, planner panels)
  - No coloured shadows, no glow.

---

## 3. Signature element – options

| | A – **"Die Leitung"** (recommended) | B – "Fliesenraster" | C – "Der Schnitt" |
|---|---|---|---|
| Idea | One continuous pipe runs down the left page margin. It is the reading progress and the section navigation: each H2 is a fitting (joint) you can click. It carries **water** (`wasser`) on Bad pages, **heat** (`kupfer` → `signal`) on Heizung pages and both on Haustechnik/Wärmepumpe. On the home page it branches into three. | Layouts sit on a visible tile grid with grout lines; sections are "laid" like tiles; cards are tiles of different formats. | Every hero and diagram is an architectural section drawing (thin line, hatching) of the subject: bathroom section, house section, heat pump section. |
| Job it does | navigation + progress + topic colour coding (functional) | layout order (mostly visual) | explanation (functional in diagrams) |
| Works on | every template, incl. guides (replaces today's separate progress bar + TOC rail), calculators (fills as you complete inputs), wizards (step progress) | reading pages poorly (grout lines fight body text) | heroes and diagrams; less on lists |
| Reduced motion | static line, filled up to the current section | static | static |
| Risk | must stay out of the content column on mobile → becomes a 3 px line at the top edge plus a bottom-sheet TOC | looks like a tile-shop template | slow to produce: needs many custom drawings |

**Pick: A, "Die Leitung"** (functional, unique to the trade, works everywhere). C's line-drawing style is reused at lower intensity for diagrams (principle 4), so it stays quiet.

Behaviour details for A:
- **Desktop:** 3 px pipe in the left gutter. Joints at every H2 with a label on hover/focus. The filled part shows how far you have read. Keyboard: the joints are a `nav` list (Tab, Enter).
- **Mobile:** a 3 px line at the top edge. A "Inhalt" button opens a bottom sheet with the joints.
- **Content:** water flows downward with a slow texture (shader-free: SVG stroke-dashoffset), and heat glows from copper to red with flow speed.
- **Calculator and wizard:** each answered input fills one segment, and the result is the outlet.
- **404:** the pipe ends in a dripping tap (the planned 404 animation).

---

## 4. Templates – concept + wireframe

Legend: `┃` = the pipe; `[ ]` = interactive; `▒` = media.

**Home:** "A working showroom: try a bathroom in three taps, then the house splits into the three trades."
```
┌──────────────────────────────────────────────┐
│ ▒▒ live mini-bath (poster first, R3F on idle) ▒│  H1 + 1 line + [Bad planen] [Heizung anfragen]
│ [Fliese][Armatur][Licht]  → "Im 3D-Planer weiterplanen"
├──────────────┬──────────────┬────────────────┤  ┃ pipe branches into 3
│ Bad (wasser) │ Heizung (kupfer) │ Haustechnik │  each: 1 question + 1 path
├──────────────┴──────────────┴────────────────┤
│ seit 1975 (counter, once) · Ausstellung · Rechner/Ratgeber paths │
└──────────────────────────────────────────────┘
```

**Service (e.g. Badmodernisierung):** "Answer first, then the signature interaction, then proof and next step."
```
┃ H1 / answer-first lead / key numbers (Richtwert·Dauer·Förderung) / [primary CTA]
┃ [signature interaction for this service]
┃ Ablauf (numbered – a real sequence) │ Richtwert table (tnum, Stand)
┃ Förderbox │ Marken │ Aus unserer Praxis (hidden until real)
┃ FAQ ─ related guides (cluster) ─ Ihr nächster Schritt
```

**Pillar guide:** "A calm long read with a map of the whole topic."
```
┃┌ H1 · Kurz erklärt (5 bullets) · reviewer · Stand ┐
┃│ joint list = TOC (pipe)       │ body ≤72ch, tables, diagrams
┃│                               │ "Alle Artikel zum Thema" as a topic map (grid)
┃└ FAQ · Quellen · company box · Ihr nächster Schritt ┘
```

**Cluster guide:** "One question, answered fully, with the next question ready."
```
┃ breadcrumb → pillar
┃ H1 / Kurz erklärt / answer-first lead
┃ body with sortable tables, tickable checklist [Drucken][PDF][An mich senden]
┃ glossary popovers inline
┃ Ihr nächster Schritt: next guide │ calculator │ planner  (3 choices max)
```

**Funding page / hub:** "Who pays how much, until when – in that order."
```
┃ H1 / Stand date in the header line
┃ [Förder-Finder: 4–6 questions] → eligible programmes (funding cards)
┃ programme table (provider · max · condition · Stand · source)
┃ disclaimer │ "Wir stellen den Antrag mit Ihnen" (service link)
```

**Calculator:** "Inputs left, live result right, method below."
```
┃ H1 / 1-line purpose
┃┌ inputs (fieldsets) ──────┐┌ result (aria-live, sticky) ┐
┃│ pipe segment fills / input││ big tnum figure + range    │
┃└──────────────────────────┘└ [Ergebnis speichern] [Anfrage] ┘
┃ So rechnen wir │ Annahmen (Stand/source) │ Grenzen │ FAQ
```

**Glossary hub / term:** "A–Z you can scan, terms that explain in one sentence."
```
  A B C … Z (sticky letters)   search-in-page
  term: 1 definition sentence │ diagram (line style) │ "In diesen Ratgebern"
```

**Badinspiration style:** "The style's materials set the page colour."
```
  style sub-theme tokens; swatch strip (materials) as hero
  horizontal gallery (clip-path reveal) │ products in this style
  [Diesen Stil im 3D-Planer öffnen]
```

**Product:** "Will it fit, how does it look, what does it cost."
```
  ▒ 3D viewer (<model-viewer>, AR on mobile) │ brand · price range (or "auf Anfrage") 
  dimension overlay toggle │ [Passt das in mein Bad?] room L×B → top-view fit check
  [Im Planer verwenden]   specs table (tnum)
```

**Brand:** "What this manufacturer is good at, and where to see it."
```
  brand statement (own words) │ product types we install │ where in the Ausstellung
```

**Project (Referenz):** "Before, after, what we did, where."
```
  [before/after drag slider] │ scope list │ town │ duration │ products used
  (template ready; noindex until Axtner supplies real projects)
```

**Job:** "What a day looks like, then apply in 3 steps."
```
  H1 role · start · Vollzeit/Teilzeit
  "Ein Tag als …" timeline (real content from Axtner, else hidden) │ Aufgaben │ Profil │ Benefits
  So läuft Ihre Bewerbung ab (4 steps) → form
```

**Location (Standorte):** "Is it open, how do I get there, what can I see."
```
  H1 town │ ● Jetzt geöffnet / öffnet um … │ address, phone
  showroom tour (own photos) │ consent-gated map │ local services
```

**News:** "Short, dated, and connected to a guide."
```
  date (machine-readable) │ H1 │ product story │ Weiterlesen im Ratgeber (cluster)
```

---

## 5. Cards per content type

| Type | Shows | Shape |
|---|---|---|
| Guide | topic (pipe colour stripe), title, reading time, level (Einstieg/Vertiefung), reviewer | 6 px radius, left colour stripe = cluster |
| Product | top-view line silhouette **with dimensions**, brand, price range or "auf Anfrage", [Im Planer verwenden] | square, keramik, silhouette on fuge grid |
| Project | before/after split thumbnail, scope, town | 3:2, no radius on media |
| Job | role, start date, Vollzeit/Teilzeit, [Bewerben] | compact row, not a card grid |
| Style | 4 material swatches of the style, name | swatch strip is the card |
| Funding | provider, maximum amount (fact), **Stand** date, status chip (offen / Antragsstopp) | table-like card, 2 px radius |
| Calculator | what it answers (question), inputs needed (3 icons), time ~1 min | line-drawn pictogram |
| News | date, product category, title | text-first row with small image |
| Service | the question it solves, signature interaction preview | large, 6 px, media 4:3 |

No shared "grey rounded card with shadow" anywhere. Hover is a single change per type (stripe grows, silhouette shows dimensions, swatches spread), not a lift on everything.

---

## 6. Signature interactions

| Page | Interaction | Data needed | Phase / note |
|---|---|---|---|
| Home hero | live mini-bath (R3F): swap tile, fitting, light in 3 taps → "Im 3D-Planer weiterplanen" carries the choices | planner materials (exist) | poster = LCP; 3D loads on interaction/idle and on capable devices only |
| Bad | before/after drag slider + style picker that opens the planner with that style | **real Axtner projects** | slider hidden until real photos exist; style picker can ship now |
| Heizung | interactive house cross-section: building year, insulation, radiators/underfloor → fitting systems + why + guides | rules (cited, in Frappe) | ships with rules marked PRÜFEN |
| Wärmepumpe pillar | outdoor-temperature slider → efficiency + flow temperature | JAZ/COP facts (exist, unverified) | |
| lautstaerke-abstand | distance-vs-dB visualiser | TA Lärm facts (exist, unverified) | |
| Haustechnik | cutaway "Der Weg des Wassers durchs Haus", clickable stations | content exists | |
| Förderung | Förder-Finder (4–6 questions → eligible programmes with Stand) | `Funding Program` (exists) | |
| Ratgeber articles | Kurz erklärt, glossary popovers, sortable tables, tickable checklists (print/PDF/email to self), Aus der Praxis, sticky TOC (= pipe), Ihr nächster Schritt | glossary (wave 4) | popovers come with wave 4 |
| Product | `<model-viewer>` with AR, dimension overlay, "Passt das in mein Bad?" | GLB models + dimensions | `<model-viewer>` is self-hosted (no CDN) |
| Quizzes | "Welche Heizung passt zu mir?", "Welcher Badstil passt zu Ihnen?" → shareable result page | rules + styles | new routes `/quiz/*` (to add to keyword map) |
| Standorte | showroom tour + live "Jetzt geöffnet / öffnet um …" | **own photos**, opening hours (exist) | |
| Jobs | "Ein Tag als Anlagenmechaniker/in" timeline | **real content from Axtner** | hidden until delivered |
| 404 / empty | dripping tap (own SVG) + search + main paths | – | |

No two pages share the same interaction.

---

## 7. Motion spec

**Easing (named):**
- `flow`: `cubic-bezier(.22,.61,.36,1)` (water/heat movement, the pipe)
- `settle`: `cubic-bezier(.16,1,.3,1)` (things landing: cards, panels)
- `snap`: `cubic-bezier(.34,1.56,.64,1)` (overshoot: wizard steps, toggles)
- `anticipate`: `cubic-bezier(.36,0,.66,-.56)` (before a drop or launch)
- `linear` (only progress and continuous flow)

**Durations:** `instant 80` · `micro 140` · `short 240` · `medium 420` · `long 700` · `scene 1200` ms.

**Rationing:** one orchestrated moment per page (listed in the table below); everything else responds to a user action. Scroll-pinned stories only on /leistungen/bad, /leistungen/heizung and /leistungen/haustechnik. Guides have no decorative motion: the pipe only fills.

| Component | Motion | Principle | Why |
|---|---|---|---|
| Pipe (reading) | fill follows scroll, `linear` | follow-through (flow texture lags slightly) | shows progress |
| Pipe joint click | water/heat runs to the joint, `flow` 420 | slow in/out | connects click to destination |
| Page hero (orchestrated) | headline width 75 → 95, `settle` 700 | staging | one entrance per page |
| Wizard step | slide + `snap` 420; progress segment fills | squash & stretch (progress), overshoot | shows forward motion |
| Wizard finish | short celebration (existing `Celebration`) 1200 | exaggeration | reward, once |
| Primary CTA | magnetic pull ≤ 6 px, squash on press 0.96 | squash & stretch | tactile affordance |
| Card hover | one type-specific change, `micro` | secondary action | no lift-everything |
| Before/after slider | drag cursor, handle `snap` on release | arcs | physical feel |
| Mini-bath swap | old item drops out, new item lands, `anticipate` → `settle` | anticipation, follow-through | shows what changed |
| Counter "seit 1975" | counts once when visible | timing | the only counter |
| Page transition | shared element (card → hero) 420 | staging, solid drawing | keeps context |
| Planner auto-furnish | items drop in one after another, 80 ms stagger | overlapping action | readable sequence |
| 404 tap | drip loop, 2.4 s | slow in/out, appeal | personality |

**Rules:** animate only `transform`, `opacity` or shader uniforms; lazy-load; `prefers-reduced-motion` → each row has a reduced version (fills without travel, cross-fades instead of slides, the function stays).

**Removed from today's build:** `data-reveal` fade-up on sections (58), the marquee, the wobble on decorative icons, and the custom cursor except on sliders, 3D and drag targets.

---

## 8. Generic-default review (what changed, and why)

| Generic default I would produce for any site | Changed to | Why |
|---|---|---|
| near-black hero + red accent everywhere (today's build) | mineral `kalk`/`keramik` for reading; dark only in 3D | the v3 rule; calmer for 2,000-word guides |
| one sans for everything (Montserrat) | width-variable grotesk + text serif (option A) | the banned list; long reading comfort |
| ALL-CAPS eyebrow above every H2 | removed; sentence-case labels only where they carry information | the v3 rule; less noise |
| "Kategorie · Datum · Lesezeit" strings | small labelled definition lists (`Lesezeit 9 Min.`, `Stand 12/2026`) | the v3 rule; accessible labels |
| rounded-2xl card grid with shadow | type-specific cards, radius by hierarchy | the v3 rule; cards show what matters |
| fade-up on every section | one orchestrated moment per page | the v3 rule; performance (INP/CLS) |
| "→" after every link | arrows only where something moves you on (next step, planner hand-off) | the v3 rule |
| reading progress bar + separate TOC rail | merged into the pipe | one signature element instead of two widgets |
| stock icons | thin technical line drawings | the trade's own language |
| hero headline with one red word | headline width animation, no colour accent | the v3 rule |

"Remove one accessory" (applied to this plan): the custom cursor on all pages (kept only on drag targets) and the marquee (deleted).

---

## 9. Order of work after your OK

1. **Tokens + fonts** (`globals.css`, `layout.tsx`): new palette, the chosen type pairing, radius/shadow scale. Everything else breaks visibly here, which is intended.
2. **Remove template tells** site-wide (eyebrow, " · ", data-reveal, →, rounded-2xl, accent headline): mostly mechanical.
3. **The pipe** (`src/components/signature/Leitung.tsx`) on guides, calculators, wizards and service pages; replaces `ReadingProgress` + `Toc`.
4. **Templates** one by one in the order: cluster/pillar guide → service → calculator → funding → home → the rest. For each: Playwright screenshots at **390 / 768 / 1440 px** + my critique + fixes, as the brief asks.
5. **Cards** per type.
6. **Signature interactions**, starting with the ones that need no new Axtner data: Förder-Finder, Heizung cross-section, Wärmepumpe slider, dB visualiser, Weg des Wassers, mini-bath, 404 tap. The others ship as hidden templates until real photos/content exist.
7. **New site-wide features from v3:** first-party search (Pagefind, opened with "/" or Ctrl+K), "Zuletzt angesehen", saved progress in localStorage, quizzes, consent-gated measurement events.
8. Waves 3–4 content continue in parallel; they don't depend on the redesign.

**Open data from Axtner (blocks some interactions):** real project photos (before/after), showroom photos, a job "day" timeline, the reviewer's name and qualification, price data for the Richtwert facts.

▶ **DECIDE:** (1) type option A, B or C; (2) signature element A (recommended), B or C; (3) OK to remove the listed template tells from the current build.
