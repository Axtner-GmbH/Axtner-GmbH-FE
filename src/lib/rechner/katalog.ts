/** The calculators under /rechner (hub cards, ItemList JSON-LD, cross links). Titles = H1 from docs/seo/keyword-map.csv. */
export const RECHNER = [
  {
    slug: "waermepumpe-kosten",
    title: "Wärmepumpen-Kostenrechner",
    text: "Stromkosten pro Jahr aus Ihrem Verbrauch und Strompreis – auf Wunsch mit Angebotspreis und Förderung.",
    image: { name: "rechner-waermepumpe", alt: "Außeneinheit einer Wärmepumpe an einem verputzten Einfamilienhaus im Abendlicht" },
  },
  {
    slug: "heizungsfoerderung",
    title: "Heizungsförderung-Rechner",
    text: "Grundförderung und Boni der KfW-Heizungsförderung auswählen und den Zuschuss schätzen.",
    image: { name: "foerderung-heizung", alt: "Neu installierte Wärmepumpen-Inneneinheit im Technikraum, daneben ein Ordner mit Unterlagen für den Förderantrag" },
  },
  {
    slug: "heizkostenvergleich",
    title: "Heizkostenvergleich: Wärmepumpe, Gas, Pellets",
    text: "Jährliche Energiekosten von Wärmepumpe, Gas, Öl und Pellets mit Ihren eigenen Preisen vergleichen.",
    image: { name: "rechner-heizkosten", alt: "Heizkörperthermostat vor einem Fenster in einem warm beleuchteten Wohnzimmer" },
  },
  {
    slug: "fliesenbedarf",
    title: "Fliesenbedarf-Rechner",
    text: "Fliesen, Pakete, Kleber und Fugenmasse aus Raummaßen und Fliesenformat berechnen.",
    image: { name: "rechner-fliesen", alt: "Gestapelte großformatige Fliesen und Zollstock auf einem Badboden" },
  },
  {
    slug: "heizlast-schaetzung",
    title: "Heizlast-Rechner (Schätzung)",
    text: "Heizlast grob aus Wohnfläche und Dämmstandard oder aus dem bisherigen Verbrauch schätzen.",
    image: { name: "rechner-heizlast", alt: "Gedämmtes Einfamilienhaus im Winter mit warm erleuchteten Fenstern" },
  },
] as const;

export type RechnerSlug = (typeof RECHNER)[number]["slug"];

export function rechnerBySlug(slug: RechnerSlug) {
  return RECHNER.find((r) => r.slug === slug)!;
}
