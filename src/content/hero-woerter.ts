import type { Flow } from "@/components/hero/WortHero";

/**
 * The word in the page hero (WortHero) and the short statement of its final scene, per service page, in the order of the
 * main navigation. Statements only repeat what the page itself says (no new claims, see HOMEPAGE-STIL §10).
 * flow: pipe colour — wasser (Bad), waerme (Heizung), technik (Haustechnik), alle (overview).
 */
export type HeroWort = { word: string; statement: [string, string]; flow: Flow };

export const heroWoerter: Record<string, HeroWort> = {
  leistungen: { word: "Leistungen", statement: ["Wasser, Wärme, Technik.", "Seit 1975 aus einer Hand."], flow: "alle" },

  // Über uns and Planungshilfen
  "ueber-uns": { word: "1975", statement: ["Familienbetrieb seit 1975.", "Heizung, Bad und Haustechnik."], flow: "alle" },
  "leistungen/planungshilfen": { word: "Planen", statement: ["Bad planen, Kosten kennen.", "Kostenlos und ohne Anmeldung."], flow: "wasser" },

  // Bad
  "leistungen/bad": { word: "Bad", statement: ["Planen, bauen, fertig.", "Ihr Bad aus einer Hand."], flow: "wasser" },
  "leistungen/bad/badmodernisierung": { word: "Umbau", statement: ["Aus alt wird neu.", "Ein Ansprechpartner für alle Gewerke."], flow: "wasser" },
  "leistungen/bad/barrierefreies-bad": { word: "Barrierefrei", statement: ["Bequem und sicher.", "Ein Bad für jedes Alter."], flow: "wasser" },
  "leistungen/bad/badinspiration-und-musterbaeder": { word: "Ideen", statement: ["Stile, Farben, Materialien.", "Finden Sie Ihr Bad."], flow: "wasser" },

  // Heizung
  "leistungen/heizung": { word: "Wärme", statement: ["Planung, Einbau, Service.", "Ihre Heizung vom Fachbetrieb."], flow: "waerme" },
  "leistungen/heizung/heizungsmodernisierung": { word: "Wechsel", statement: ["Die alte Heizung geht.", "Die passende neue kommt."], flow: "waerme" },
  "leistungen/heizung/regenerativ-heizen": { word: "Erneuerbar", statement: ["Wärmepumpe, Pellets, Solar.", "Heizen mit erneuerbarer Energie."], flow: "waerme" },
  "leistungen/heizung/waermepumpe": { word: "Umweltwärme", statement: ["Geplant, eingebaut, eingestellt.", "Ihre Wärmepumpe vom Fachbetrieb."], flow: "waerme" },
  "leistungen/heizung/pelletheizung": { word: "Pellets", statement: ["Hohe Temperaturen aus Holz.", "Kessel, Lager und Speicher aus einer Hand."], flow: "waerme" },
  "leistungen/heizung/solarthermie": { word: "Sonne", statement: ["Sonnenwärme vom Dach.", "Für Warmwasser und Heizung."], flow: "waerme" },
  "leistungen/heizung/foerderung-heizung": { word: "Förderung", statement: ["Zuschuss für Ihre Heizung.", "Wir begleiten Ihren Antrag."], flow: "waerme" },
  "leistungen/heizung/wartung-und-service": { word: "Service", statement: ["Wartung und Kundendienst.", "Damit Ihre Heizung läuft."], flow: "waerme" },
  "leistungen/heizung/heizen-mit-gas": { word: "Gas", statement: ["Brennwerttechnik und Hybrid.", "Effizient heizen mit Gas."], flow: "waerme" },

  // Haustechnik
  "leistungen/haustechnik": { word: "Technik", statement: ["Wasser, Strom, Steuerung.", "Zuverlässig im ganzen Haus."], flow: "technik" },
  "leistungen/haustechnik/wasser-trinkwasser": { word: "Wasser", statement: ["Sauberes Trinkwasser.", "Sicher installiert."], flow: "technik" },
  "leistungen/haustechnik/gebaeudemanagement": { word: "Betreuung", statement: ["Technik, die betreut wird.", "Für Wohnanlagen und Gewerbe."], flow: "technik" },
  "leistungen/haustechnik/photovoltaik": { word: "Solar", statement: ["Eigener Strom vom Dach.", "Mit Speicher selbst nutzen."], flow: "technik" },

  // Lüftung (no air conditioning until Axtner confirms it, see docs/PRUEFEN-LEISTUNGEN.md)
  "leistungen/lueftung-klima-und-kaeltetechnik": { word: "Lüftung", statement: ["Frische Luft im Haus.", "Lüftung vom Fachbetrieb."], flow: "technik" },
};
