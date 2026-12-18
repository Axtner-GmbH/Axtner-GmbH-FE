# Open points (all former sessions, merged 2026-12-16, updated 2026-12-17)

One session (the lead) keeps this list. Status: `[ ]` open · `[x]` done · `[A]` needs an answer or data from Axtner.
Round 1 (sections A to E) was coded by five agents and reviewed together on a production build on 2026-12-17.

## Open: decisions by the owner
- [ ] Homepage is still 24 phone screens (was 33). Proposal: merge "Badstile" with the 3D-planner preview, shorten Wärmepumpe, merge Wartung into Heizung, reduce Karriere to one strip. No section is removed without an OK.
- [ ] Upload of a CV in the job form: needs an upload endpoint, size/type limits, virus check, privacy text and a retention period. Frappe already has the field `lebenslauf`.

## Fixed by the owner
- The photo-word banner on /leistungen and all service pages (`src/components/hero/WortHero.tsx`, `WortZoom.tsx`, `wortHero.module.css`) stays in its original version. The round-1 redesign (toned photo, outline, lower height, no zoom on phones) was rejected on 2026-12-17.

## Frappe: state on 2026-12-17
- [x] New and changed content of round 1 imported (three-way: only fields nobody had edited in Desk; database backup made first). Seed files on the server match the repo; the previous ones are in `~/axtner_seed.before-1217`.
- [x] All website forms, the planner (save, reopen, enquiry) and the honeypot tested against the real Frappe, every field compared, test records deleted.
- [x] News address correction deployed 2026-12-17: `vigour_smart` keeps its address when saved.
- [x] New material fields deployed 2026-12-17 (23 materials; backup `20261217_142002`, old app in `~/axtner_web.before-1217b`). An irregular test tile was uploaded, saved, shown in the planner and deleted.
  - `Axtner Planner Material`: shape, photo, joint, patterns, parts (`Axtner Material Part`), live preview. Code shared with the planner: `src/lib/tiles`; after a change there run `node backend/tools/build-material.mjs`.
- [ ] `lead_notification_email` is empty in Axtner Website Settings: nobody is notified of new enquiries. Needs the address, and a check that the server can send mail.
- [ ] Axtner Service Area is empty: enquiries from outside are not flagged.

## Open: before launch
- [ ] Hidden `[PRÜFEN]` markers are still in the page source (more than 50 pages). Visitors do not see them, search engines can read them.
- [ ] 130 of 162 facts are not verified yet
- [ ] Real phones, Safari, screen reader, Lighthouse; the Gemini picture in the planner
- [ ] Style names: "Badstile" on the homepage are really room types (Familienbad, Duschbad …)
- [ ] 44 product pages with a title or description outside the usual length (`npm run qa:content`)
- [ ] Four images requested in `.ai/image-requests.md`; then set `image.name` and alt text in the four new articles
- [ ] `docs/design/HOMEPAGE-STIL.md` sections 4 and 5: button radius and section spacing changed

## Dates
- **2027-02-01:** move the 2027 funding values in `rechner.json` and `facts.json` to current (climate bonus 12 %, cost limit 27,250 €) and enter the next step (from 2027-08-01: 8 %, 26,500 €)
- **Q1 2027, start day not published yet:** heat pump grant changes to 15 % plus 15 points for EU origin
- **2027:** check whether KfW 455-B opens again

## Next round: missing pages
1. foerderung: heizungsgesetz-geg, steuerbonus-sanierung, bafa-einzelmassnahmen, hydraulischer-abgleich, sanierungsfahrplan-isfp
2. Heizung guides: heizlast-berechnen, hybridheizung, gasheizung-alternativen, pelletheizung, heizkoerper-austauschen, fussbodenheizung-nachruesten, heizung-stoerung-was-tun, heizungswartung, heizkosten-sparen, heizung-entlueften, solarthermie
3. Haustechnik guides: wasserenthaertung, trinkwasserhygiene-legionellen, warmwasserbereitung, kontrollierte-wohnraumlueftung, wasserschaden-vorbeugen, smart-home-heizung, regenwassernutzung
4. Glossar, style pages, Marken, Standorte, Einzugsgebiet; Bundesländer only with verified programmes

