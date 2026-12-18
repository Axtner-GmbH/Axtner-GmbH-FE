import type { ImageRef, Link } from "@/lib/data/types";
import { img } from "@/content/images";

/** The three trades of the homepage section "Leistungen". Each one has its own material and its own reaction (see LeistungenPanels). */
export type GewerkId = "bad" | "heizung" | "haustechnik";

export type Gewerk = {
  id: GewerkId;
  title: string;
  /** The visitor's question, shown above the title */
  question: string;
  text: string;
  /** One plain sentence on how Axtner works in this trade (taken from the service pages, no claims) */
  how: string;
  href: string;
  /** 3–5 sub-services; every href is an existing page */
  links: Link[];
  image: ImageRef;
};

export const leistungen: Gewerk[] = [
  {
    id: "bad",
    title: "Bad",
    question: "Wie wird mein Bad schöner und sicherer?",
    text: "Badmodernisierung, barrierefreie Bäder und Inspiration – geplant und gebaut aus einer Hand.",
    how: "Wir sehen uns Ihr Bad vor Ort an, planen es mit Ihnen und koordinieren die Gewerke, die dafür nötig sind.",
    href: "/leistungen/bad",
    links: [
      { label: "Badmodernisierung", href: "/leistungen/bad/badmodernisierung" },
      { label: "Barrierefreies Bad", href: "/leistungen/bad/barrierefreies-bad" },
      { label: "Badinspiration", href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
    ],
    image: img("leistungen-bad", "Helles, modernes Badezimmer mit bodengleicher Dusche und Holzwaschtisch", "4:3"),
  },
  {
    id: "heizung",
    title: "Heizung",
    question: "Welche Heizung passt zu meinem Haus?",
    text: "Wärmepumpe, Hybrid, Pellets oder Gas – inklusive Förderung, Wartung und Service.",
    how: "Am Anfang steht die Bestandsaufnahme bei Ihnen im Haus; Montage, Inbetriebnahme und Einweisung übernehmen wir.",
    href: "/leistungen/heizung",
    links: [
      { label: "Heizungsmodernisierung", href: "/leistungen/heizung/heizungsmodernisierung" },
      { label: "Wärmepumpe", href: "/leistungen/heizung/waermepumpe" },
      { label: "Pelletheizung", href: "/leistungen/heizung/pelletheizung" },
      { label: "Solarthermie", href: "/leistungen/heizung/solarthermie" },
      { label: "Heizen mit Gas", href: "/leistungen/heizung/heizen-mit-gas" },
      { label: "Förderung", href: "/leistungen/heizung/foerderung-heizung" },
      { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
    ],
    image: img("leistungen-heizung", "Moderne Wärmepumpe vor einem Einfamilienhaus", "4:3"),
  },
  {
    id: "haustechnik",
    title: "Haustechnik",
    question: "Was braucht mein Haus an Technik?",
    text: "Trinkwasser, Photovoltaik und Gebäudemanagement für Neubau und Bestand.",
    how: "Wir lernen zuerst Ihr Haus und Ihre Wünsche kennen; danach begleitet Sie ein Ansprechpartner bis zur Übergabe.",
    href: "/leistungen/haustechnik",
    links: [
      { label: "Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser" },
      { label: "Photovoltaik", href: "/leistungen/haustechnik/photovoltaik" },
      { label: "Gebäudemanagement", href: "/leistungen/haustechnik/gebaeudemanagement" },
      { label: "Lüftung", href: "/leistungen/lueftung-klima-und-kaeltetechnik" },
    ],
    image: img("leistungen-haustechnik", "Moderne Haustechnik mit Rohrleitungen und Verteilern", "4:3"),
  },
];
