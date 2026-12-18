import type { Block, IconName } from "@/lib/data/types";
import { img } from "@/content/images";

/**
 * Sections below the tool on the Planungshilfen tool pages (rendered with the shared <Blocks>).
 * Facts only from the existing site content (bad.ts, heizung.ts, misc.ts, settings); no prices, no funding amounts.
 */

export type Checkliste = { heading: string; intro: string; items: { title: string; text: string; icon: IconName }[] };

/* ───────────── Bad-Budgetkalkulator ───────────── */

export const budgetAblauf: Block = {
  type: "ablauf",
  accent: "wasser",
  layout: "zeitleiste",
  eyebrow: "Nach dem Rechner",
  heading: "Vom Preisrahmen zum fertigen Bad",
  intro: "Der Preisrahmen ist der erste Schritt. So geht es weiter, wenn Sie mit uns bauen möchten.",
  steps: [
    {
      title: "Preisrahmen kennen",
      text: "Sie beantworten sechs Fragen und sehen sofort einen Richtwert für Ihr neues Bad – ohne Kontaktdaten.",
      points: ["Kostenlos", "Ohne Anmeldung"],
      image: img("planungshilfen-budget", "Smartphone, Fliesenmuster und Notizblock auf einem Holztisch", "4:3"),
    },
    {
      title: "Beratung und Aufmaß",
      text: "Wir sehen uns Ihr Bad vor Ort an, messen auf und besprechen Wünsche, Ausstattung und Zeitplan.",
      points: ["Vor Ort bei Ihnen", "Wünsche und Maße"],
      image: img("ratgeber-bad-badplanung-checkliste", "Grundrissskizze eines Badezimmers mit Zollstock und Fliesenmustern", "4:3"),
    },
    {
      title: "Planung und Angebot",
      text: "Sie sehen Ihr Bad vorher in 3D und erhalten ein verbindliches Angebot, bevor gebaut wird.",
      points: ["Planung in 3D", "Verbindliches Angebot"],
      image: img("planungshilfen-3d", "Bildschirm mit einer 3D-Ansicht eines geplanten Badezimmers", "4:3"),
    },
    {
      title: "Bauen",
      text: "Ein Team koordiniert Installation, Elektro, Trockenbau, Fliesen und Montage – meist in zwei bis vier Wochen.",
      points: ["Ablaufplan vor Baubeginn", "Ein Ansprechpartner"],
      image: img("sanitaerinstallation", "Neue Wasserleitungen und Vorwandelement während der Badsanierung", "4:3"),
    },
  ],
};

export const budgetPosten: Checkliste = {
  heading: "Was in einer Badsanierung steckt",
  intro: "Ein neues Bad ist mehr als Fliesen und Keramik. Diese Arbeiten gehören bei einer Komplettsanierung meist dazu – wir stimmen sie für Sie aufeinander ab.",
  items: [
    { title: "Rückbau", text: "Alte Fliesen, Wanne, Keramik und Leitungen werden entfernt und entsorgt.", icon: "wrench" },
    { title: "Installation", text: "Neue Wasser- und Abwasserleitungen, Vorwandelemente für WC und Waschtisch.", icon: "drop" },
    { title: "Elektro", text: "Steckdosen, Beleuchtung und Anschlüsse, zum Beispiel für Spiegel oder Dusch-WC.", icon: "spark" },
    { title: "Abdichtung und Estrich", text: "Damit Dusche und Boden dauerhaft dicht sind – besonders bei bodengleichen Duschen.", icon: "shield" },
    { title: "Fliesen und Oberflächen", text: "Boden und Wände, Fugen und Silikon, auf Wunsch auch fugenlose Oberflächen.", icon: "home" },
    { title: "Montage und Übergabe", text: "Keramik, Armaturen, Möbel und Heizkörper montieren, prüfen und übergeben.", icon: "check" },
  ],
};