## Needs Axtner
- [A] Bathroom price ranges are shown (homepage 17,000 to 24,000 € for 8 m²) but not confirmed by Axtner
- [A] Homepage says 20 brands, /produkte says 26: which is right?
- [A] Service area postcodes and the text for enquiries from outside
- [A] Product data: prices (none of 201), article numbers (41 missing, many shared), exact dimensions (119 approximate), photos/3D models; 5 Hansa sets listed twice; wrong descriptions (Sigma30/Sigma20, Hansa Aurelia, V&B Antao "500x750 mm")
- [A] Tiles and other coverings: real ranges with photo, size, joint and price (today: 13 neutral examples, 4 homepage tones, 1 wallpaper, 5 tiles of The Mosaic Factory without a price)
- [A] Photo usage rights, team photos, reference projects, reviews, reviewer name, Handwerksrolle entry
- [A] Datenschutz: hosting provider, data protection officer, storage periods (enquiries, plans, logs), who deletes a saved plan; Google contract (party, paid tier without training, data processing terms); AGB text
- [A] Promises on the pages: Samsung "24 Stunden" reply and "7 Tage" installation, job benefits

## Done in round 1 (2026-12-16/17)
- [x] **A. Layout and mobile:** pipe line, sideways overflow, mobile menu, cookie button, quick-action bar, footer targets, one button system, hash links, Merkliste in the header
- [x] **B. Products and contact:** 201 real products, 9 category pages, Merkliste with hand-over to the form, similar products, address and map box
- [x] **C. 3D planner:** honest totals, templates, auto-furnish, eye level, start screen, phone steps, homepage choices, corner angles, walk mode with joystick, stickers and own pictures, several floors
- [x] **D. Services, forms, tools:** empty price values, internal notes, link fallback, step counts, wording, calculators on phones, search ranking, Wartung form, privacy text for plans and Merkliste
- [x] **E. Content:** three funding pages, one Heizung guide, funding calculator corrected (80 % cap, children, several dwellings, 2027 values)
- [x] **Found in the review:** build failed with Frappe content because no funding sub-page exists there (`src/lib/static-params.ts`); cut-off text on the phone homepage; long headline on a news page

- [x] **Planner for bathrooms first (2026-12-17):** no furniture, kitchen units or automatic furnishing for other rooms; empty rooms with radiators and coverings stay; rule in `src/lib/planner/offer.ts`, older plans keep their furniture

- [x] **Fixed pages are static (2026-12-17):** service pages, homepage, settings, menu, Förderung and budget prices come only from `src/content`; news, jobs, Ratgeber, products and planner materials still come from Frappe. The eight unused DocTypes were deleted from Frappe the same day (backup `20261217_160635` with files, old app in `~/axtner_web.before-1217c`); `Axtner Glossary Term` and `Axtner Reference Project` stay for planned content.

- [x] **SEO round (2026-12-18):** 3D planner page with breadcrumbs, WebApplication and FAQ; Service data on 19 service pages; `og:locale` on every page; sitemap with images and real change dates; product titles at most 60 characters (`src/lib/produkte/meta.ts`). After changing a text in `src/content` run `npx tsx scripts/content-dates.ts`.
  - [ ] Product dates in the sitemap need the small backend change in `api.py` (`modified`) on the Frappe server; not deployed, the server was not reachable on 2026-12-18.

## How to test
- Build and tests with local content: `FRAPPE_URL= NEXT_DIST_DIR=.next-check npx next build`, then `FRAPPE_URL= NEXT_DIST_DIR=.next-check E2E_PORT=3200 npx playwright test --workers=1`
- Always build once with Frappe content too: `NEXT_DIST_DIR=.next-check npx next build`

## Planer: nur noch Bad und Heizung (2026-12-18)
- Erledigt: Möbel und Küchenmodule (9 Produkte) und die vier Stilpakete für Wohnen, Schlafen, Kinder, Küche sind aus dem Katalog entfernt; gespeicherte Planungen verlieren sie beim Öffnen (Schema 6); 3D und „Einrichten“ starten im Bad.
- Offen (Server, braucht Freigabe): dieselben 9 Produkte und 4 Stilpakete in Frappe löschen. Bis dahin filtert die Website sie heraus.

## Zweig `alles-statisch` (2026-12-18)
- Alle Inhalte kommen aus `src/content`: auch News, Jobs, Ratgeber, Produkte und der Planer-Katalog. Aus Frappe wird nichts mehr gelesen.
- Frappe empfängt weiterhin Anfragen, Bewerbungen, gespeicherte Planungen und die Heatmap.
- Stand der Inhalte: am 2026-12-18 mit Frappe verglichen, gleiche Einträge (201 Produkte, 14 News, 8 Jobs, 33 Ratgeber-Artikel, 23 Materialien).
