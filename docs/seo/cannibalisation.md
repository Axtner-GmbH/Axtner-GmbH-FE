# Cannibalisation check and final page list (Phase 1b)

Basis: the existing URLs from the audit (chapter 2.1) and the new page inventory from the brief. Rule: **one primary keyword and one search intent per URL**. If an existing page already covers an intent, that page gets expanded instead of a new page being created. The full mapping, one row per URL, is in [keyword-map.csv](keyword-map.csv) (191 rows).

> **Count note:** chapter 2.1 of the audit says "/news/* (17)" but lists only 15 news URLs (14 articles + the duplicate `vigourderbyaquawash`). The code and the keyword map therefore contain **54 existing URLs**, not 55. `[PRÜFEN]`: are there 2 news URLs missing from the audit?

## 1. Conflicts found and decisions

| # | Competing URLs | Problem | Decision |
|---|---|---|---|
| 1 | `/leistungen/bad/barrierefreies-bad` (existing) · `/ratgeber/bad/barrierefreies-bad` (brief) · `/news/barrierefreies-bad` (existing) · `/foerderung/zuschuss-barrierefreies-bad` (brief) | Four pages on "barrierefreies Bad" | Split by intent: **service** = "barrierefreies Bad umbauen lassen" (local, transactional) · **Ratgeber** renamed to **`/ratgeber/bad/barrierefreies-bad-planen`** = "Maße nach DIN 18040-2" (informational) · **Förderung** = "Zuschuss" (Pflegekasse/KfW) · **News** keeps the product angle and links to the Ratgeber page. |
| 2 | `/leistungen/heizung/foerderung-heizung` (existing) · `/foerderung/heizungsfoerderung` (new) | Same keyword "Heizungsförderung" | The new page is the **nationwide informational** page (programmes, rates, sources). The existing page changes to the **local transactional** intent "Förderantrag mit Axtner" (we plan to be eligible, confirm the application, follow it through to payout). URL stays. |
| 3 | `/news/gas-hybridheizung`, `/news/broetje_kit65` · `/ratgeber/heizung/hybridheizung` | News articles rank for "Hybridheizung" | The Ratgeber page is the evergreen page. Both news posts are de-optimised to the product angle (title/H1 name the product) and link to the Ratgeber page. |
| 4 | `/news/froeling-…` · `/ratgeber/heizung/pelletheizung` | As in #3 | As in #3. |
| 5 | `/news/broetje_waermepumpe_eco1` · `/ratgeber/waermepumpe/luft-wasser` | Monoblock heat pump | As in #3. |
| 6 | `/news/dusch-wc-nachruesten` · `/ratgeber/bad/wc-arten` | Dusch-WC | Ratgeber = all WC types (broad); news = retrofitting a Dusch-WC (narrow). Cross-linked, no change of URL. |
| 7 | `/rechner/heizlast-schaetzung` · `/ratgeber/heizung/heizlast-berechnen` · glossary "Heizlast" | Three pages on "Heizlast" | Calculator = "Heizlast Rechner" (tool) · Ratgeber = "Heizlast berechnen" (method) · glossary **only as an anchor on the hub** (`/glossar#heizlast`), no own page. |
| 8 | Glossary terms JAZ, Hydraulischer Abgleich, Vorwand, Bodengleich (from the brief) | Each already has a Ratgeber page with the same intent | **Anchors on `/glossar` only**, linking to the Ratgeber page. Own glossary pages go only to terms without a competing page (see §2). |
| 9 | `/badinspiration/kleine-baeder` (brief) · `/ratgeber/bad/kleines-bad-gestalten` (brief) | Google shows the same results for "kleines Bad Ideen" and "kleines Bad gestalten" | **Style page dropped.** The Ratgeber page contains a picture gallery and links to the styles. |
| 10 | `/badinspiration` (new hub needed for `/badinspiration/<stil>`) · `/leistungen/bad/badinspiration-und-musterbaeder` (existing) | Two hubs on "Badinspiration" | The **existing page is the hub** (breadcrumb parent of all styles). `/badinspiration` → **301** to it. |
| 11 | `/rechner/waermepumpe-kosten` · `/ratgeber/waermepumpe/kosten` | Close keywords | Kept: tool intent ("… Rechner", "berechnen") vs informational intent ("… Kosten"). Each links to the other prominently. |
| 12 | `/rechner/heizungsfoerderung` · `/foerderung/heizungsfoerderung` | As in #11 | As in #11. |
| 13 | `/foerderung/foerderung-badsanierung` · `/foerderung/zuschuss-barrierefreies-bad` | Partial overlap | Kept: general ("what is funded for a bathroom at all – honestly, mostly only barrier-free measures and tax bonus") vs specific (Pflegekasse/KfW amounts and application). |
| 14 | `/leistungen/heizung/wartung-und-service` · `/ratgeber/heizung/heizungswartung` · `/ratgeber/waermepumpe/wartung` | Maintenance | Service = "Heizungswartung Bad Wörishofen" (local, form) · Ratgeber = "Heizungswartung Kosten / was wird gemacht" (nationwide) · WP maintenance = its own heat-pump intent. |
| 15 | `/deutschlandweit/online-badplanung` · `/leistungen/planungshilfen/3d-planer` | Online planning | Planner = self-service tool ("3D Badplaner kostenlos") · Layer B = service by Axtner ("Badplanung online lassen"). |
| 16 | `/standorte/kaufbeuren`, `/standorte/memmingen` | These are **partner showrooms**, not Axtner addresses | Pages allowed (real places where Axtner advises), but **no LocalBusiness schema** and no claim of an Axtner branch. `[PRÜFEN]`: does Axtner really advise there by appointment? If not, the pages are dropped and the showrooms become a section on `/standorte`. |
| 17 | `/leistungen/heizung/heizungsmodernisierung` · `/ratgeber/heizung/heizung-tauschen-ablauf` · `/ratgeber/heizung` (pillar) | Heating replacement | Service = "Heizungsmodernisierung" (local, transactional) · cluster = process ("Ablauf, Dauer") · pillar = "neue Heizung / welche Heizung" (comparison). |

