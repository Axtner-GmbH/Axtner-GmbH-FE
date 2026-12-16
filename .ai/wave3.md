# Wave 3 – image improvements

Audit of all 138 images in `/public/images` (December 2026). No image is missing, and no page hero is used twice.
This wave **replaces existing images** whose content or crop does not work on the page, and finishes the requests still open from earlier waves.

**Save every file under exactly the name given. It overwrites the old file, so no code change is needed.**
Where an alt text changes, the code has already been updated.

## Why these images are being redone

1. **The crop hides the subject.** Article and service heroes are 16:9 files, but on desktop the website shows them as an upright 4:5 / 6:7 crop from the centre, and on mobile as 16:10. Many current images have the subject at the right edge (heat pump, towel radiator, shower) and a dark empty wall in the left third (the old "dark area for text" rule). Visitors therefore see an empty wall.
2. **Everything looks the same.** About 40 bathroom images repeat one formula: beige stone, floating oak vanity, black tap, LED mirror, glass shower. 7 images are "papers and calculator on an oak table". 10 heat pump images are "grey outdoor unit next to a beige render wall on gravel".
3. **Wrong content:** `stil-modern` does not match its own alt text (grey tiles, black fittings). `solarthermie` shows PV-like panels instead of solar thermal collectors.
4. **Too small for retina:** a 1920×1080 file cropped to 4:5 is only 864 px wide, which looks soft on a 2× screen at 45 vw. New heroes are made at 2560 px.

## Composition rules for this wave (apply to every image)

- **Safe zone:** the main subject sits completely in the **middle 40 % of the width** and the middle 80 % of the height. The image must still read when cut to upright 4:5 from the centre *and* when shown as full 16:9.
- **No dark empty band** on the left or right. Text never sits on top of these images.
- Brand style from AGENTS.md: premium, architectural, warm, calm; real lived-in German homes; warm neutrals with a few new material tones (see each prompt); soft daylight or 2700–3500 K evening light; photorealistic editorial photography.
- Never: text, numbers on screens or dials, logos, brand names, watermarks, recognisable faces, or copies of real manufacturer products.
- **Variety:** each image below names its own palette or material so that the set stops looking like one room.

---

## A. Same motif, new composition (subject centred, no dark band)

- [x] *ratgeber-waermepumpe* → /public/images/ratgeber-waermepumpe.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe.json <ArtikelHero /> (pillar page /ratgeber/waermepumpe)
  - Alt (German): Außeneinheit einer Luft-Wasser-Wärmepumpe neben einem Einfamilienhaus im Abendlicht
  - Prompt: Eye-level, three-quarter view of a generic, unbranded dark anthracite air-to-water heat pump outdoor unit standing **in the exact centre of the frame** on a low concrete base, 1.5 m in front of a detached family house with white lime render and a larch-wood clad gable. Blue hour, warm 2700 K light glowing from a large window just behind the unit; a few ornamental grasses at its feet, gravel bed. The unit fills about a third of the frame height, with room above for the house. Calm, premium, photorealistic. No text, logos, brand names; no people.

- [x] *ratgeber-waermepumpe-altbau* → /public/images/ratgeber-waermepumpe-altbau.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-altbau.json <ArtikelHero />, src/app/(site)/leistungen/planungshilfen/heizungsanfrage-assistent/page.tsx, src/content/pages/heizung.ts
  - Alt (German): Älteres Einfamilienhaus mit Satteldach und Außeneinheit einer Wärmepumpe im Garten bei Winterlicht
  - Prompt: A 1960s Bavarian family house with a steep tiled saddle roof, ochre render and green wooden shutters, seen straight from the garden. A generic, unbranded light-grey heat pump outdoor unit stands **centred in front of the house** on a small paved pad, frost on the lawn, low winter sun from the side, breath of vapour rising from the unit. House and unit together sit in the central band of the frame; sky and frosty hedge fill the edges. Photorealistic. No text, logos; no people.

