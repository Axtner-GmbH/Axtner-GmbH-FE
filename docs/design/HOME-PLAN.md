# Homepage design plan (step 1 of the homepage brief)

Status: **waiting for OK.** Nothing in this plan is built beyond what section 9 lists as "already there".
Scope: `/` and the global shell only. No other page changes.

## 0. Where the brief and the project differ

| Brief | Project | What I will do |
|---|---|---|
| Next.js 15 | Next.js 16.5 is installed (CLAUDE.md) | Stay on 16.5. |
| Rive for drop, flame, van | Not installed. Rive files must be drawn in the Rive editor; I cannot produce `.riv` files. | Build the three characters as own SVG + GSAP timelines. Same principles (squash, follow-through), no extra runtime. Swap to Rive later if someone draws them. |
| GSAP SplitText, Flip, DrawSVG, MorphSVG | `gsap` 3.15 is installed; these plugins ship in the free package since 3.13. | Use them, each loaded with `import()` only by the section that needs it. |
| One shared canvas with drei `<View>` | Today each 3D island has its own canvas, mounted only while visible. | Move hero caustics, mini bath, gallery distortion and house cutaway to one canvas in step 4. |
| D3 scales | Not installed. | Add `d3-scale` and `d3-shape` only (about 12 kB), no full D3. |
| Frame sequence from planner renders (section 7) | No renders exist. | Until they exist: the drawn SVG plan that builds itself (already there). The frame sequence goes behind `features.planerFrames`. |
| Crew and fleet photos, archive photos, references | None in the repo. | Sections 9 and 11 stay behind feature flags until FILL IN is answered. Section 8 runs without photos, with marked placeholders. |

## 1. Tokens (unchanged, already in `globals.css`)

| Token | Value | Use |
|---|---|---|
| `ink` | #070604 | text, dark grounds |
| `signal` | #CB241E | primary actions, heat, live signals only |
| `keramik` | #F8F7F4 | paper ground |
| `kalk` | #EBE9E4 | limestone ground |
| `schiefer` | slate grey | secondary text, concrete |
| `wasser` | blue-green | water, links |
| `kupfer` | copper | heat, pipes |
| `eiche` | oak | warm accents |
| `fuge` | joint grey | hairlines |

New for this page: `blaupause` (paper white with a 20 px grid, for sections 3 and 12) and `glasur` (a glazed-ceramic surface: two inset shadows, for section 6). Contrast of every text pair is checked in step 2 and listed in the README.

Radii `chip / card / float`, shadows `1 / 2 / 3`, durations `micro 120 / short 200 / medium 360 / long 640 / scene 1200 ms`.

Easing family (brief names mapped to the existing curves):

| Brief | Token | Character |
|---|---|---|
| `ease-pour` | `--ease-flow` | slow start, long run-out: water, pipes |
| `ease-settle` | `--ease-settle` | arrives and rests: panels, images |
| `ease-snap` | `--ease-snap` | short and decided: controls |
| `ease-spring` | new, a `linear()` spring | overshoot: range bar, segmented control, accordion |
| | `--ease-anticipate` | pulls back first: buttons, valve |

## 2. Font pairings

1. **Albert Sans + Literata** (chosen earlier, stays). Geometric but warm sans for headlines, a bookish serif for long reading. Both OFL, self-hosted with `next/font`, tabular figures, full German.
2. Bricolage Grotesque + Source Serif 4. More character in the display cuts, but the narrow widths fight the wide product photos.
3. Familjen Grotesk + Newsreader. Calm and Scandinavian; too quiet for a page that leans on kinetic type.

## 3. Signature element

1. **Die Leitung** (chosen earlier, stays). One pipe runs down the page. It carries water (blue-green) through Bad sections and heat (copper to red) through Heizung sections, branches in the picker, fills in the process section and ends at the contact valve.
2. Tile module: every layout sits on a 15 × 15 cm tile grid whose joints show at section edges. Strong for Bad, says nothing about Heizung.
3. Temperature line: a thin line that changes colour with the "room temperature" of each section. Too abstract.