Automated check in the generator: no duplicate URL, meta title or primary keyword in the map (result: 0 / 0 / 0).

## 2. Final list of new pages

| Section | Pages | Wave | Notes |
|---|---:|:-:|---|
| `/ratgeber` hub + 4 pillars | 5 | 1 | |
| Wärmepumpe cluster | 10 | 2 | |
| Bad cluster | 18 | 2 | `barrierefreies-bad` → `barrierefreies-bad-planen` (#1) |
| Heizung cluster | 14 | 3 | |
| Haustechnik cluster | 7 | 3 | |
| `/foerderung` hub | 1 | 1 | |
| Förderung pages + `/foerderung/bundeslaender` | 7 | 3 | |
| Bundesland pages | 0–8 | 3 | **conditional**: only with a verified, current state programme; otherwise a section on the overview page. Candidates in the map: BY, BW, NW, HE, NI, BE, HH, SN |
| `/rechner` hub + 5 calculators | 6 | 2 | Bad-Budgetkalkulator stays at its URL |
| `/glossar` hub + 12 term pages | 13 | 4 | Vorlauftemperatur, Pufferspeicher, spülrandlos, Brennwerttechnik, Bivalenzpunkt, Kältemittel, Heizkurve, Systemtrenner, Duschrinne, Abdichtung im Bad, Einzelraumregelung, Frischwasserstation |
| Badinspiration styles | 9 | 4 | `kleine-baeder` dropped (#9); `/badinspiration` → 301 (#10) |
| `/produkte/<kategorie>` | 0–10 | 4 | **conditional**: only categories that really exist after the GC import |
| `/marken` hub | 1 | 4 | |
| `/marken/<marke>` | 0–11 | 4 | **conditional**: only brands in the GC import |
| Trust: Geschichte, Team, FAQ | 3 | 4 | Contents from Axtner |
| Trust: Zertifizierungen, Referenzen | 2 | 4 | **conditional**: noindex and not linked until real evidence/projects exist (answer: none yet) |
| Layer B: `/deutschlandweit` + 4 services | 5 | 4 | All 4 services confirmed by the owner (Online-Badplanung, Videoberatung, Produktversand, Projektgeschäft) |
| Layer C: `/standorte` + 3 locations + `/einzugsgebiet` | 5 | 4 | Kaufbeuren/Memmingen see #16 |
| **Total** | **104 certain + up to 31 conditional** | | plus `/referenzen/<projekt>` once real projects exist → about 135–150 new pages |

## 3. Deviations from the inventory in the brief (decided as SEO lead)

1. `/ratgeber/bad/barrierefreies-bad` → `/ratgeber/bad/barrierefreies-bad-planen` (#1).
2. `/badinspiration/kleine-baeder` dropped (#9).
3. Glossary terms JAZ, Hydraulischer Abgleich, Vorwand, Bodengleich and Heizlast only as anchors (#7, #8).
4. `/badinspiration` is a 301, not a hub (#10).
5. Added hubs that the breadcrumbs need: `/deutschlandweit`, `/standorte`, `/marken` (as in the brief).
6. New glossary terms instead of the dropped ones, each chosen for having no competing page.
