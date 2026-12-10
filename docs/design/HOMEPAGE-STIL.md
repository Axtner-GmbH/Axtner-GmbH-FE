# Axtner – Homepage style guide (use it for every page)

Status: **describes the homepage as built on 2026-12-09.** Use it when you build or restyle any other page, so the
whole site looks like one piece.
Background and the reasons behind the rules: `docs/design/DESIGN-PLAN.md` (system) and `docs/design/HOME-PLAN.md`
(homepage). If this file and the code disagree, the code in `src/app/globals.css` and `src/components/ui/` wins:
update this file.

---

## 1. The character in one paragraph

Premium and architectural, warm and calm, made by a family business of craftspeople. The site looks like
materials from a bathroom and a boiler room: ceramic, limestone plaster, grout, oak, copper, water, and near-black ink.
Red is the brand's signal colour: it marks **action** (the main button), **heat** and "live" states, never decoration.
Big, confident headings with short sentences, generous white space, real photos of real German homes, and movement that
explains something (a pipe draws itself, tiles are laid, a house assembles) instead of decorating.

---

## 2. Colours

All colours are Tailwind tokens from `src/app/globals.css`. Never write a hex value in a component when a token exists.

| Token | Hex | Use it for | Never |
|---|---|---|---|
| `keramik` | `#f8f7f4` | page base, surfaces, inputs, text on dark | — |
| `kalk` | `#eceae4` | alternate section bands | — |
| `ink` | `#070604` | text; dark "immersive" sections (planner, footer contact) | large dark areas without a reason |
| `ink-800` / `ink-700` | `#1a1814` / `#2e2f2c` | dark panels on ink, body text (`ink-700`) | — |
| `schiefer` | `#4b4d49` | secondary text, captions, meta | — |
| `signal` / `signal-700` | `#cb241e` / `#a51c17` | the **one** primary button, eyebrow line, location dot, active/selected, heat | decoration, large fills, body text |
| `wasser` | `#2c6a6e` | bath and water flow, text links in long text | — |
| `kupfer` | `#9c5a32` | heating flow, pipes, copper details | text under 24 px on `kalk` |
| `eiche` | `#b08a5e` | oak accents in drawings and 3D | text |
| `fuge` | `#d3d0c8` | hairlines, card rings, table rules | text |

Rules:
- **Section rhythm:** alternate `bg-keramik` (default) and `bg-kalk`. Use one dark `bg-ink text-keramik` section where
  something immersive happens (planner, contact). Never two dark sections in a row.
- **Red sparingly:** at most one red filled button per view. Everything else is ink, outline or a link.
- **Bath = water colours, heating = copper/red:** when a page or diagram explains both, colour-code them the same way
  as the homepage (`wasser` for water, `kupfer` → `signal` for heat).

---

## 3. Typography

- **Albert Sans** (`font-display`, `font-sans`) for headings, UI, numbers. **Literata** (`font-serif`) for long reading
  text (`.prose-axtner`) and for a small *italic* accent (for example "Ihr neues" in the hero, captions on photo prints).
- Sizes (fluid, already tokens):

| Role | Class | Notes |
|---|---|---|
| Page H1 | `text-display-xl font-bold` or the hero pattern | one H1 per page; keep keywords in it |
| Section H2 | `text-h2 font-bold` | short, a question or a promise ("Welche Heizung passt zu meinem Haus?") |
| Card title H3 | `text-h3 font-bold` or `text-xl font-bold` | |
| Lead paragraph | `text-lead` or `text-lg text-ink-700` | max. 2–3 lines, `measure` (72ch) |
| Body | default, `text-ink-700` for secondary paragraphs | |
| Label / meta | `label` utility (sentence case, 600) | uppercase only for the small eyebrow tags below |
| Numbers, prices, sizes | `figure` utility (tabular numbers) | |

- Headings use `text-wrap: balance` automatically; keep them to 1–2 lines on desktop.
- All website text is German, "Sie" form, plain and short. No marketing superlatives.

---

## 4. Layout and spacing

- Width: `container-x` (max 90rem, fluid side padding). Never invent another max width for a section.
- Vertical rhythm: `section-y` on every section.
- Typical grids:
  - text + visual: `grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 items-center`
  - sticky intro + content: `lg:grid-cols-[0.8fr_1.6fr]`, intro column `lg:sticky lg:top-28 lg:self-start`
  - cards: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3` (or 4 for link rows)
- Mobile first: every section must read top to bottom on 390 px. Side-by-side becomes stacked; horizontal galleries
  become swipe rows.

---

## 5. Building blocks (copy these recipes)

### Section header with eyebrow
```tsx
<p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-schiefer">
  <span aria-hidden className="h-0.5 w-8 bg-signal" /> Heizung