- [x] *ratgeber-waermepumpe-lautstaerke-abstand* → /public/images/ratgeber-waermepumpe-lautstaerke-abstand.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-lautstaerke-abstand.json <ArtikelHero />, src/content/pages/heizung.ts, src/content/pages/heizung-erneuerbar.ts
  - Alt (German): Außeneinheit einer Wärmepumpe mit Abstand zur Grundstücksgrenze, im Hintergrund eine Hecke und das Nachbarhaus in der Dämmerung
  - Prompt: The image must show *distance*. Camera low and central, looking along a narrow side garden: in the foreground centre a generic, unbranded anthracite heat pump outdoor unit; behind it, clearly a few metres away, a trimmed hornbeam hedge as the property line; behind the hedge the lit windows of a neighbouring house at dusk. Unit, hedge and neighbour's window line up on the vertical centre axis, so the gap between them reads as space. Soft blue-hour light, warm window light. Photorealistic. No text, no measuring lines, logos or people.

- [x] *ratgeber-waermepumpe-mit-photovoltaik* → /public/images/ratgeber-waermepumpe-mit-photovoltaik.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-mit-photovoltaik.json <ArtikelHero />, src/content/pages/haustechnik.ts, src/content/pages/heizung-erneuerbar.ts
  - Alt (German): Einfamilienhaus mit Photovoltaikmodulen auf dem Dach und Wärmepumpen-Außeneinheit im Garten bei Sonnenschein
  - Prompt: Frontal gable view of a compact modern family house with a dark tiled roof fully covered in black, frameless PV modules (generic), white render and oak front door. A generic white-grey heat pump outdoor unit stands **directly below the roof ridge, centred**, beside the entrance path. Clear midday summer sun, deep blue sky, the PV roof and the unit both inside the central 40 % of the width. Photorealistic architectural photography. No text, logos; no people.

- [x] *ratgeber-waermepumpe-mit-heizkoerpern* → /public/images/ratgeber-waermepumpe-mit-heizkoerpern.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-mit-heizkoerpern.json <ArtikelHero />
  - Alt (German): Großer weißer Flachheizkörper unter einem Fenster in einem hellen Wohnzimmer mit Eichenparkett
  - Prompt: Straight-on view of a tall window with deep reveal in a bright living room, a **large, wide white flat-panel radiator centred** beneath it (generic, white thermostatic head without markings). Oak parquet in herringbone, walls in a soft clay-pink lime paint (new tone for this series), a linen curtain pulled to one side, a ceramic vase on the windowsill. Winter morning daylight. Radiator and window are the clear centre of the picture. Photorealistic. No text, logos; no people.

- [x] *ratgeber-waermepumpe-wartung* → /public/images/ratgeber-waermepumpe-wartung.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-wartung.json <ArtikelHero />
  - Alt (German): Fachhandwerker prüft die geöffnete Außeneinheit einer Luft-Wasser-Wärmepumpe an einem Herbsttag
  - Prompt: A technician in a plain dark workwear jacket (seen from behind / side, face not visible) kneels **in the centre of the frame** at a generic, unbranded heat pump outdoor unit with its front cover removed and leaning against it; he checks the fins with a torch. Autumn garden, golden leaves on the gravel, soft overcast light. Technician and unit together form one compact group in the middle. Photorealistic. No text, logos, brand names; no recognisable face.

- [x] *ratgeber-waermepumpe-kosten* → /public/images/ratgeber-waermepumpe-kosten.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-kosten.json <ArtikelHero />, src/content/pages/heizung.ts, src/content/pages/haustechnik.ts
  - Alt (German): Heizungsfachmann bespricht mit Hauseigentümern ein Angebot für eine Wärmepumpe am Esstisch
  - Prompt: Seen from above at a slight angle: a solid oak dining table, **in the centre** a printed floor plan and a few loose pages (no readable text), three pairs of hands around it – one hand points with a pen at the plan, one holds a cup of coffee. Only hands and forearms, no faces. Warm afternoon window light, linen napkin, a glass of water. All the action inside the middle 40 % of the width. Photorealistic. No text, numbers, logos.