## 4. Proposed order, merges and cuts

The brief lists 22 blocks. I keep all the tools and merge where two blocks answer the same question.

| # | Section | Change against the brief | Why |
|---|---|---|---|
| 0 | Utility bar, header, mega-menu | none | |
| 1 | Hero | none | |
| 2 | Situation picker | 6 options: "Ich möchte mich erst informieren" added | Ratgeber and Förderung have no other entry this high up |
| 3 | Leistungen | moved up from 4 | Visitors should see what Axtner does before a data tool |
| 4 | So arbeitet Ihre Haustechnik | none | |
| 5 | Heizwetter heute | moved down from 3 | Sits next to the house cutaway, where "heat pump efficiency" has context |
| 6 | Bad-Budget mini calculator | none | |
| 7 | 3D-Planer teaser | none | |
| 8 | Badinspiration | moved up from 10 | Follows the planner: "plan this style" |
| 9 | Referenzen | flag `referenzen`, off | No real projects yet |
| 10 | Vom ersten Anruf bis zum fertigen Bad | none | |
| 11 | Wartung & Service | none | |
| 12 | Seit 1975 | none | |
| 13 | Eigene Monteure, eigene Fahrzeuge | flag `team`, off | No own photos or numbers yet |
| 14 | Marken & Partner | none | |
| 15 | Ausstellungen | none | |
| 16 | Karriere | none | |
| 17 | Aktuelles | none | |
| 18 | FAQ | none | |
| 19 | Kontakt | none | |
| 20 | Footer | none | |
| 21 | Mobile bar, consent banner | none | |

Ground rhythm: dark (1) · limestone (2) · material (3) · paper (4) · blueprint (5) · ceramic (6) · dark (7) · white (8) · blueprint (10) · copper (11) · paper (12) · paper (14) · limestone (15) · red (16) · paper (17) · limestone (18) · dark (19, 20).

## 5. Sections

Every section lists: concept · style · technique · interaction · mobile · reduced motion · a11y · data. Wireframes: D = desktop, M = mobile.

### 0 Utility bar + header + mega-menu
Concept: the header is the fitting where everything connects; it gets out of the way when you read.
```
D  [tel] [mail] [● Jetzt geöffnet bis 17:00]                [Termin] [Anfrage]
   Leistungen▾  Über uns▾      AXTNER.      Planungshilfen▾  Ratgeber▾  Produkte  [⌕]
   ┌ mega ─────────────────────────────────────────────────────────────┐
   │ Bad        Heizung       Haustechnik      │  [preview image]       │
   │ item       item          item             │  one-line description  │
   └───────────────────────────────────────────────────────────────────┘
M  [☰]   AXTNER.   [⌕] [tel]      → full-screen sheet, accordion per group
```
Style: slim, hairlines, no shadow until scrolled. Technique: staggered column slide plus clip-path preview reveal; live dot pulse; header shrink on scroll down, return on scroll up. Interaction: hover or Enter opens, arrows move, Escape closes and returns focus. Reduced: instant open, no pulse. A11y: skip link, `aria-expanded`, roving tabindex. Data: `get_settings()`, navigation.

### 1 Hero
Concept: you step into a finished bathroom and change it yourself within ten seconds.
```
D  ┌──────────────────────────────────────────────────────────────┐
   │ Familienbetrieb im Allgäu                                    │
   │ H1 seit 1975 Ihr Fachbetrieb …        ┌ mini bath (3D) ────┐ │
   │ one sentence                          │                    │ │
   │ [Bad planen] [Heizung anfragen] tel   │ ○○○ ○○○ ○○○        │ │
   └───────────────────────────────── poster + caustics ──────────┘
M  label / H1 / sentence / buttons / mini bath (poster + CSS light swap on low tier)
```
Style: dark, immersive. Technique: caustics shader that follows the cursor; SplitText H1, characters rise with slight squash and overlap; buttons arrive last with anticipation. Interaction: three swatch rows (tiles, fittings, light); "Im 3D-Planer weiterplanen" passes `?fliese=&armatur=&licht=`. Reduced: poster, H1 visible at once, swatches still work. A11y: swatches are radio groups with German names. Data: `home.hero`. H1 text stays as it is (SEO, e2e test).

