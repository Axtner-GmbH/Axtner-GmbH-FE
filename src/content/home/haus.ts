/**
 * Home section 4 "So arbeitet Ihre Haustechnik" (docs/design/HOME-PLAN.md §5/4).
 * Generic technical explanations only: no numbers, no product names. Links point to existing service pages.
 * Frappe phase: becomes `home.house[]`.
 */
export type HausFlow = "waerme" | "wasser";
export type HausTeilId = "waermepumpe" | "pufferspeicher" | "heizflaechen" | "warmwasser" | "bad" | "enthaertung";

export type HausTeil = {
  id: HausTeilId;
  label: string;
  /** two plain sentences */
  text: string;
  href: string;
  link: string;
  /** what runs through the connected pipes when this part is selected */
  flow: HausFlow;
};

export const haus: { title: string; intro: string; note: string; drawingAlt: string; items: HausTeil[]; services: { text: string; links: { label: string; href: string }[] } } = {
  title: "So arbeitet Ihre Haustechnik",
  intro: "Sechs Teile, die in vielen Häusern zusammenarbeiten. Wählen Sie eines aus: Die Zeichnung zeigt, wohin Wärme und Wasser fließen.",
  note: "Schematische Darstellung. Wie die Anlage in Ihrem Haus aufgebaut ist, sehen wir uns vor Ort an.",
  drawingAlt:
    "Schematische Zeichnung eines aufgeschnittenen Hauses: Wärmepumpe im Garten, Pufferspeicher, Warmwasserspeicher und Enthärtungsanlage im Technikraum, Heizkörper und Fußbodenheizung im Wohnraum, daneben das Bad. Leitungen verbinden die Teile.",
  items: [
    {
      id: "waermepumpe",
      label: "Wärmepumpe",
      text: "Die Wärmepumpe holt Wärme aus der Außenluft, dem Erdreich oder dem Grundwasser und bringt sie mit Strom auf Heiztemperatur. Je kühler das Heizwasser sein darf, desto sparsamer arbeitet sie.",
      href: "/leistungen/heizung/regenerativ-heizen",
      link: "Mehr zum regenerativen Heizen",
      flow: "waerme",
    },
    {
      id: "pufferspeicher",
      label: "Pufferspeicher",
      text: "Der Pufferspeicher nimmt warmes Heizwasser auf, das gerade nicht gebraucht wird, und gibt es später wieder ab. So muss der Wärmeerzeuger seltener an- und ausschalten.",
      href: "/leistungen/heizung/heizungsmodernisierung",
      link: "Mehr zur Heizungsmodernisierung",
      flow: "waerme",
    },
    {
      id: "heizflaechen",
      label: "Heizkörper und Fußbodenheizung",
      text: "Heizkörper und Fußbodenheizung geben die Wärme aus dem Heizwasser an den Raum ab. Eine Fußbodenheizung kommt wegen ihrer großen Fläche mit kühlerem Heizwasser aus als ein Heizkörper.",
      href: "/leistungen/heizung",
      link: "Zur Heizung",
      flow: "waerme",
    },
    {
      id: "warmwasser",
      label: "Warmwasser",
      text: "Im Warmwasserspeicher erwärmt die Heizung das Trinkwasser für Dusche, Wanne und Waschbecken. Von dort fließt es durch eigene Leitungen zu den Zapfstellen.",
      href: "/leistungen/haustechnik/wasser-trinkwasser",
      link: "Mehr zu Wasser und Trinkwasser",
      flow: "wasser",
    },
    {
      id: "bad",
      label: "Bad",
      text: "Im Bad kommen kaltes und warmes Wasser an Waschtisch, Dusche und Wanne an. Wo Leitungen und Abflüsse liegen, bestimmt mit, wie sich ein Bad neu aufteilen lässt.",
      href: "/leistungen/bad",
      link: "Zum Bad",
      flow: "wasser",
    },
    {
      id: "enthaertung",
      label: "Enthärtung",
      text: "Eine Enthärtungsanlage sitzt hinter dem Hausanschluss und nimmt dem Wasser einen Teil des Kalks. Das schont Leitungen, Warmwasserbereiter und Geräte.",
      href: "/leistungen/haustechnik/wasser-trinkwasser",
      link: "Mehr zur Wasserenthärtung",
      flow: "wasser",
    },
  ],
  /** Row of links below the drawing (text from the Haustechnik service page) */
  services: {
    text: "Trinkwasser, Photovoltaik und Gebäudemanagement für Neubau und Bestand.",
    links: [
      { label: "Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser" },
      { label: "Photovoltaik", href: "/leistungen/haustechnik/photovoltaik" },
      { label: "Gebäudemanagement", href: "/leistungen/haustechnik/gebaeudemanagement" },
      { label: "Alle Haustechnik-Leistungen", href: "/leistungen/haustechnik" },
    ],
  },
};
