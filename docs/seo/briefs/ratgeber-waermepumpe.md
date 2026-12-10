# Content brief: Pillar "Wärmepumpe"

| | |
|---|---|
| URL | `/ratgeber/waermepumpe` |
| Layer / wave | A (nationwide) · Wave 1 |
| Primary keyword | Wärmepumpe |
| Secondary keywords | Wärmepumpe Kosten, Wärmepumpe Altbau, Wärmepumpe Vor- und Nachteile, Wärmepumpe Förderung, wie funktioniert eine Wärmepumpe |
| Search intent | Informational (research phase before buying); readers compare options and want a clear "does it suit my house?" answer |
| Reader | Owner of a detached or semi-detached house in Germany, existing building, gas or oil heating 15–30 years old |
| Length | 2,500–3,500 words (follows intent; no padding) |
| Meta title | Wärmepumpe: Kosten, Altbau, Förderung erklärt \| Axtner |
| Meta description | Wie funktioniert eine Wärmepumpe, was kostet sie und lohnt sie sich im Altbau? Unser Ratgeber erklärt Technik, Kosten, Förderung und Planung. |
| Schema | Article (`author`, `reviewedBy`), BreadcrumbList, FAQPage |
| CTA | Heizungsanfrage-Assistent (primary) · Wärmepumpen-Kostenrechner (secondary) |

## Angle
Honest decision guide from a heating installer that also installs pellets, hybrids and gas: when a heat pump is the right choice, and when it isn't. That neutrality is the E-E-A-T advantage over manufacturer and comparison sites.

## Answer-first intro (2–3 sentences, quotable)
Definition sentence + verdict, e.g.: "Eine Wärmepumpe gewinnt Heizwärme aus Luft, Erdreich oder Grundwasser und braucht dafür nur einen Teil der Energie als Strom. In den meisten Bestandsgebäuden funktioniert sie wirtschaftlich, wenn die Vorlauftemperatur an kalten Tagen bei etwa 55 °C oder darunter liegt [PRÜFEN: Grenzwert + Quelle]."

## Outline (H2 / H3)
1. **So funktioniert eine Wärmepumpe** – Kältekreis in 4 Schritten (simple diagram, own illustration), Wärmequellen
2. **Welche Wärmepumpe passt?** – comparison table Luft-Wasser / Sole-Wasser / Wasser-Wasser / Luft-Luft (cost, efficiency, space, permits) → links to clusters
3. **Eignet sich mein Haus?** – 5-point self-check (Vorlauftemperatur, heat load, radiators, power connection, space outside) → `/ratgeber/waermepumpe/altbau`, `/ratgeber/waermepumpe/mit-heizkoerpern`
4. **Was kostet eine Wärmepumpe?** – cost range table by type (Richtwert, "Stand"), cost drivers, running costs → `/ratgeber/waermepumpe/kosten`, `/rechner/waermepumpe-kosten`
5. **Effizienz verstehen: JAZ, COP, SCOP** – short, link to cluster
6. **Förderung** – box with current programme overview from `Funding Program` → `/foerderung/heizungsfoerderung`, `/rechner/heizungsfoerderung`
7. **Strom: Verbrauch, Tarif und Photovoltaik** → two clusters
8. **Lautstärke und Aufstellung** → cluster
9. **Ablauf: vom Check bis zur Inbetriebnahme** – 6 steps with durations → `/leistungen/heizung/regenerativ-heizen`
10. **Wann eine andere Heizung besser ist** – hybrid, pellets → Heizung cluster
11. **Wartung** → cluster
12. **FAQ** (6–8)
13. Sources · author · reviewer · company box

## Must include
- Comparison table (types), cost table, eligibility checklist, one simple diagram.
- Every number with a source and "Stand: MM/JJJJ", stored in Frappe fields (no hard-coded values).
- "Aus unserer Praxis" box: placeholder only, no invented project.

## Facts to verify before publishing (`[PRÜFEN]`)
| Fact | Last known value (unverified) | Source to check |
|---|---|---|
| Max. sensible Vorlauftemperatur for an efficient heat pump | ~55 °C | Fraunhofer ISE field studies on heat pumps in existing buildings |
| Typical JAZ of air-water heat pumps in existing buildings | ~3 to 3.5 | Fraunhofer ISE "WPsmart im Bestand" |
| Federal heating subsidy (KfW 458): base rate, bonuses, cap | 30 % base, +20 % speed bonus, +30 % income bonus, +5 % efficiency bonus, max. 70 %, eligible costs up to 30,000 € | kfw.de (product 458), BEG guideline |
| GEG rule for new heating systems (65 % renewable) and its link to municipal heat planning | in force since 01/2024; political reform announced – **current status unknown** | gesetze-im-internet.de/geg, BMWSB |
| Noise rules for outdoor units | TA Lärm guide values; state rules on distances | TA Lärm, state building codes, BWP noise calculator |
| Cost ranges per type | do not use without a current source or Axtner's own price data (`Budget Rule`) | Axtner / Frappe |

## Internal links
- Out: all 10 cluster pages, `/leistungen/heizung/regenerativ-heizen`, `/foerderung/heizungsfoerderung`, `/rechner/waermepumpe-kosten`, `/ratgeber/heizung/hybridheizung`, `/ratgeber/heizung/heizlast-berechnen`.
- In: `/ratgeber` hub, mega menu "Ratgeber", every Wärmepumpe cluster page, `/leistungen/heizung`, `/leistungen/heizung/regenerativ-heizen`, `/foerderung/heizungsfoerderung`, news heat pump posts.

## AI search / GEO
Definition sentence at the start of each H2; comparison tables in HTML (not images); FAQ answers of 40–60 words each; everything server-rendered.