- [x] *ratgeber-waermepumpe-stromverbrauch-stromtarif* → /public/images/ratgeber-waermepumpe-stromverbrauch-stromtarif.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-waermepumpe-stromverbrauch-stromtarif.json <ArtikelHero />, src/content/pages/haustechnik.ts, src/content/pages/heizung-erneuerbar.ts
  - Alt (German): Stromzähler im Zählerschrank eines Einfamilienhauses neben der Inneneinheit einer Wärmepumpe
  - Prompt: Frontal view of a utility room wall: **centred**, an open white meter cabinet with two generic electricity meters and neat rows of circuit breakers (no readable labels or numbers), directly to its right a slim white heat pump indoor unit with insulated pipes. Bright, even daylight, light concrete floor, a wooden shelf with folded towels at the edge. Clean and orderly. Photorealistic. No text, numbers, logos or brand names; no people.

- [x] *ratgeber-bad-bodengleiche-dusche* → /public/images/ratgeber-bad-bodengleiche-dusche.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-bodengleiche-dusche.json <ArtikelHero />, src/content/pages/bad.ts
  - Alt (German): Bodengleiche Dusche mit großformatigen Bodenfliesen, Duschrinne an der Wand und Klarglas-Abtrennung
  - Prompt: Camera low (about 60 cm), looking straight into a walk-in shower **in the centre of the frame**: large-format light-grey stone-look floor tiles run without a step from the bathroom into the shower, a slim stainless wall drain at the back wall, one fixed clear glass panel, brushed steel rain head. Walls in pale blue-grey tiles (new tone, not beige). Soft daylight from a window just out of frame. The continuous floor line is the hero. Photorealistic. No text, logos; no people.

- [x] *ratgeber-bad-badheizkoerper* → /public/images/ratgeber-bad-badheizkoerper.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-badheizkoerper.json <ArtikelHero />
  - Alt (German): Schlanker anthrazitfarbener Handtuchheizkörper mit gefalteten Handtüchern neben einem Waschtisch aus Eiche
  - Prompt: Frontal view: a **tall, slim anthracite towel radiator centred** on a warm white wall, two folded linen towels hanging on it, to its left (still inside the centre zone) the edge of an oak vanity with a white basin. Late morning light, a little steam on the mirror edge. The radiator is the clear subject from top to bottom. Generic, unbranded. Photorealistic. No text, logos; no people.

- [x] *ratgeber-bad-fliesen-auswahl* → /public/images/ratgeber-bad-fliesen-auswahl.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-fliesen-auswahl.json <ArtikelHero />, src/app/(site)/leistungen/planungshilfen/bad-budgetkalkulator/page.tsx, src/content/pages/bad.ts
  - Alt (German): Großformatige, matte Bodenfliesen in warmem Greige neben einer Wand mit kleinformatigen, glasierten Fliesen in Sandtönen
  - Prompt: The corner where floor meets wall, **centred**: large-format matte warm-greige floor tiles with fine grout meet a wall of small, hand-glazed rectangular tiles in sand and honey tones, laid vertically, slight colour variation and gloss. A wooden stool with a folded towel stands in the corner. Raking side light so that the glaze and texture show. Both tile types clearly visible in the middle of the frame. Photorealistic material photography. No text, logos; no people.

- [x] *ratgeber-bad-bad-ohne-fliesen* → /public/images/ratgeber-bad-bad-ohne-fliesen.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-bad-ohne-fliesen.json <ArtikelHero />
  - Alt (German): Fugenloses Bad mit warmgrauer Spachteloberfläche an Wand und Boden, Holzwaschtisch und bodengleicher Dusche mit Glaswand
  - Prompt: Frontal view of a seamless bathroom: walls and floor in one continuous warm-grey trowelled microcement surface with soft cloudy texture, no grout anywhere. **Centred**: a solid wood vanity with a round stone basin; directly behind it, also inside the centre zone, a level-access shower with a clear glass panel. Soft daylight from a high window. Photorealistic. No text, logos; no people.

- [x] *ratgeber-bad-lueftung-schimmel-im-bad* → /public/images/ratgeber-bad-lueftung-schimmel-im-bad.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-lueftung-schimmel-im-bad.json <ArtikelHero />
  - Alt (German): Helles Bad mit gekipptem Fenster, Glasduschwand und Abzieher an der Wand nach dem Duschen
  - Prompt: Just after a shower: **centred**, a tilted-open window (tilt-turn, white frame) with cool fresh air and daylight coming in, light steam leaving through the gap; below and beside it a clear glass shower panel with fine drops and a squeegee hanging on a hook; a small round ventilation grille in the wall above. Light grey-green walls (new tone), white tiles. Calm, fresh mood. Photorealistic. No text, logos; no people.