### 2 Wo möchten Sie anfangen?
Concept: one valve, six pipes; you pick the pipe that is yours.
```
D  Wo möchten Sie          ┌─□ Mein Bad ist in die Jahre gekommen
   anfangen?             ┌─┤   what happens next
                     ──■─┼─□ Meine Heizung ist alt oder defekt
                         ├─□ Ich brauche eine Wartung
                         ├─□ Ich möchte erst selbst planen
                         ├─□ Ich möchte mich erst informieren
                         └─□ Es eilt: Heizung oder Wasser   tel
M  heading / six rows, a short pipe on the left edge fills on tap
```
Style: limestone. Technique: DrawSVG pipe plus a moving dash for flow; on click the valve turns a quarter and the tile-wipe transition starts. Reduced: colour change only. A11y: plain links, preview text always visible. Data: `home.situations`.

### 3 Leistungen
Concept: three rooms, three materials; each reacts in its own way.
```
D  ┌ Bad (tiles) ──────┬ Heizung (copper) ─┬ Haustechnik (stone/air) ┐
   │ question          │                   │                         │
   │ BAD               │ HEIZUNG           │ HAUSTECHNIK             │
   │ 3–5 links + how   │                   │                         │
   └───────────────────┴───────────────────┴─────────────────────────┘
M  three stacked panels, tap expands
```
Technique (one per panel): tile flip wave from the cursor (CSS 3D on a grid of spans) · heat glow travelling along a copper pipe (shader in the shared canvas, CSS gradient on low tier) · air particles around the cursor (2D canvas). Interaction: open panel shows sub-services and one sentence on how Axtner works there. Reduced: static material textures. A11y: panels are headings with link lists, usable without hover. Data: `home.services`.

### 4 So arbeitet Ihre Haustechnik
Concept: the house is taken apart so you can see what you are paying for.
```
D  ┌ isometric house, pinned ────────────┐  1 Wärmepumpe
   │   roof / walls / pipes / devices    │  2 Pufferspeicher
   │   builds up while scrolling         │  3 Heizkörper / Fußbodenheizung
   └─────────────────────────────────────┘  4 Warmwasser  5 Bad  6 Enthärtung
                                            [text + link of the active part]
M  house on top (not pinned, builds once), list below as accordion
```
Style: isometric drawing in brand colours. Technique: scroll-pinned layer assembly (ScrollTrigger scrub); on select, connected pipes carry heat or water and the rest dims. Reduced: finished house, selection only changes colours. A11y: the list is the control; the drawing mirrors it. Data: `home.house[]` (label, text, href, flow). Existing `HausSchnitt` is the starting point.

### 5 Heizwetter heute
Concept: the page knows what today is like in Bad Wörishofen and what that means for a heat pump.
```
D  ┌ blueprint grid ───────────────────────────────────────────────────┐
   │ Außentemperatur   −2,4 °C        Strompreis heute (Day-Ahead)     │
   │ [Heute|Morgen]  ~~~~line~~~~     ▂▃▅▇▅▃▂▁▂▃  günstig 02–05 Uhr     │
   │ Richtwert Wärmepumpe: JAZ etwa …   [Zur Heizung]                  │
   │ Quelle: DWD (Bright Sky) · SMARD, Bundesnetzagentur. Stand 10:45  │
   └───────────────────────────────────────────────────────────────────┘
M  three stacked cards, curve scrolls sideways
```
Style: technical blueprint, tabular figures. Technique: curve draws in, odometer numbers, scrub readout on hover or drag, line morph Heute/Morgen. Reduced: static curve, numbers set at once. A11y: a data table behind "Als Tabelle anzeigen"; readout via `aria-live`. Data: server fetchers with 15 min revalidation and last-good fallback.
Open points before step 5: I will read the current Bright Sky and SMARD API docs and licence terms before writing the fetchers, and the efficiency estimate needs a formula with a source, otherwise it stays `[PRÜFEN]`.