</p>
<h2 id="…-titel" className="mt-3 text-h2 font-bold">Welche Heizung passt zu meinem Haus?</h2>
<p className="measure mt-4 text-lg text-ink-700">…</p>
```
The short red line before the eyebrow is the site's signature mark. Every section has `aria-labelledby` pointing to its H2.

### Cards
- Default card: `rounded-card bg-white p-6 shadow-1 ring-1 ring-fuge`, hover `hover:shadow-2 hover:ring-ink`.
- Emphasis card (one per section at most): `rounded-card bg-ink p-6 text-keramik`.
- Photo card: image on top (`Img`, ratio 4:3 or 5:2), title, one line of text, a link row at the bottom (`mt-auto`).
- Floating UI (dialogs, panels, hero cards): `rounded-float shadow-3`.
- Radii by hierarchy only: `rounded-chip` (2 px: buttons, inputs, tags), `rounded-card` (6 px), `rounded-float` (14 px).

### Buttons (`src/components/ui/Button.tsx`)
- `LinkButton` / `buttonClass(variant)`: `primary` (red, the one main action), `dark`, `outline` (secondary),
  `light` / `outline-light` (only on dark sections), `ghost` (text link look).
- Hover fills the button from the bottom like a basin; primary squashes on press (`btn-squash`). Don't restyle buttons
  per page.
- Button labels are verbs: "Bad-Budget berechnen", "Heizung anfragen", "Bad planen".

### Links
- Inline "more" link with the red underline and an arrow:
  `font-semibold underline decoration-signal decoration-2 underline-offset-8` plus the arrow SVG that moves 4 px on hover.
- Links inside long text: `.prose-axtner a` (water colour). External links: `target="_blank" rel="noopener noreferrer"`
  and "(externer Link)" in the accessible name.

### Numbered steps
Big `figure` numbers (01, 02 …) or round badges, a hairline `border-t border-fuge` between steps, step title bold, one
sentence of text. Used in "Ablauf", the planner steps and the heating process.

### Photo prints (homepage hero)
White frame (`bg-white p-3 shadow-3`), slight rotation (±3–4°), a strip of "tape" on top, caption in Literata italic,
straightens on hover. Use only for entry points or personal moments, never for product lists.

### Contact block
Phone with `figure` and the phone icon in red, `OpenStatus` (open/closed now), opening hours as one line. On pages with a
form the phone stays visible next to it.

---

## 6. Images

- Real, lived-in German homes, not showroom kitsch. Warm daylight or warm evening light (2700–3500 K), soft shadows.
  Format `.webp` in `/public/images`, always through `Img` (`next/image`).
- Ratios used: hero 16:9, cards 4:3, portrait 4:5, wide bands 5:2.
- Never: text, logos or watermarks in images, recognisable people, copies of manufacturer products or of
  ELEMENTS / elements-show.de imagery.
- Claude never generates images: add a request to `.ai/image-requests.md` and use the planned path straight away.
- Alt text in German, describing what is shown; decorative images get `alt=""`.

---

## 7. Drawings, diagrams and 3D

The homepage explains things with drawings made in code (SVG, CSS, WebGL), not with stock graphics:
- **Line drawings:** 2 px strokes in `ink`, water in `wasser`, heat in `kupfer` → `signal`, oak in `eiche`,
  hairlines in `fuge`. Isometric where it shows a building or a room (`src/components/home/haus/iso.ts`).
- **"Die Leitung" (the pipe):** a line that draws itself as you scroll, the signature motif (`.leitung-draw`,
  `.leitung-drop`).
- **Map:** borderless roads that fade in from the edges to a red location dot; one click opens Google Maps. No embedded map.
- **3D (three.js / react-three-fiber):** only built from simple shapes (no copied product models), transparent
  background, soft contact shadow, slow motion that never shows the back of an object, still with reduced motion.
  Load it with `dynamic(…, { ssr: false })` and only from `sm` up.

---

## 8. Motion

- Motion must explain or guide: assemble, draw, lay, reveal. No bouncing for its own sake.
- Easing and duration tokens only: `ease-(--ease-settle)` (things that arrive), `ease-(--ease-flow)` (things that move),
  `ease-(--ease-snap)` / `--ease-spring` (small tactile UI), `duration-(--duration-short|medium|long|scene)`.
- Scroll entrances in CSS first: `.rise` (children lift in one after another), `.reveal` (image opens from the bottom).
  GSAP/ScrollTrigger only for multi-step scenes, loaded lazily (`nearViewport`).
- One orchestrated moment per page (on the homepage: tiles are laid, then the hero content appears).
- **Always:** respect `prefers-reduced-motion` and the "Reduziert" quality setting (`html[data-quality="reduziert"]`):
  everything is simply there, nothing hidden. Anything that moves for more than 5 s gets a pause control.
- No scroll-jacking, no pinning longer than one screen.

---

## 9. Accessibility (WCAG 2.2 AA)

- Contrast: text tokens above pass on `keramik`/`kalk`; red and copper text only large and bold.
- Touch targets at least 44 px (`min-h-11`), visible focus (`focus-visible` outline in signal or keramik on dark).
- Every section: a heading and `aria-labelledby`. Decorative SVGs: `aria-hidden`. Informative drawings: `role="img"`
  with a German `aria-label`.
- Tabs, accordions and selectable lists use real roles (`tablist`/`tab`, `details`/`summary`, `aria-pressed`) and work
  with the keyboard (arrow keys in tab lists).

---

## 10. Content rules that shape the design

- Weighting across the site follows the business: **bath about 50 %, heating about 35 %, building services about 15 %**,
  company/team at most 10–12 %.
- Never invent prices, funding amounts, reviews, projects, staff, certificates or awards. Unconfirmed facts are not
  shown on the page; list them in a `docs/PRUEFEN-*.md` file (see `docs/PRUEFEN-STARTSEITE.md`).
- No air conditioning anywhere until Axtner confirms it offers it.
- No third-party scripts or requests from the browser; data from Frappe or other services only server-side.

---

## 11. Page template (start here for a new page)

1. **Page hero** (keramik or kalk, not a copy of the homepage stage): eyebrow + H1 + one lead sentence + the page's main
   action (one red button) + phone. A photo or a code drawing on the right.
2. **Answer first:** the section that answers the visitor's main question (what does it cost, how does it work, which
   system fits).
3. **Explain:** steps, a diagram or a comparison (cards or a table).
4. **Proof without invention:** real photos, brands Axtner works with, process; no fake numbers.
5. **Next step:** a calculator, the planner or the request assistant (one dark section is allowed here).
6. **FAQ** (`details`/`summary`, real questions only) and the footer, which already contains the contact block and map.

---

## 12. Checklist before a page is done

- [ ] Only tokens, no hard-coded colours; at most one red button per view.
- [ ] Eyebrow with the red line, `text-h2` headings, `container-x` + `section-y` everywhere.
- [ ] Sections alternate keramik / kalk; at most one dark section, not two in a row.
- [ ] Works on 390 px; touch targets ≥ 44 px; keyboard works.
- [ ] Reduced motion: nothing hidden, nothing moving.
- [ ] Images `.webp` through `Img`, German alt text, requests in `.ai/image-requests.md`.
- [ ] No invented facts; open points listed in a `PRUEFEN` file.
- [ ] `npx tsc --noEmit -p .`, `npx eslint src --quiet`, `npm run build` and `npx playwright test` pass.

---

## 13. Where to look in the code

| What | File |
|---|---|
| Tokens, utilities, scroll animations | `src/app/globals.css` |
| Buttons, accordion, icons, images | `src/components/ui/` |
| Hero (tiled wall, 3D washbasin, photo prints) | `src/components/home/hero/` |
| Steps with images on scroll | `src/components/home/ablauf/` |
| Isometric drawing with GSAP assembly | `src/components/home/haus/` |
| Heating section (system cards, process, funding note) | `src/components/home/heizung/HeizungSektion.tsx` |
| Selectable list with 3D photo stack | `src/components/home/StilWahl.tsx` |
| Planner preview (2D / 3D) | `src/components/home/PlanerVorschau.tsx` |
| Eyebrow with the red line | `src/components/ui/Eyebrow.tsx` |
| Leistungen hub (page built from this guide) | `src/components/leistungen/LeistungenHub.tsx` |
| Footer contact block and code map | `src/components/layout/Footer.tsx`, `src/components/layout/KarteSkizze.tsx` |

### Service-page building blocks (added for the Bad subpages, reusable everywhere)
| Need | Where |
|---|---|
| "Kurz beantwortet" + chapter list under the hero | `page.answer` in `src/content/pages/*.ts` → `src/components/blocks/Kurzantwort.tsx` |
| Numbered photo cards instead of icon cards | give every `features` item an `image` |
| Photo mosaic (first card large) | block `photoCards` |
| Next step in the middle of a page | block `band` |
| Closing CTA with photo, phone and hours | `cta` with `image` |
| Photos on "Weiterlesen" cards | automatic for Ratgeber links (`linkImage` in `Blocks.tsx`) |