- [x] *ratgeber-bad-badtrends* → /public/images/ratgeber-bad-badtrends.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-badtrends.json <ArtikelHero />
  - Alt (German): Modernes Bad mit bodengleicher Dusche, Waschtisch aus warmem Holz, matten dunklen Armaturen und fugenloser Wand in Sandton
  - Prompt: A current-trend bathroom shot as a symmetrical frontal view: **centred** a fluted warm-wood vanity with a sculpted stone basin and matt dark fittings, above it a pill-shaped mirror; left and right the edges of a sand-toned seamless wall; behind a glass panel a level-access shower with a niche. Accent: a terracotta-red towel (sparingly, brand red family). Golden evening light from the side. Photorealistic editorial. No text, logos; no people.

- [x] *ratgeber-bad-badsanierung-ablauf-dauer* → /public/images/ratgeber-bad-badsanierung-ablauf-dauer.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-badsanierung-ablauf-dauer.json <ArtikelHero />, src/content/home.ts, src/content/pages/bad.ts
  - Alt (German): Badezimmer während der Sanierung mit abgedichteten Wänden, Vorwandinstallation und abgedecktem Boden
  - Prompt: A bathroom mid-renovation, frontal and **centred**: a boarded pre-wall installation for a wall-hung WC and basin with pipe stubs, the shower corner coated in blue-grey waterproofing with sealing tape, the floor covered with grey protective fleece, a bucket and a trowel set down neatly, a work light standing on the floor. Orderly, professional site. Daylight from a bare window. Photorealistic. No text, logos; no people.

- [x] *ratgeber-bad-badmoebel-auswahl* → /public/images/ratgeber-bad-badmoebel-auswahl.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-badmoebel-auswahl.json <ArtikelHero />
  - Alt (German): Wandhängender Waschtischunterschrank in Eiche mit zwei Schubladen, heller Keramikwaschtisch und beleuchteter Spiegel in einem ruhigen Bad
  - Prompt: Frontal, **centred**: a wall-hung oak vanity with two drawers, the top drawer **pulled half open** showing a tidy interior with organiser trays; white ceramic basin, a softly backlit rectangular mirror above. Wall in deep olive-green tiles (new tone for variety), dark slate floor. Warm evening light. Generic, unbranded. Photorealistic. No text, logos; no people.

- [x] *regenerativ-heizen* → /public/images/regenerativ-heizen.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/pages/heizung.ts <PageHero /> (/leistungen/heizung/regenerativ-heizen), src/components/blocks/ServicePageView.tsx, src/content/pages/haustechnik.ts
  - Alt (German): Haus mit Solardach und Wärmepumpe im Garten bei Abendlicht
  - Prompt: Frontal gable view of a timber-and-render family house on a gentle Allgäu slope: the **whole house centred**, the south roof covered in dark solar modules, a generic heat pump outdoor unit next to the terrace, warm interior light glowing. Golden hour, soft hills and a light evening haze behind. House and unit inside the middle 40 %. Photorealistic. No text, logos; no people.

## B. New motif (too similar to other images)

- [x] *ratgeber-bad-masse-im-bad* → /public/images/ratgeber-bad-masse-im-bad.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/seed/articles/ratgeber-bad-masse-im-bad.json <ArtikelHero />, src/app/(site)/leistungen/planungshilfen/bad-budgetkalkulator/page.tsx, src/content/pages/bad.ts ("Bewegungsflächen" card)
  - Alt (German): Helles Bad in Frontalansicht mit wandhängendem WC, Waschtisch und bodengleicher Dusche, ein aufgeklappter Zollstock auf dem Boden zeigt die freie Bewegungsfläche
  - Prompt: Calm frontal view of a bright bathroom with white walls and light-oak details: wall-hung WC, a basin with a slim vanity, a level-access shower. **In the centre of the floor** a yellow wooden folding rule (generic, no printed brand; markings may be soft and unreadable) unfolded into an open angle, marking the free floor space in front of the basin. Clear even daylight, almost architectural-drawing calm. Photorealistic. No readable text or numbers, logos; no people.