### 6 Bad-Budget mini calculator
Concept: three choices, one honest range.
```
D  Raumgröße  [──●────] 8 m²       ┌ Richtwert ───────────────┐
   Standard   (Basis|Komfort|Premium)  │ ▓▓▓▓▓▓░░░░  … bis … €  │
   Umfang     (Teil|Komplett)      │ Stand: MM/JJJJ           │
                                   │ [Anfrage mit diesen Werten]
                                   │ Genaue Berechnung         │
M  inputs stacked, result sticks to the bottom of the section
```
Style: glazed ceramic controls. Technique: spring range bar, rolling numbers, segmented control with overshoot. Reduced: values change at once. A11y: native range and radio inputs, result in `aria-live="polite"`. Data: `getBudgetRules()` (mock today; values are placeholders and marked "Richtwert", `[PRÜFEN]` until Axtner confirms them).

### 7 3D-Planer teaser
Concept: a plan becomes a room in front of you.
```
D  ┌ dark ──────────────────────────────────────────────┐
   │ [plan → walls → furnished]     Ihr Bad planen, …   │
   │  scrubbed by scroll            1 Raum zeichnen     │
   │                                2 Einrichten        │
   │                                3 Ansehen, anfragen │
   │                                [Bad planen]        │
M  visual on top, steps below
```
Technique: scroll-scrubbed canvas frame sequence once renders exist (flag); until then the SVG plan that draws walls and drops fixtures in with a bounce (built, with pause button). Reduced: three stills. Data: `home.planner`.

### 8 Badinspiration
Concept: a rail of rooms you pull past you.
```
D  Badstile zum Weiterplanen                      [Alle Badstile]
   [img][img][img][img →            drag, cursor "Ziehen"
   Familienbad  Diesen Stil planen
M  native swipe with snap points
```
Style: white space, large images. Technique: WebGL bend that follows drag velocity and settles elastically (shared canvas, high tier only); clip-path reveal on entry (built). Reduced and low tier: plain scroll rail. A11y: arrow keys, buttons, real links. Data: gallery block of the Badinspiration page.

### 9 Referenzen (flag `referenzen`, off)
Architectural grid, filter chips with counts, Flip on filter change, before/after slider with a handle that squashes on grab. Not built until real projects exist. Wireframe in step 2 once the flag has content.

### 10 Vom ersten Anruf bis zum fertigen Bad
Concept: the pipe runs through six stations and switches each one on.
```
D  1 Anruf ──●── 2 Beratung ──○── 3 Planung ──○── 4 Angebot ──○── 5 Umsetzung ──○── 6 Übergabe
   text of each step writes in when the fill reaches it
M  vertical pipe on the left, steps to the right
```
Style: blueprint lines on paper. Technique: pipe fill tied to scroll, icons switch on, text writes in line by line (SplitText lines). Reduced: all steps visible, pipe full. Data: `home.process[]`.

### 11 Wartung & Service
Concept: a year on a dial; once a year the flame gets its check.
```
D  ┌ copper ground ─────────────────────────────┐
   │   (12-month dial, rotates with scroll)     │  why, what is included
   │        ▲ flame lights at the top           │  [Wartung anfragen]
M  dial smaller, above the text
```
Technique: rotating dial, own SVG flame (GSAP) that lights when the service point passes the top. Reduced: static dial, lit flame. A11y: decorative, text carries the content. Data: `home.service`.