export const budgetBlocks: Block[] = [
  {
    type: "photoCards",
    eyebrow: "Ideen",
    heading: "Welches Bad schwebt Ihnen vor?",
    intro: "Musterbäder für jede Größe und jeden Anspruch – als Anregung für Ihre Angaben im Rechner.",
    items: [
      { title: "Duschbad", text: "Kompakt, hell und mit bodengleicher Dusche.", image: img("inspiration-duschbad", "Kompaktes Duschbad mit Glaswand", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Familienbad", text: "Viel Stauraum und Platz für alle.", image: img("inspiration-familienbad", "Familienbad mit Doppelwaschtisch und Badewanne", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Wannenbad", text: "Mit freistehender Wanne zum Entspannen.", image: img("inspiration-wannenbad", "Fertiges Bad mit freistehender Wanne vor einem großen Fenster", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Barrierefreies Bad", text: "Bewegungsfreiheit und Komfort, vorausschauend geplant.", image: img("inspiration-barrierefrei", "Barrierefreies Bad in hellen Holztönen", "4:3"), href: "/leistungen/bad/barrierefreies-bad" },
    ],
  },
  {
    type: "foerderBox",
    heading: "Förderung für Ihr neues Bad",
    text: "Für ein barrierefreies Bad kommen Zuschüsse infrage, zum Beispiel von der Pflegekasse. Einen Teil der Handwerkerkosten können Sie außerdem steuerlich geltend machen. Welche Wege für Sie passen, zeigen unsere Förder-Ratgeber.",
    primary: { label: "Förderung Badsanierung", href: "/foerderung/foerderung-badsanierung" },
    secondary: { label: "Zuschuss barrierefreies Bad", href: "/foerderung/zuschuss-barrierefreies-bad" },
  },
  {
    type: "faq",
    heading: "Fragen zum Bad-Budgetkalkulator",
    items: [
      { question: "Wie genau ist der Preisrahmen?", answer: "Er ist ein Richtwert auf Basis typischer Projekte. Den verbindlichen Preis nennen wir Ihnen im Angebot nach einem Aufmaß bei Ihnen vor Ort." },
      { question: "Muss ich für den Preisrahmen meine Kontaktdaten angeben?", answer: "Nein. Sie sehen den Preisrahmen nach den sechs Fragen. Kontaktdaten geben Sie nur an, wenn Sie danach eine Anfrage an uns schicken möchten." },
      { question: "Kann ich auch als Mieter anfragen?", answer: "Ja. Für einen Umbau brauchen Sie die Zustimmung Ihres Vermieters – am besten klären Sie das vor dem Termin." },
      { question: "Wie lange dauert eine Badsanierung?", answer: "Eine Komplettsanierung dauert meist zwei bis vier Wochen Bauzeit, eine Teilsanierung wie der Tausch der Wanne gegen eine Dusche oft nur ein bis zwei Wochen. Vor Baubeginn erhalten Sie einen Ablaufplan." },
      { question: "Was kostet der Bad-Budgetkalkulator?", answer: "Nichts. Der Rechner ist kostenlos und funktioniert ohne Anmeldung." },
    ],
  },
  {
    type: "cta",
    heading: "Lieber gleich gemeinsam planen?",
    text: "Vereinbaren Sie einen Beratungstermin – im Betrieb, in der Ausstellung oder bei Ihnen zu Hause.",
    primary: { label: "Beratung anfragen", href: "/kontakt" },
    secondary: { label: "Bad in 3D planen", href: "/leistungen/planungshilfen/3d-planer" },
    image: img("inspiration-designbad", "Designbad in Anthrazit mit Messingarmaturen", "4:3"),
  },
];

/* ───────────── Heizungsanfrage-Assistent ───────────── */

export const heizungAblauf: Block = {
  type: "ablauf",
  accent: "kupfer",
  layout: "zeitleiste",
  eyebrow: "Nach Ihrer Anfrage",
  heading: "So geht es nach Ihrer Anfrage weiter",
  intro: "Von der ersten Rückmeldung bis zur laufenden Heizung – Sie haben die ganze Zeit einen Ansprechpartner.",
  steps: [
    {
      title: "Rückmeldung",
      text: "Wir melden uns persönlich mit einer ersten Einschätzung und einem Terminvorschlag.",
      points: ["Persönlicher Kontakt", "Terminvorschlag"],
      image: img("kontakt", "Empfangstheke eines Handwerksbetriebs mit Pflanzen und warmem Licht", "4:3"),
    },
    {
      title: "Besichtigung",
      text: "Wir sehen uns Heizraum, Heizkörper und Verbrauch an – und hören zu, was Ihnen wichtig ist.",
      points: ["Vor Ort bei Ihnen", "Ehrliche Bestandsaufnahme"],
      image: img("heizung-zeitpunkt", "Alter Heizkessel mit Rohrleitungen in einem Kellerraum", "4:3"),
    },
    {
      title: "Planung und Förderung",
      text: "Heizlastberechnung, Systemempfehlung und ein förderfähiges Angebot. Die Bestätigung zum Förderantrag erstellen wir.",
      points: ["Heizlast raumweise", "Förderfähiges Angebot"],
      image: img("rechner-heizlast", "Gedämmtes Einfamilienhaus im Winter mit warm erleuchteten Fenstern", "4:3"),
    },
    {
      title: "Einbau",
      text: "Montage, Anschluss und Inbetriebnahme – meist in zwei bis fünf Arbeitstagen. Danach erklären wir Ihnen die Anlage.",
      points: ["Meist 2–5 Arbeitstage", "Einweisung inklusive"],
      image: img("waermepumpe", "Außeneinheit einer Luft-Wasser-Wärmepumpe", "4:3"),
    },
  ],
};

export const heizungVorbereitung: Checkliste = {
  heading: "Gut vorbereitet zum Termin",
  intro: "Für die Anfrage brauchen Sie nichts davon. Für die Besichtigung helfen diese Unterlagen, damit wir Ihr Haus schnell richtig einschätzen.",
  items: [
    { title: "Baujahr und Wohnfläche", text: "Und was seitdem saniert wurde, etwa Fenster, Dach oder Dämmung.", icon: "home" },
    { title: "Verbrauch", text: "Die Abrechnungen für Gas, Öl oder Strom der letzten zwei bis drei Jahre.", icon: "euro" },
    { title: "Typenschild der Heizung", text: "Ein Foto vom Typenschild des alten Kessels zeigt Alter und Leistung.", icon: "flame" },
    { title: "Heizkörper oder Fußbodenheizung", text: "Welche Heizflächen in welchen Räumen eingebaut sind.", icon: "sun" },
    { title: "Fotos vom Heizraum", text: "Mit Kessel, Speicher und Leitungen – das spart Zeit beim Termin.", icon: "spark" },
    { title: "Ihre Pläne", text: "Photovoltaik, Ausbau oder Anbau? Das beeinflusst die Wahl der Heizung.", icon: "leaf" },
  ],
};

export const heizungBlocks: Block[] = [
  {
    type: "photoCards",
    eyebrow: "Heizsysteme",
    heading: "Welche Heizung passt zu Ihrem Haus?",
    intro: "Das klären wir bei der Besichtigung. Vorab finden Sie die wichtigsten Systeme in unserem Ratgeber.",
    items: [
      { title: "Luft-Wasser-Wärmepumpe", text: "Holt die Wärme aus der Außenluft – ohne Bohrung.", image: img("ratgeber-waermepumpe-luft-wasser", "Luft-Wasser-Wärmepumpe auf einem Kiesbett vor einem modernen Haus", "4:3"), href: "/ratgeber/waermepumpe/luft-wasser" },
      { title: "Erdwärme", text: "Sole-Wasser-Wärmepumpe mit Erdsonde.", image: img("ratgeber-waermepumpe-sole-wasser-erdwaerme", "Bohrgerät für eine Erdsonde im Garten eines Hauses", "4:3"), href: "/ratgeber/waermepumpe/sole-wasser-erdwaerme" },
      { title: "Hybridheizung", text: "Wärmepumpe und Gas im Zusammenspiel.", image: img("news-gas-hybrid", "Wärmepumpe und Gasheizung in einem Technikraum", "4:3"), href: "/ratgeber/heizung/hybridheizung" },
      { title: "Pelletheizung", text: "Nachwachsender Brennstoff für hohe Vorlauftemperaturen.", image: img("heizung-pellet-lager", "Pelletkessel mit Vorratsbehälter in einem trockenen Heizraum", "4:3"), href: "/ratgeber/heizung/pelletheizung" },
    ],
  },
  {
    type: "foerderBox",
    heading: "Zuschuss für Ihre neue Heizung",
    text: "Für eine Heizung mit erneuerbaren Energien gibt es Zuschüsse. Den Antrag stellen Sie vor Beginn der Arbeiten – das förderfähige Angebot und die Bestätigung zum Antrag erstellen wir.",
    primary: { label: "Heizungsförderung im Überblick", href: "/foerderung/heizungsfoerderung" },
    secondary: { label: "Förderung berechnen", href: "/rechner/heizungsfoerderung" },
  },
  {
    type: "faq",
    heading: "Fragen zum Heizungsanfrage-Assistenten",
    items: [
      { question: "Was kostet die Anfrage?", answer: "Nichts. Die Anfrage ist kostenlos und unverbindlich." },
      { question: "Kann ich auch als Mieter anfragen?", answer: "Ja. Für den Tausch der Heizung braucht es die Zustimmung des Eigentümers – wir beraten Sie trotzdem gerne." },
      { question: "In welchem Gebiet bauen Sie Heizungen ein?", answer: "Einbau und Wartung übernehmen wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren." },
      { question: "Welche Heizungen bauen Sie ein?", answer: "Wärmepumpen, Hybridheizungen, Pellet- und Holzheizungen sowie Solarthermie. Welches System zu Ihrem Haus passt, zeigt die Besichtigung mit Heizlastberechnung." },
      { question: "Hilft Axtner beim Förderantrag?", answer: "Ja. Den Antrag stellen Sie selbst, die Unterlagen dafür erstellen wir: das förderfähige Angebot und die Bestätigung zum Antrag. Wichtig ist, dass der Antrag vor Beginn der Arbeiten gestellt ist." },
    ],
  },
];

/* ───────────── Virtueller Showroom ───────────── */

export const showroomBlocks: Block[] = [
  {
    type: "steps",
    heading: "So nutzen Sie den virtuellen Showroom",
    intro: "Vom ersten Eindruck bis zum fertigen Plan – in Ihrem Tempo.",
    items: [
      { title: "Stil wählen", text: "Modern, natürlich, abwechslungsreich oder klassisch: Wählen Sie die Richtung, die Ihnen gefällt." },
      { title: "Produkte ansehen", text: "Im Katalog sehen Sie Waschtische, WCs, Duschen und Armaturen mit Marke und Ausführung." },
      { title: "In 3D ausprobieren", text: "Übernehmen Sie Ihre Favoriten in den 3D-Planer und sehen Sie, wie alles in Ihrem Raum wirkt." },
      { title: "Live erleben", text: "Viele Produkte zeigen wir Ihnen in der Ausstellung – mit Termin nehmen wir uns Zeit für Sie." },
    ],
  },
  {
    type: "photoCards",
    eyebrow: "Musterbäder",
    heading: "Musterbäder für jede Größe",
    intro: "Vom kompakten Duschbad bis zum großzügigen Wellnessbad.",
    items: [
      { title: "Luxusbad", text: "Großzügig, mit Naturstein und warmem Licht.", image: img("inspiration-luxusbad", "Luxusbad mit Naturstein und freistehender Wanne", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Loftbad", text: "Offen, mit Sichtbeton und viel Licht.", image: img("inspiration-loftbad", "Loftbad mit Sichtbeton und großem Fenster", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Duschbad", text: "Kompakt und hell.", image: img("inspiration-duschbad", "Kompaktes Duschbad mit Glaswand", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { title: "Familienbad", text: "Viel Stauraum und Platz für alle.", image: img("inspiration-familienbad", "Familienbad mit Doppelwaschtisch und Badewanne", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
    ],
  },
];

export const showroomFaq: Block = {
  type: "faq",
  heading: "Fragen zum virtuellen Showroom",
  items: [
    { question: "Kostet der virtuelle Showroom etwas?", answer: "Nein. Sie können Stile, Marken und Produkte kostenlos und ohne Anmeldung ansehen." },
    { question: "Wie komme ich vom Stil zu meiner Planung?", answer: "Entscheiden Sie sich für eine Richtung, suchen Sie im Katalog Produkte aus, die Ihnen dazu gefallen, und übernehmen Sie Ihre Favoriten in den 3D-Planer. Die Planung können Sie uns direkt schicken." },
    { question: "Kann ich die Produkte auch ansehen und anfassen?", answer: "Ja, viele Produkte zeigen wir Ihnen in der Ausstellung. Vereinbaren Sie vorher einen Termin, dann nehmen wir uns Zeit für Sie." },
    { question: "Kann ich mich auch persönlich beraten lassen?", answer: "Gerne – im Betrieb, in der Ausstellung oder per Video. Schreiben Sie uns oder rufen Sie an." },
  ],
};