- [x] *foerderung-heizung* → /public/images/foerderung-heizung.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/content/pages/heizung.ts <PageHero /> (/leistungen/heizung/foerderung-heizung), src/app/(site)/rechner/heizungsfoerderung/page.tsx, src/app/(site)/leistungen/planungshilfen/heizungsanfrage-assistent/page.tsx, src/content/pages/heizung-erneuerbar.ts, src/lib/rechner/katalog.ts
  - Alt (German): Neu installierte Wärmepumpen-Inneneinheit im Technikraum, daneben ein Ordner mit Unterlagen für den Förderantrag
  - Prompt: Currently this image is almost identical to foerderung.webp (papers and calculator on oak). New motif: a freshly installed, generic white heat pump indoor unit with a hot-water cylinder and neatly insulated pipes **in the centre** of a clean utility room; on a small wooden shelf beside it a closed grey ring binder and a clipboard with a form (no readable text). Bright daylight, light concrete floor, everything new and tidy – the moment just before the funding paperwork is finished. Photorealistic. No text, numbers, logos; no people.

- [x] *rechner* → /public/images/rechner.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/app/(site)/rechner/page.tsx <PageHero /> (/rechner), src/content/pages/heizung.ts
  - Alt (German): Zollstock, Fliesenmuster und ein Thermostatkopf auf einer Fensterbank im Morgenlicht
  - Prompt: The three things our calculators measure – area, material, heat – as one still life on a wide limestone windowsill, **centred**: a half-unfolded yellow wooden folding rule, three tile samples in different colours (sand, blue-grey, terracotta), and a white radiator thermostatic head without markings. Early morning light through the window, long soft shadows, a blurred garden outside. Photorealistic, calm. No readable text or numbers, logos; no people. (Do not use a desk with papers and a calculator – that motif already exists 6 times.)

- [x] *ratgeber* → /public/images/ratgeber.webp
  - Ratio: 16:9 · Min width: 2560 · Used in: src/app/(site)/ratgeber/page.tsx (OG image of /ratgeber), src/content/home.ts
  - Alt (German): Leseecke mit Sessel und Leselampe, durch die offene Tür ein Blick ins helle Bad
  - Prompt: A quiet reading corner in a lived-in German home: a worn leather armchair with a wool throw and a warm reading lamp, a small stack of books on the floor (no readable titles); **in the centre**, through an open door behind, a glimpse into a bright, calm bathroom with daylight. Warm 3000 K lamp light in front, cool daylight behind – "read first, then build". Photorealistic editorial interior. No text, logos; no people.

- [x] *klima-schlafzimmer* → /public/images/klima-schlafzimmer.webp
  - Ratio: 4:3 · Min width: 1600 · Used in: src/content/pages/misc.ts (/samsung-klimaanlage, sleep section)
  - Alt (German): Ruhiges Schlafzimmer am Abend mit Wandklimagerät
  - Prompt: Currently almost the same picture as the page hero samsung-klimaanlage.webp. New: a close, intimate night view – **centred** the corner of a bed with crumpled white linen and a wool blanket, a nightstand with a glass of water and a small warm lamp; on the wall above, softly out of focus, a generic white split air-conditioning unit (no brand, no display digits). Deep blue summer night through an open curtain, warm lamp 2700 K. Photorealistic, calm, cool air feeling. No text, logos; no people.

## C. Wrong content

- [x] *stil-modern* → /public/images/stil-modern.webp
  - Ratio: 4:5 · Min width: 1350 · Used in: src/app/(site)/leistungen/planungshilfen/elements-plus/page.tsx (style picker "Modern"), src/content/pages/bad.ts, src/content/pages/misc.ts
  - Alt (German): Modernes Bad mit großformatigen grauen Fliesen und schwarzen Armaturen
  - Prompt: The current image (beige stone and oak) looks like "Natürlich" and does not match its alt text. New: a strictly modern bathroom in **cool greys** – large-format 120×260 mid-grey concrete-look tiles on walls and floor, matt black fittings and shower profile, a white solid-surface basin on a slim floating graphite shelf, a frameless mirror with a single line light, no wood at all. Even, clean daylight. Portrait, subject centred. Photorealistic. No text, logos; no people.