### 12 Seit 1975
Concept: the years are the architecture of the section.
```
D  pinned, scrolls sideways:
   1 9 7 5        [Jahr offen]        [Jahr offen]        H E U T E
   Gründung       Generationswechsel  ELEMENTS-Partner    Planung in 3D
   [photo slot]   [photo slot]        [photo slot]
M  vertical, years as large type between entries, tab scrubber kept
```
Style: editorial. Technique: horizontal pinned timeline, giant numbers slide and scale, photos at parallax depths and from black-and-white into colour. Reduced: the tab scrubber that is built now. Rules: no stat tiles; unconfirmed years and empty photo slots stay marked `[PRÜFEN]`. Data: `home.story`.

### 13 Eigene Monteure, eigene Fahrzeuge (flag `team`, off)
Documentary photos, real numbers, SVG van that drives in, brakes with squash and follow-through and opens its doors on the team photo. Not built until photos and numbers exist.

### 14 Marken & Partner
Concept: the names are the design.
```
D  Bad          KEUCO / burgbad / Kaldewei / …        (image trails the cursor)
   Heizung      Buderus / Fröling / Brötje
   Haustechnik  Grünbeck / KEMPER / Viega / …
M  same list, tap shows the image inline
```
Technique: image trail on hover, letters spread slightly (variable letter-spacing via transform on split characters). Reduced: underline only. Data: brand blocks of the service pages (built). Images: only own or press-kit images; none exist, so the trail shows material swatches until then.

### 15 Ausstellungen
```
D  Kaufbeuren   [photo, tilts]  address, hours, ● status, Route
   Memmingen    [photo, tilts]  address, hours, ● status, Route
   [map, after consent]
M  stacked, no tilt
```
Technique: subtle 3D tilt with the cursor, pulsing status dot. Reduced: none. Data: `settings.showrooms`. Addresses, hours and photos are missing: `[PRÜFEN]`; JSON-LD per location only once the address is real.

### 16 Karriere
Concept: the one red room. `ARBEITEN BEI AXTNER` scrolls sideways at scroll speed; job links fill from the left on hover.
```
D  ┌ red, full bleed ───────────────────────────────────┐
   │  ARBEITEN BEI AXTNER  ARBEITEN BEI AX…  →          │
   │  one sentence · 8 offene Stellen                    │
   │  Anlagenmechaniker SHK ▸  Kundendienst SHK ▸ …      │
M  marquee smaller, links as list
```
Reduced: static headline. A11y: white on #CB241E is about 5.5:1 (AA for normal text); measured again in step 2. Data: `getJobs()`.

### 17 Aktuelles
Lead story with cover plus two index rows (built). Technique: slow zoom inside the mask, underline draws in. Data: `getNews(1,3)`; the 301 duplicate rule is respected in the data layer.

### 18 FAQ
6–8 questions in an accordion with spring height and a plus that morphs to minus. FAQPage JSON-LD. Answers must not contain prices or durations Axtner has not confirmed; such answers are worded without numbers or marked `[PRÜFEN]`. Data: `home.faq[]`.

### 19 Kontakt
```
D  ┌ dark ─────────────────────────────────────────────────────────┐
   │ Sagen Sie uns, worum es geht.            (large kinetic type) │
   │ Anrufen            Schreiben (1/2)             Vorbeikommen    │
   │ tel + ● status     Anliegen, PLZ → weiter      Ausstellungen   │
M  type / form first / call / visit
```
Technique: steps slide with overshoot, progress bar with secondary motion, water splash that forms a check mark on success ("Anfrage gesendet"). Reduced: steps swap, static check. A11y: react-hook-form + zod, errors linked with `aria-describedby`, focus moves to the first error. Data: `submitLead("home")`.
Change against today: the built form is one step; it becomes two steps as the brief says.

### 20 Footer
Giant wordmark rises from below; back-to-top "pours" upward with a drop. Adds the "Qualität" toggle (Auto / Reduziert).

