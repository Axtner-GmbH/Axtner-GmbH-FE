import type { CatalogCategory, Link, Product } from "@/lib/data/types";

/**
 * Category pages /produkte/<slug>. A page exists only while the category has real products (kategorienMit);
 * entries without products yet (licht, bidet) wait here, so a link in a guide starts working with the first real product.
 * Slugs share the address space with /produkte/<produkt>: reservedSlugs keeps products away from them.
 */
export type Kategorie = {
  category: CatalogCategory;
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Product types in the order visitors look for them; all others follow */
  typen?: string[];
  /** What to settle before choosing – general trade knowledge, no prices or figures */
  auswahl: { title: string; text: string }[];
  ratgeber: Link[];
  leistung: Link;
  /** "Dazu ansehen" on product pages: product types of other categories that belong to the same corner of the bathroom */
  dazu: string[];
};

const BAD: Link = { label: "Badmodernisierung mit Axtner", href: "/leistungen/bad/badmodernisierung" };

export const kategorien: Kategorie[] = [
  {
    category: "waschtisch",
    slug: "waschtische",
    name: "Waschtische",
    title: "Waschtische und Aufsatzschalen | Axtner Bad Wörishofen",
    description: "Waschtische, Aufsatzschalen und Sets mit Unterschrank im Überblick. Modelle merken, Angebot mit Einbau anfragen – vom Fachbetrieb in Bad Wörishofen.",
    h1: "Waschtische, Aufsatzschalen und Unterschränke",
    intro: "Waschtisch, Schale oder komplettes Set mit Unterschrank: Entscheidend sind die Breite der Wand und der Stauraum, den Sie brauchen. Merken Sie sich mehrere Modelle, wir prüfen mit Ihnen, welches zu Ihren Anschlüssen passt.",
    typen: ["Waschtische", "Waschtisch-Sets", "Aufsatzschalen"],
    auswahl: [
      { title: "Breite und Tiefe", text: "Messen Sie die freie Wand und den Platz davor. In schmalen Räumen zählt die Tiefe oft mehr als die Breite." },
      { title: "Schale oder Waschtisch", text: "Eine Aufsatzschale steht auf der Platte und braucht eine höhere Armatur oder eine Wandarmatur. Ein Waschtisch bringt Hahnloch und Ablage meist mit." },
      { title: "Stauraum", text: "Ein Unterschrank verdeckt Siphon und Anschlüsse. Wer unterfahren möchte, etwa mit einem Rollstuhl, lässt den Platz frei." },
    ],
    ratgeber: [
      { label: "Badmöbel richtig auswählen", href: "/ratgeber/bad/badmoebel-auswahl" },
      { label: "Maße im Bad: Abstände und Höhen", href: "/ratgeber/bad/masse-im-bad" },
    ],
    leistung: BAD,
    dazu: ["Waschtischarmaturen", "Erhöhte Waschtischarmaturen", "Wand-Waschtischarmaturen", "Spiegel", "Spiegelschränke"],
  },
  {
    category: "armatur",
    slug: "armaturen",
    name: "Armaturen",
    title: "Armaturen für Waschtisch, Dusche und Wanne | Axtner",
    description: "Armaturen für Waschtisch, Dusche und Badewanne: Einhebelmischer, Thermostate und Duschsysteme. Auswahl merken und Angebot mit Montage anfragen.",
    h1: "Armaturen für Waschtisch, Dusche und Wanne",
    intro: "Welche Armatur passt, entscheidet zuerst der Anschluss: auf dem Waschtisch, auf der Wand oder unter Putz. Wählen Sie oben die Art, danach Marke und Farbe.",
    typen: ["Waschtischarmaturen", "Duschsysteme", "Duschthermostate", "Duscharmaturen", "Wannenarmaturen", "Wand-Waschtischarmaturen"],
    auswahl: [
      { title: "Aufputz oder Unterputz", text: "Aufputz-Armaturen lassen sich an vorhandenen Anschlüssen tauschen. Bei Unterputz liegt die Technik in der Wand, das gehört in die Planung vor dem Fliesen." },
      { title: "Thermostat oder Einhebelmischer", text: "Ein Thermostat hält die eingestellte Temperatur und hat eine Sperre gegen zu heißes Wasser. Ein Einhebelmischer ist einfacher aufgebaut." },
      { title: "Ein oder zwei Verbraucher", text: "Wer zwischen Kopfbrause und Handbrause umschalten möchte, braucht eine Armatur für zwei Verbraucher." },
    ],
    ratgeber: [
      { label: "Vorwandinstallation: was in die Wand gehört", href: "/ratgeber/bad/vorwandinstallation" },
      { label: "Badtrends: Farben und Oberflächen", href: "/ratgeber/bad/badtrends" },
    ],
    leistung: BAD,
    dazu: [],
  },
  {
    category: "dusche",
    slug: "duschen",
    name: "Duschen",
    title: "Duschen, Duschwände und Duschwannen | Axtner",
    description: "Walk-In-Duschwände, Eckduschen und flache Duschwannen im Überblick. Merken Sie sich passende Modelle und fragen Sie Ihr Angebot mit Einbau an.",
    h1: "Duschen, Duschwände und Duschwannen",
    intro: "Offen mit einer Glaswand, geschlossen mit Türen oder flach mit Duschwanne: Maß und Einbauhöhe bestimmen, was in Ihrem Bad möglich ist. Beides klären wir vor dem Angebot.",
    typen: ["Duschabtrennungen Walk-In", "Duschabtrennungen Ecke", "Duschwannen"],
    auswahl: [
      { title: "Einstieg", text: "Wie flach eine Dusche werden kann, hängt vom Bodenaufbau und vom Ablauf ab. Im Altbau ist das die erste Frage." },
      { title: "Offen oder geschlossen", text: "Eine Walk-In-Wand kommt ohne Tür aus und braucht mehr Tiefe als Spritzschutz. Türen halten Wasser und Wärme in der Kabine." },
      { title: "Platz für die Tür", text: "Pendel- und Drehtüren brauchen freien Raum vor der Dusche, Schiebetüren nicht." },
    ],
    ratgeber: [
      { label: "Bodengleiche Dusche: Voraussetzungen", href: "/ratgeber/bad/bodengleiche-dusche" },
      { label: "Badewanne oder Dusche?", href: "/ratgeber/bad/badewanne-oder-dusche" },
    ],
    leistung: { label: "Barrierefreies Bad mit Axtner", href: "/leistungen/bad/barrierefreies-bad" },
    dazu: ["Duschsysteme", "Duschthermostate", "Duscharmaturen", "Accessoires Dusche"],
  },
  {
    category: "badewanne",
    slug: "badewannen",
    name: "Badewannen",
    title: "Badewannen: Einbau, Vorwand, freistehend | Axtner",
    description: "Einbau-, Vorwand-, Eck- und freistehende Badewannen im Überblick. Lieblingsmodelle merken und ein Angebot mit Einbau vom Fachbetrieb anfragen.",
    h1: "Badewannen für Nische, Ecke und freien Raum",
    intro: "Die Bauform richtet sich nach dem Platz: Einbauwannen werden verkleidet, Vorwand- und Eckwannen stehen an der Wand, freistehende Wannen brauchen Luft ringsum.",
    typen: ["Einbau-Badewannen", "Freistehende Badewannen", "Vorwand-Badewannen", "Eck-Badewannen"],
    auswahl: [
      { title: "Weg ins Bad", text: "Eine Wanne muss durch Treppenhaus und Tür. Messen Sie die engste Stelle mit." },
      { title: "Gewicht", text: "Gefüllt wird eine Wanne schwer. In älteren Häusern gehört bei großen Modellen die Tragfähigkeit des Bodens geprüft." },
      { title: "Zu zweit oder allein", text: "Duo-Wannen haben zwei gleiche Rückenschrägen und den Ablauf in der Mitte." },
    ],
    ratgeber: [
      { label: "Badewanne oder Dusche?", href: "/ratgeber/bad/badewanne-oder-dusche" },
      { label: "Maße im Bad: Abstände und Höhen", href: "/ratgeber/bad/masse-im-bad" },
    ],
    leistung: BAD,
    dazu: ["Wannenarmaturen", "Freistehende Wannenarmaturen", "Wannenrandarmaturen", "Wannenthermostate"],
  },
  {
    category: "wc",
    slug: "wcs",
    name: "WCs",
    title: "WCs, Dusch-WCs und Betätigungsplatten | Axtner",
    description: "Wand-WCs, Dusch-WCs und passende Betätigungsplatten im Überblick. Merken Sie sich Modelle und fragen Sie ein Angebot mit Montage an.",
    h1: "WCs, Dusch-WCs und Betätigungsplatten",
    intro: "Beim Austausch zählt, was in der Wand sitzt: Spülkasten und Anschlüsse entscheiden, welche Modelle ohne Umbau passen. Ein Foto Ihres WCs hilft uns bei der ersten Einschätzung.",
    typen: ["WCs", "Dusch-WCs", "Betätigungsplatten"],
    auswahl: [
      { title: "Wand oder Boden", text: "Ein Wand-WC hängt an einem Montageelement in der Vorwand. Ist keine vorhanden, planen wir sie mit ein." },
      { title: "Dusch-WC vorbereiten", text: "Ein Dusch-WC braucht Wasser und Strom am WC. Im Neubau oder bei einer Sanierung wird beides am besten gleich mitgelegt." },
      { title: "Betätigungsplatte", text: "Die Platte muss zum Spülkasten passen. Nennen Sie uns Marke und, wenn bekannt, das Modell." },
    ],
    ratgeber: [
      { label: "WC-Arten im Vergleich", href: "/ratgeber/bad/wc-arten" },
      { label: "Gäste-WC gestalten", href: "/ratgeber/bad/gaeste-wc-gestalten" },
    ],
    leistung: BAD,
    dazu: ["Accessoires WC", "WC-Sitze", "Accessoires WC-Modul", "Betätigungsplatten"],
  },
  {
    category: "badmoebel",
    slug: "badmoebel",
    name: "Badmöbel",
    title: "Badmöbel: Hochschränke und halbhohe Schränke | Axtner",
    description: "Hochschränke und halbhohe Schränke für das Bad im Überblick. Passende Möbel merken und ein Angebot vom Fachbetrieb in Bad Wörishofen anfragen.",
    h1: "Badmöbel mit Stauraum",
    intro: "Hochschränke nutzen schmale Wandstücke, halbhohe Schränke bieten zusätzlich eine Ablage. Möbel mit Waschtisch finden Sie bei den Waschtischen.",
    typen: ["Hochschrank", "Halbhoher Schrank"],
    auswahl: [
      { title: "Türanschlag", text: "Prüfen Sie, zu welcher Seite die Tür aufgehen soll und ob Heizkörper oder Dusche im Weg stehen." },
      { title: "Wand", text: "Hängende Schränke brauchen eine tragfähige Wand. Bei Trockenbau gehört eine Verstärkung in die Planung." },
      { title: "Feuchte", text: "Im Bad brauchen Möbel Abstand zu Dusche und Wanne und ein Bad, das gut gelüftet wird." },
    ],
    ratgeber: [
      { label: "Badmöbel richtig auswählen", href: "/ratgeber/bad/badmoebel-auswahl" },
      { label: "Kleines Bad gestalten", href: "/ratgeber/bad/kleines-bad-gestalten" },
    ],
    leistung: BAD,
    dazu: ["Waschtisch-Sets", "Waschtische", "Spiegelschränke"],
  },
  {
    category: "spiegel",
    slug: "spiegel",
    name: "Spiegel",
    title: "Badspiegel, Spiegelschränke, Kosmetikspiegel | Axtner",
    description: "Lichtspiegel, Spiegelschränke und Kosmetikspiegel für das Bad im Überblick. Auswahl merken und Angebot mit Montage vom Fachbetrieb anfragen.",
    h1: "Spiegel, Spiegelschränke und Kosmetikspiegel",
    intro: "Ein Lichtspiegel bringt Helligkeit an den Waschtisch, ein Spiegelschrank dazu Stauraum. Für beide sollte der Stromanschluss feststehen, bevor gefliest wird.",
    typen: ["Spiegel", "Spiegelschränke", "Kosmetikspiegel"],
    auswahl: [
      { title: "Strom", text: "Beleuchtete Spiegel brauchen einen Anschluss an der richtigen Stelle der Wand." },
      { title: "Aufputz oder Unterputz", text: "Ein Unterputz-Spiegelschrank sitzt in der Wand oder Vorwand. Die Einbautiefe muss früh bekannt sein." },
      { title: "Breite", text: "Ruhig wirkt ein Spiegel, der so breit ist wie der Waschtisch oder etwas schmaler." },
    ],
    ratgeber: [
      { label: "Badbeleuchtung planen", href: "/ratgeber/bad/badbeleuchtung-planen" },
      { label: "Kleines Bad gestalten", href: "/ratgeber/bad/kleines-bad-gestalten" },
    ],
    leistung: BAD,
    dazu: ["Waschtische", "Waschtisch-Sets", "Waschtischarmaturen"],
  },
  {
    category: "heizkoerper",
    slug: "heizkoerper",
    name: "Heizkörper",
    title: "Badheizkörper und Designheizkörper | Axtner",
    description: "Badheizkörper für Wärme und trockene Handtücher im Überblick. Modelle merken und ein Angebot mit Montage vom Heizungsfachbetrieb anfragen.",
    h1: "Badheizkörper und Designheizkörper",
    intro: "Ein Badheizkörper muss zuerst den Raum warm bekommen und dann gut aussehen. Wie viel Leistung nötig ist, berechnen wir für Ihr Bad und Ihre Heizung.",
    auswahl: [
      { title: "Leistung", text: "Maßgeblich sind Raumgröße, Dämmung und die Vorlauftemperatur Ihrer Heizung. Mit Wärmepumpe braucht es meist mehr Fläche." },
      { title: "Anschluss", text: "Lage und Abstand der Rohre entscheiden, ob ein Modell ohne neue Leitungen passt." },
      { title: "Wärme im Sommer", text: "Einige Badheizkörper lassen sich elektrisch betreiben, auch wenn die Heizung aus ist. Dafür braucht es einen Stromanschluss." },
    ],
    ratgeber: [
      { label: "Badheizkörper: Arten und Größe", href: "/ratgeber/bad/badheizkoerper" },
      { label: "Wärmepumpe mit Heizkörpern", href: "/ratgeber/waermepumpe/mit-heizkoerpern" },
    ],
    leistung: { label: "Heizungsmodernisierung mit Axtner", href: "/leistungen/heizung/heizungsmodernisierung" },
    dazu: ["Accessoires Dusche", "Accessoires Waschbecken"],
  },
  {
    category: "accessoire",
    slug: "accessoires",
    name: "Accessoires",
    title: "Bad-Accessoires, Haltegriffe und WC-Sitze | Axtner",
    description: "Handtuchhalter, Haltegriffe, Stützklappgriffe, WC-Sitze und WC-Module im Überblick. Passendes merken und mit Montage anfragen.",
    h1: "Accessoires, Haltegriffe und WC-Sitze",
    intro: "Handtuchhalter und Bürstengarnituren, dazu Haltegriffe und Stützklappgriffe für mehr Sicherheit. Griffe müssen Ihr Gewicht tragen: Die Befestigung gehört in fachkundige Hände.",
    auswahl: [
      { title: "Halt in der Wand", text: "Haltegriffe und Stützklappgriffe brauchen eine tragfähige Wand. In einer Vorwand muss dafür eine Verstärkung eingeplant sein." },
      { title: "Eine Serie", text: "Halter aus einer Serie passen in Form und Farbe zusammen, am besten auch zur Armatur." },
      { title: "WC-Sitz", text: "Sitze passen nicht auf jedes WC. Nennen Sie uns Hersteller und Modell Ihres WCs." },
    ],
    ratgeber: [
      { label: "Barrierefreies Bad planen", href: "/ratgeber/bad/barrierefreies-bad-planen" },
      { label: "Maße im Bad: Abstände und Höhen", href: "/ratgeber/bad/masse-im-bad" },
    ],
    leistung: { label: "Barrierefreies Bad mit Axtner", href: "/leistungen/bad/barrierefreies-bad" },
    dazu: [],
  },
  {
    category: "licht",
    slug: "licht",
    name: "Licht",
    title: "Leuchten für das Bad | Axtner Bad Wörishofen",
    description: "Leuchten für Waschtisch, Decke und Dusche im Überblick. Auswahl merken und ein Angebot vom Fachbetrieb in Bad Wörishofen anfragen.",
    h1: "Leuchten für das Bad",
    intro: "Gutes Badlicht kommt aus mehreren Richtungen: von der Decke für den Raum und vom Spiegel für das Gesicht. Welche Leuchte wo erlaubt ist, hängt vom Abstand zu Dusche und Wanne ab.",
    auswahl: [],
    ratgeber: [{ label: "Badbeleuchtung planen", href: "/ratgeber/bad/badbeleuchtung-planen" }],
    leistung: BAD,
    dazu: ["Spiegel", "Spiegelschränke"],
  },
  {
    category: "bidet",
    slug: "bidets",
    name: "Bidets und Urinale",
    title: "Bidets und Urinale | Axtner Bad Wörishofen",
    description: "Bidets und Urinale im Überblick. Auswahl merken und ein Angebot mit Montage vom Fachbetrieb in Bad Wörishofen anfragen.",
    h1: "Bidets und Urinale",
    intro: "Ein Bidet braucht einen eigenen Platz mit Wasser und Abfluss. Fehlt er, ist ein Dusch-WC oft die einfachere Lösung.",
    auswahl: [],
    ratgeber: [{ label: "WC-Arten im Vergleich", href: "/ratgeber/bad/wc-arten" }],
    leistung: BAD,
    dazu: ["WCs", "Dusch-WCs"],
  },
];

/** Guides that fit one product type better than its whole category. */
export const ratgeberNachTyp: [RegExp, Link][] = [
  [/barrierefrei/i, { label: "Barrierefreies Bad planen", href: "/ratgeber/bad/barrierefreies-bad-planen" }],
  [/wc/i, { label: "WC-Arten im Vergleich", href: "/ratgeber/bad/wc-arten" }],
  [/dusch(arm|sys|therm)/i, { label: "Bodengleiche Dusche: Voraussetzungen", href: "/ratgeber/bad/bodengleiche-dusche" }],
  [/wannen/i, { label: "Badewanne oder Dusche?", href: "/ratgeber/bad/badewanne-oder-dusche" }],
];

/** Addresses under /produkte that a product must never use. */
export const reservedSlugs = new Set([...kategorien.map((k) => k.slug), "merkliste"]);

export const kategorieVonSlug = (slug: string) => kategorien.find((k) => k.slug === slug);
export const kategorieVon = (category: CatalogCategory) => kategorien.find((k) => k.category === category);

/** Categories that have a page: at least one listed product. */
export function kategorienMit(products: Pick<Product, "category">[]) {
  const vorhanden = new Set(products.map((p) => p.category));
  return kategorien.filter((k) => vorhanden.has(k.category));
}