- [x] *solarthermie* → /public/images/solarthermie.webp
  - Ratio: 4:3 · Min width: 1600 · Used in: src/content/pages/heizung-erneuerbar.ts, src/content/pages/heizung.ts, src/components/blocks/ServicePageView.tsx
  - Alt (German): Solarkollektoren auf dem Ziegeldach eines Allgäuer Hauses
  - Prompt: The current image shows panels that look like photovoltaic modules. New: **solar thermal collectors**, clearly recognisable – three generic flat-plate collectors with a dark blue-black absorber, a thick aluminium frame and visible insulated copper connection pipes at the top edge (or alternatively a row of glass vacuum tubes), mounted on a red clay-tile roof of a traditional Allgäu house with a wooden balcony. Blue sky, mountains faint in the distance. Collectors centred. Photorealistic. No text, logos; no people.

## D. Still open from earlier waves (moved here so that everything is in one list)

- [x] *kapitel-bad* → /public/images/kapitel-bad.webp
  - Ratio: 4:3 · Min width: 1440 · Used in: src/app/(site)/page.tsx <Kapitel nr="01" wort="Bad" /> (shown as soon as the file exists)
  - Alt (German): Armaturen, Brausekopf und Fittings aus Messing und Chrom, als Stillleben auf dunklem Stein angeordnet
  - Prompt: Studio still life seen from above, like a product-art photograph: generic, unbranded bathroom fittings – a single-lever basin mixer body, a round rain shower head, short chrome and brushed brass pipe elbows, a few rubber seals and a coiled shower hose – arranged in a calm, precise grid on a near-black (#070604) honed stone slab. One thin water-blue accent (a short blue-coated pipe) as the only colour. Soft warm key light from the upper left, gentle long shadows, crisp metal reflections. Photorealistic, minimal, gallery-like. No text, logos, brand marks or recognisable manufacturer designs.

- [x] *kapitel-heizung* → /public/images/kapitel-heizung.webp
  - Ratio: 4:3 · Min width: 1440 · Used in: src/app/(site)/page.tsx <Kapitel nr="02" wort="Heizung" />
  - Alt (German): Heizkörperventil, Thermostatkopf und Kupferbögen als Stillleben auf dunklem Grund
  - Prompt: Same series and light as kapitel-bad: generic, unbranded heating parts – a radiator valve body, a white thermostatic head without markings, polished copper pipe bends and press fittings, a short section of a flat panel radiator in white – laid out as art on the same near-black stone slab. One red accent (#CB241E): a red handwheel on a small ball valve. Warm key light from the upper left, soft shadows, copper glowing. Photorealistic, minimal. No text, numbers, logos or brand marks.

- [x] *kapitel-wartung* → /public/images/kapitel-wartung.webp
  - Ratio: 4:3 · Min width: 1440 · Used in: src/app/(site)/page.tsx <Kapitel nr="03" wort="Wartung" />
  - Alt (German): Manometer, Rohrzange und Dichtungen als Stillleben auf dunklem Grund
  - Prompt: Same series and light as kapitel-bad: an analogue pressure gauge with a plain dial (no brand, no readable numbers), a well-used pipe wrench, a set of fibre and rubber seals, a small brass filter cartridge and a bleed key for radiators, arranged in a tidy composition on the near-black stone slab. Warm key light from the upper left, soft shadows. Photorealistic, calm, craftsmanlike. No text, logos or brand marks.

- [ ] *bad-ablauf-film* (optional video) → /public/videos/bad-ablauf.mp4
  - Ratio: 16:10 · Min width: 1920 · Length 8–12 s · H.264 MP4, no audio, under 8 MB · Used in: src/components/signature/BadVerwandlung.tsx (the "Film ansehen" button appears once the file exists)
  - Prompt: Time-lapse from a locked-off camera, first frame = bad-ablauf-1.webp, last frame = bad-ablauf-5.webp: old bath → strip-out → new pipes and pre-wall frame → waterproofing → tiling → fixtures → finished bathroom with lights coming on. Workers only as soft motion blur, never recognisable. No text, logos or brand names.

## E. Clean-up (no new image)

- [x] `/public/images/design-for-homepage-banner.jpeg` (screenshot with logo and text, publicly downloadable) was deleted.
- `home-hero-heizung` (old request in image-requests.md) is no longer used in the code. **Do not create it.**
