# Internal linking (Phase 1b)

The per-page link plan is in the `planned_internal_links` column of [keyword-map.csv](keyword-map.csv). This page shows the structure and the rules.

## Site structure

```mermaid
flowchart TB
  HOME["/ (Startseite)"]

  subgraph A["Layer A – bundesweit"]
    RAT["/ratgeber"]
    WP["Pillar: /ratgeber/waermepumpe"]
    HZ["Pillar: /ratgeber/heizung"]
    BAD["Pillar: /ratgeber/bad"]
    HT["Pillar: /ratgeber/haustechnik"]
    WPc["10 Cluster: kosten, altbau, luft-wasser …"]
    HZc["14 Cluster: heizungsgesetz-geg, hybridheizung …"]
    BADc["18 Cluster: badsanierung-kosten, masse-im-bad …"]
    HTc["7 Cluster: legionellen, enthaertung …"]
    FOE["/foerderung + 7 Seiten (+ Länder)"]
    REC["/rechner + 5 Rechner"]
    GLO["/glossar + 12 Begriffe"]
    STY["/badinspiration/&lt;stil&gt; (9)"]
    PRO["/produkte · /marken"]
    PLAN["3D-Planer"]
  end

  subgraph B["Layer B – deutschlandweit"]
    DE["/deutschlandweit + 4 Services"]
  end

  subgraph C["Layer C – lokal"]
    LEI["/leistungen (Service-Seiten)"]
    STO["/standorte + /einzugsgebiet"]
    KON["/kontakt"]
  end

  HOME --> RAT & LEI & FOE & REC & PLAN & STO
  RAT --> WP & HZ & BAD & HT
  WP <--> WPc
  HZ <--> HZc
  BAD <--> BADc
  HT <--> HTc
  WPc <-.-> HZc
  BADc <-.-> HTc
  WPc & HZc --> FOE
  BADc --> FOE
  WPc & HZc --> REC
  BADc --> REC
  WPc & HZc & BADc & HTc --> LEI
  BADc --> STY --> PLAN
  STY --> PRO
  GLO <-.-> WPc & HZc & BADc & HTc
  PRO --> PLAN
  LEI --> KON
  DE --> PLAN
  LEI --> STO
  STO --> DE
```

Solid arrow = required link · dashed = cross-cluster link (1–2 per page).

## Rules (enforced in the content QA report and the SEO crawl test)

| Page type | Links up | Links sideways | Links across | Links down / to conversion |
|---|---|---|---|---|
| Pillar | `/ratgeber` | other pillars (1–2) | matching `/foerderung` page, calculator | all its cluster pages, matching service page, CTA |
| Cluster | its pillar | 3–5 siblings | 1–2 pages in other clusters or a glossary term | matching service page, products, CTA |
| Service (`/leistungen/*`) | its hub | 1–2 sister services | 2–4 Ratgeber pages, Förderung | form / tool, `/einzugsgebiet` |
| Förderung | `/foerderung` | 1–2 Förderung pages | matching Ratgeber pillar | calculator, service page |
| Calculator | `/rechner` | – | matching Ratgeber + Förderung page | assistant or contact (optional) |
| Glossary term | `/glossar` | 2 related terms | matching Ratgeber page | – |
| Badinspiration style | existing Badinspiration page | 2 related styles | `/ratgeber/bad/badtrends` | "Stil im 3D-Planer öffnen", products |
| Layer B service | `/deutschlandweit` | – | matching pillar | planner / contact, plus `/einzugsgebiet` for on-site work |
| News post | `/ueber-uns/aktuelles` | – | 1–2 Ratgeber pages | service page |

Further rules:
- **Anchors** describe the target ("Kosten einer Wärmepumpe"), never "hier klicken"; no exact-match anchor repeated on the same page.
- **Breadcrumbs** on every page (BreadcrumbList); the parent comes from `Topic Cluster` in Frappe.
- **Orphans**: every new page gets at least 3 inbound links (hub + pillar/sibling + one cross link). The SEO crawl in CI fails on pages with 0 inbound links.
- **Mega menu**: columns "Ratgeber" (4 pillars), "Förderung" (hub + Heizungsförderung + Badsanierung + barrierefrei), "Rechner" (hub + 3 most used). The footer links all hubs.
- **Local vs national**: national pages link to local service pages only in a clearly marked box ("Im Allgäu? Wir bauen es ein"), never with local keywords in the body text.