### 21 Global helpers
Mobile bar "Anrufen / Termin / Anfrage" (built, hides on scroll down). Consent banner (built; equal-weight buttons). New: context cursor (default / Ziehen / Ansehen / Abspielen), magnetic primary buttons with squash, tile-wipe curtain for links that leave the homepage.

## 6. Motion spec

| Section | Technique (used once) | Principles |
|---|---|---|
| 0 | staggered columns + clip preview | overlapping action, secondary action |
| 1 | caustics shader + split characters | staging, squash & stretch, anticipation |
| 2 | pipe draw + flow dash + valve turn | anticipation, arcs |
| 3 | tile flip wave / heat glow / air particles | follow-through, appeal |
| 4 | pinned layer assembly | staging, solid drawing |
| 5 | curve draw + odometer + scrub | timing, slow in and out |
| 6 | spring range bar | squash & stretch, exaggeration |
| 7 | frame scrub with drop bounce | squash & stretch, timing |
| 8 | velocity bend | follow-through, overlapping action |
| 9 | Flip + slider handle squash | squash & stretch |
| 10 | pipe fill + line write-in | staging, timing |
| 11 | rotating dial + flame | secondary action, arcs |
| 12 | pinned horizontal kinetic years | staging, exaggeration |
| 13 | van with brake and doors | anticipation, follow-through |
| 14 | image trail | overlapping action |
| 15 | 3D tilt | appeal |
| 16 | velocity marquee | timing |
| 17 | mask zoom + underline draw | slow in and out |
| 18 | spring accordion + icon morph | squash & stretch |
| 19 | overshoot steps + splash check | anticipation, appeal |
| 20 | wordmark rise + pour | follow-through |

Engineering: one `gsap.ticker` loop drives Lenis and all timelines; each section registers through one `useSection()` hook that creates its timeline when within 50 % of a viewport and kills it when far away; device tier (high / medium / low) from memory, cores, `saveData`, connection and a WebGL probe decides between shader, CSS and static versions.

## 7. Generic-default review

| Section | Would it appear anywhere else? | Change |
|---|---|---|
| Hero | A dark hero with headline and two buttons would. | The visitor changes the bathroom in the hero itself. |
| Picker | A card grid of "our services" would. | Situations in the visitor's words on branching pipes, with the next step spelled out. |
| Leistungen | Three image cards would. | Three materials that each react differently. |
| Heizwetter | No. Local, live, tied to the trade. | Kept, but every number carries source and time. |
| Calculator | A lead form disguised as a calculator would. | Result is shown without asking for contact data first. |
| Story | "50 Jahre / 4 Bereiche / 1 Team" tiles would. | Years as type, no stat tiles. |
| Marken | A grey logo wall would. | Names as text, grouped by trade, linked to where they are used. |
| Karriere | A stock photo with "Wir suchen dich" would. | A red room with the actual open positions as links. |
| Kontakt | A long form would. | Three equal ways, two short steps. |
| FAQ | Yes, the format is common. | Kept for its use to visitors and search; only real questions. |

## 8. Risks

- 22 animated sections against Lighthouse ≥ 90 on mobile is tight. If the measurements in step 6 miss the target, the low tier becomes the default on phones.
- Pinned sections (4, 12) and smooth scroll together need care on iOS; both get a non-pinned mobile version from the start.
- Live data depends on two public services; the fallback is part of step 5, not an afterthought.

## 9. Already there from the earlier round

Top bar with live status, header, search, mobile bar, consent banner, back-to-top; hero with caustics and mini bath; situation picker (hover fill, no valve turn yet); Leistungen panels (expanding, no material effects yet); planner teaser with SVG plan; story as tab scrubber; drag gallery (no WebGL bend); brands as text; showrooms with consent map; news index with career list; one-step contact form with server action `home`; feature flags; `content/home.ts` with adapter. Type check, lint and build pass. The two new homepage e2e tests are written but have not been run.
