# Open points (all former sessions, merged 2026-12-16)

Sources: UI/UX review, product review, forms test, planner check, 3D session. One session (the lead) keeps this list.
Status: `[ ]` open · `[x]` done and checked · `[A]` needs an answer or data from Axtner.

## A. Design, layout, mobile (senior UI designer)
- [ ] Pipe line runs through text (Rechner, Ratgeber, Klima, news, jobs; homepage "Gebäudemanagement", "WÄRMEPUMPE", kink at "Wartung")
- [ ] Homepage 20 px too wide on phones, open menu cut off
- [ ] Mobile menu without main button
- [ ] Cookie button covers text, links and planner buttons
- [ ] Quick-action bar hides while scrolling down
- [ ] Footer links too small to tap; 12 px labels; logo tagline 9 px
- [ ] Giant photo words hard to read and push content down; blank strip under the homepage hero
- [ ] Buttons: square, rounded and pill mixed; four styles of process steps
- [ ] Homepage very long (20 screens desktop, 33 phone)

## B. Products and contact (senior product manager)
- [x] /produkte empty (restart by the user; empty answers are no longer cached)
- [ ] Placeholder products visible; price filter useless; style filter says the same for every product
- [ ] Product enquiry is a dead end: no list of several products, only the subject is prefilled
- [ ] Category pages missing (guide links point to them)
- [ ] Product pages thin, similar products missing
- [ ] Contact page: no street address, empty map area

## C. 3D planner (senior 3D product designer)
- [ ] Total counts products without a price as 0 €
- [ ] "Familienbad" template opens an empty room; auto-furnish "Modern" without bathtub
- [ ] "Augenhöhe" shows the room from above
- [ ] Start screen without logo/way back; templates without preview
- [ ] Steps 4 and 5 off-screen on phones
- [ ] Homepage choices (tile, tap, light) are ignored
- [ ] Angle display at the room corners: check
- [ ] Walk mode passes through walls; no joystick check
- [ ] Wall stickers/pictures
- [ ] Several floors

## D. Service pages, forms, calculators, search (senior UX designer)
- [ ] Price tables with empty "Richtwert" column; empty "Puffer einplanen" box
- [ ] Internal note "Noch nicht gegen die Quelle geprüft" is public
- [ ] Links to pages that do not exist (buttons)
- [ ] "Drei Wege zu uns" on every page, even below the contact form; phone number repeated
- [ ] Step counts do not match the promise ("Sechs Fragen" → "Schritt 1 von 8")
- [ ] Budget result promises a concrete offer
- [ ] Calculators start below a long intro on phones; source table cut off
- [ ] Search without results offers no help
- [ ] "Mehr erfahren" links without target name; Du/Sie mixed; "Badstile"; "3D Planer"/"3D-Planer"
- [ ] Wartung form is not used; job application without CV upload

## E. Missing pages (senior SHK editor)
- [ ] /foerderung/heizungsfoerderung, /foerderung/foerderung-badsanierung, /foerderung/zuschuss-barrierefreies-bad
- [ ] /ratgeber/heizung/heizung-tauschen-ablauf
- [ ] Further Heizung and Haustechnik guides, Förderung sub-pages, Glossar, style pages, Marken, Standorte (next wave)

## Needs Axtner
- [A] Service area (postcodes), street address, real prices and budget ranges
- [A] Photo usage rights, team photos, reference projects, reviews, reviewer name
- [A] Datenschutz: hosting provider, storage periods, Google contract; AGB text
- [A] Funding facts: 151 values, none confirmed yet

## Where the agents stopped (2026-12-16, changes on disk, not committed, not reviewed)
- **UI designer (A): stopped by the owner.** About 40 files changed (layout, consent, home, hero, both Leitung files, Button, globals.css). Final check missing: screenshots at 390/768/1440 px, overflow, line against text boxes. Section A points stay open until checked.
- **Product manager (B): stopped by the owner.** Merkliste, category pages, product page parts and contact page changed. Two known faults still to fix or confirm:
  - [ ] Handing over the Merkliste lands at the top of /kontakt instead of at the form
  - [ ] After sending, the thank-you message is scrolled out of view
- Check at 15:47: `tsc` without errors, main pages answer 200 on the test server (port 3200).
- **3D product designer (C): stopped.** Price note, templates, furnishing, start choices, eye level/walk collision and pictures on walls are in the code (price.ts, space.ts, start.ts, view.ts, decals.ts, images.ts, PriceNote.tsx); floors.ts exists, how far several floors got is unknown. Geometry check for walk mode passed, browser check and planner tests missing.
- **UX designer (D): stopped** during visual checks. Empty price values, link fallback, process steps, search ranking, wizards and calculators changed; which of the 12 points are finished is unknown.
- **SHK editor (E): stopped** during final checks. All four missing articles exist without [PRÜFEN] text. 32 of 162 facts are now marked `verified`: have them checked against the sources before launch.

### State at the save (branch `website-verbesserungen`, not pushed)
- `tsc`: no errors. `eslint`: 5 errors, 4 warnings (visible ones in scene/Rig.tsx, furnish.ts, space.ts; `useSpace` is a plain function with a hook-like name → rename). No production build and no e2e tests run.
- Scan of all agent changes: no secrets, no new network calls, no files outside the planned areas.

### How to continue
1. Start the test server: `FRAPPE_URL="" NEXT_DIST_DIR=.next-check FORM_LIMIT_PRO_STUNDE=1000 npx next dev -p 3200`
2. Fix the eslint errors, then check sections A to E point by point (screenshots 390/768/1440 px) and finish what is open.
3. Production build and e2e tests, then the owner rebuilds port 3000.
4. Import new and changed texts/articles into Frappe (needs server access from the owner); until then the new articles are not live with FRAPPE_URL set.
