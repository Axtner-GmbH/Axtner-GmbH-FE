import type { ServicePage } from "@/lib/data/types";
import { img } from "../images";

/*
 * Heizung service pages. Original headings from the audit (chapter 7) are kept; wave 1 expands every page to the
 * brief's structure. Titles, descriptions and H1 from docs/seo/keyword-map.csv (claims Axtner has not confirmed,
 * e.g. "Notdienst" or "Wartungsvertrag", were left out – see docs/seo/qa/wave-1.md).
 * Funding values and prices are tokens from src/content/seed/facts.json ({{f:…}}).
 */

export const heizungPages: ServicePage[] = [
  {
    slug: "leistungen/heizung",
    title: "Heizungsbauer im Unterallgäu seit 1975 | Axtner",
    description:
      "Wärmepumpe, Hybrid, Pellets oder Gas-Brennwert: Axtner plant, baut und wartet Ihre Heizung im Unterallgäu – inklusive Förderberatung und Kundendienst.",
    navLabel: "Heizung",
    hero: {
      heading: "Heizung: Planung, Einbau und Service",
      text: "Wärmepumpe, Hybrid, Pellets oder Gas – wir finden die Heizung, die zu Ihrem Haus und Ihrem Budget passt.",
      image: img("leistungen-heizung", "Moderne Wärmepumpe vor einem Einfamilienhaus"),
      ctas: [
        { label: "Heizungsberatung anfragen", href: "#anfrage" },
        { label: "Förderung prüfen", href: "/leistungen/heizung/foerderung-heizung" },
      ],
      points: ["Wärmepumpe, Hybrid, Pellets und Gas", "Heizlast raumweise berechnet", "Förderunterlagen erstellen wir", "Wartung und Kundendienst vor Ort"],
    },
    answer: {
      question: "Welche Heizung passt zu meinem Haus?",
      text: "Das zeigt eine Besichtigung mit Heizlastberechnung: Für die meisten Häuser ist eine Wärmepumpe die wirtschaftlichste Lösung, bei sehr hohem Wärmebedarf eher eine Hybridheizung oder Pellets. Axtner plant, baut und wartet alle diese Systeme im Unterallgäu; das förderfähige Angebot und die Unterlagen zum Antrag bekommen Sie von uns.",
      facts: [
        { value: "Seit 1975", label: "Heizungsbau aus Bad Wörishofen" },
        { value: "2–5 Arbeitstage", label: "dauert der Einbau einer neuen Heizung meist" },
        { value: "bis zu {{f:beg-heizung-max-quote}}", label: "Zuschuss für eine klimafreundliche Heizung" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Gemeinsam zur passenden Heizlösung für Ihr Zuhause",
        paragraphs: [
          "Als Heizungsbauer aus Bad Wörishofen plant, installiert und wartet Axtner Heizungen im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – seit 1975. Wir bauen Wärmepumpen, Hybridheizungen, Pelletkessel und Gas-Brennwertgeräte ein und empfehlen das System, das zu Ihrem Haus passt, nicht das, was gerade im Lager steht.",
          "Jedes Haus ist anders. Deshalb beginnen wir mit einer ehrlichen Bestandsaufnahme: Gebäude, Verbrauch, Heizkörper und Ihre Pläne für die Zukunft. Daraus entwickeln wir eine Lösung, die effizient arbeitet, Fördermittel nutzt und sich langfristig rechnet.",
        ],
      },
      {
        type: "ablauf",
        accent: "kupfer",
        eyebrow: "Ablauf",
        heading: "So kommt Ihre neue Heizung ins Haus",
        intro: "Von der ersten Anfrage bis zur Wartung in den Folgejahren – geplant für Ihr Haus, mit Förderung und einem festen Ansprechpartner.",
        steps: [
          {
            title: "Anfrage und Besichtigung",
            text: "Über den Heizungsanfrage-Assistenten, per Telefon oder Formular. Dann sehen wir uns Heizraum, Heizkörper und Verbrauch an – und hören zu.",
            points: ["Vor Ort bei Ihnen", "Ehrliche Bestandsaufnahme"],
            image: img("ratgeber-waermepumpe-kosten", "Beratungsgespräch am Esstisch mit einem Grundriss", "4:3"),
          },
          {
            title: "Planung und Förderung",
            text: "Heizlastberechnung, Systemempfehlung und ein förderfähiges Angebot. Die Bestätigung zum Förderantrag erstellen wir.",
            points: ["Heizlast raumweise", "Förderfähiges Angebot"],
            image: img("foerderung", "Grundriss, Unterlagen und Taschenrechner auf einem Holztisch", "4:3"),
          },
          {
            title: "Einbau",
            text: "Montage, Anschluss und Inbetriebnahme – meist in zwei bis fünf Arbeitstagen. Danach stellen wir die Heizkurve ein und erklären Ihnen die Anlage.",
            points: ["Meist 2–5 Arbeitstage", "Einweisung inklusive"],
            image: img("ratgeber-waermepumpe-wartung", "Techniker arbeitet an der geöffneten Außeneinheit einer Wärmepumpe", "4:3"),
          },
          {
            title: "Wohlfühlen und Service",
            text: "Ihre Heizung läuft – effizient und gefördert. Mit der regelmäßigen Wartung bleibt das auch in den nächsten Jahren so.",
            points: ["Wartung und Kundendienst", "Vor Ort im Unterallgäu"],
            image: img("rechner-heizkosten", "Warmes Wohnzimmer mit Heizkörper unter dem Fenster am Abend", "4:3"),
          },
        ],
      },
      {
        type: "einwaende",
        heading: "Bedenken, die wir vor dem Heizungstausch oft hören",
        items: [
          {
            einwand: "Mein Haus ist zu alt für eine Wärmepumpe.",
            antwort: "Das Baujahr allein entscheidet nicht. Wichtig ist, ob Ihr Haus an kalten Tagen mit einer Vorlauftemperatur von {{f:wp-vorlauf}} oder weniger warm wird. Oft reichen dafür der Tausch einzelner Heizkörper und ein hydraulischer Abgleich.",
            link: { label: "Wärmepumpe im Altbau", href: "/ratgeber/waermepumpe/altbau" },
          },
          {
            einwand: "Ein Heizungsbauer empfiehlt doch immer das, was er gerade verkaufen will.",
            antwort: "Wir bauen Wärmepumpen, Hybridheizungen, Pelletkessel und Gas-Brennwertgeräte ein. Welches System wir empfehlen, folgt aus der raumweisen Heizlastberechnung, Ihren Heizkörpern und Ihren Plänen, nicht aus dem Lagerbestand.",
            link: { label: "Heizungsarten im Vergleich", href: "/ratgeber/heizung" },
          },
          {
            einwand: "Die Förderung ist mir zu kompliziert.",
            antwort: "Den Antrag stellen Sie bei der KfW, die Unterlagen dafür erstellen wir: das förderfähige Angebot und die Bestätigung zum Antrag. Wichtig ist nur, dass der Antrag vor Beginn der Arbeiten gestellt ist.",
            link: { label: "So begleiten wir Ihren Antrag", href: "/leistungen/heizung/foerderung-heizung" },
          },
        ],
      },
      {
        type: "tiles",
        heading: "Unsere Leistungen im Bereich Heizung",
        items: [
          { title: "Heizungsmodernisierung", text: "Gemeinsam die passende neue Heizung finden.", href: "/leistungen/heizung/heizungsmodernisierung", image: img("heizungsmodernisierung", "Neue Heizungsanlage im Technikraum", "4:3") },
          { title: "Regenerativ heizen", text: "Wärmepumpe, Solarthermie und Holz.", href: "/leistungen/heizung/regenerativ-heizen", image: img("regenerativ-heizen", "Wärmepumpe im Garten mit Solardach", "4:3") },
          { title: "Förderung Heizung", text: "Zuschüsse sichern, Antrag richtig stellen.", href: "/leistungen/heizung/foerderung-heizung", image: img("foerderung-heizung", "Unterlagen und Taschenrechner auf einem Holztisch", "4:3") },
          { title: "Wartung und Service", text: "Damit Ihre Heizung läuft und läuft und läuft.", href: "/leistungen/heizung/wartung-und-service", image: img("wartung-service", "Techniker prüft eine Heizungsanlage", "4:3") },
          { title: "Heizen mit Gas", text: "Effiziente Brennwerttechnik und Hybridlösungen.", href: "/leistungen/heizung/heizen-mit-gas", image: img("heizen-mit-gas", "Gas-Brennwertkessel an einer Wand", "4:3") },
        ],
      },
      {
        type: "prose",
        heading: "Welche Heizung passt zu Ihrem Haus?",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Heizsysteme, die wir einbauen",
            head: ["System", "Gut geeignet, wenn …", "Förderfähig"],
            rows: [
              ["Wärmepumpe", "die Heizung mit Vorlauftemperaturen von {{f:wp-vorlauf}} oder weniger auskommt", "ja"],
              ["Hybridheizung", "der Wärmebedarf hoch ist und eine Sanierung erst später ansteht", "teilweise"],
              ["Pelletheizung", "hohe Vorlauftemperaturen nötig sind und Platz für ein Lager da ist", "ja"],
              ["Gas-Brennwert", "die Investition niedrig bleiben soll; mit steigenden CO₂-Kosten rechnen", "nein"],
            ],
            note: "Einen ausführlichen, herstellerneutralen Vergleich finden Sie im Ratgeber [Neue Heizung](/ratgeber/heizung) und im [Wärmepumpen-Ratgeber](/ratgeber/waermepumpe).",
          },
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Heizsysteme",
        heading: "Die Systeme, die wir einbauen",
        intro: "Welche Heizung zu Ihrem Haus passt, entscheiden Gebäude, Heizkörper und Ihre Pläne. Hier finden Sie die Systeme im Einzelnen.",
        items: [
          {
            title: "Wärmepumpe",
            text: "Die Heizung mit Umweltwärme – für die meisten Häuser die wirtschaftlichste Lösung, auch im Altbau.",
            image: img("waermepumpe", "Außeneinheit einer Luft-Wasser-Wärmepumpe auf einem Kiesbett vor einem Haus", "4:3"),
            href: "/leistungen/heizung/regenerativ-heizen",
          },
          {
            title: "Hybridheizung",
            text: "Wärmepumpe und Brennwertkessel im Team – wenn der Wärmebedarf hoch ist.",
            image: img("news-gas-hybrid", "Gas-Brennwertgerät und Wärmepumpen-Inneneinheit nebeneinander mit Speicher", "4:3"),
            href: "/ratgeber/heizung/hybridheizung",
          },
          {
            title: "Pelletheizung",
            text: "Heizen mit Holz – auch bei hohen Vorlauftemperaturen.",
            image: img("news-froeling", "Pelletofen neben gestapeltem Brennholz im Technikraum", "4:3"),
            href: "/ratgeber/heizung/pelletheizung",
          },
          {
            title: "Gas-Brennwert",
            text: "Moderne Brennwerttechnik, auf Wunsch später zur Hybridheizung erweiterbar.",
            image: img("gasheizung-technik", "Gas-Brennwerttherme mit Rohrleitungen in einem hellen Technikraum", "4:3"),
            href: "/leistungen/heizung/heizen-mit-gas",
          },
          {
            title: "Wärmepumpe im Altbau",
            text: "Oft reichen der Tausch einzelner Heizkörper und ein hydraulischer Abgleich.",
            image: img("ratgeber-waermepumpe-altbau", "Älteres Wohnhaus mit Fensterläden und Wärmepumpe im Garten", "4:3"),
            href: "/ratgeber/waermepumpe/altbau",
          },
        ],
      },
      {
        type: "band",
        text: "Welche Heizung passt zu Ihrem Haus? In drei Schritten zur Anfrage – wir melden uns bei Ihnen.",
        link: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
      },
      {
        type: "foerderBox",
        heading: "Bis zu {{f:beg-heizung-max-quote}} Zuschuss für eine klimafreundliche Heizung",
        text: "Für Wärmepumpe, Pellets und Solarthermie gibt es Zuschüsse der KfW. Wir erstellen das förderfähige Angebot und die Bestätigung zum Antrag.",
        programs: ["kfw-458"],
        primary: { label: "So begleiten wir Ihren Antrag", href: "/leistungen/heizung/foerderung-heizung" },
        secondary: { label: "Alle Förderprogramme", href: "/foerderung" },
      },
      { type: "planningTools", heading: "Erste Orientierung in wenigen Minuten", exclude: ["3d-planer", "bad-budgetkalkulator"] },
      {
        type: "anfrage",
        accent: "kupfer",
        heading: "Erzählen Sie uns von Ihrer Heizung",
        intro: "Ein paar kurze Angaben genügen – dann melden wir uns und vereinbaren einen Termin zur Besichtigung.",
        thema: "Heizung",
        submit: "Heizungsberatung anfragen",
        fragen: [
          { id: "heizung-aktuell", label: "Womit heizen Sie heute?", options: ["Gas", "Öl", "Pellets", "Wärmepumpe", "Sonstiges"], required: true },
          { id: "gebaeude", label: "Um welches Gebäude geht es?", options: ["Einfamilienhaus", "Zweifamilienhaus", "Mehrfamilienhaus", "Sonstiges"] },
          { id: "zeitpunkt", label: "Wann soll es losgehen?", options: ["So bald wie möglich", "In 3–6 Monaten", "Später", "Ich informiere mich erst"] },
        ],
        danach: ["Wir melden uns und besprechen Ihr Vorhaben.", "Wir sehen uns Heizraum, Heizkörper und Verbrauch vor Ort an.", "Sie erhalten eine Empfehlung mit Heizlastberechnung und Angebot."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Heizung",
        items: [
          { question: "Welche Heizung empfehlen Sie für ein Einfamilienhaus?", answer: "Für die meisten Häuser ist eine Wärmepumpe die wirtschaftlichste Lösung. Ob sie zu Ihrem Haus passt, zeigt eine Besichtigung mit Heizlastberechnung. Bei sehr hohem Wärmebedarf empfehlen wir oft eine Hybridheizung oder Pellets." },
          { question: "In welchem Gebiet bauen Sie Heizungen ein?", answer: "Im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren, also etwa 50 Kilometer rund um Bad Wörishofen. Dort übernehmen wir auch Wartung und Kundendienst." },
          { question: "Wie schnell bekomme ich eine neue Heizung?", answer: "Das hängt von Planung, Förderantrag und Lieferzeit ab. Rechnen Sie von der Anfrage bis zur Inbetriebnahme mit einigen Wochen bis wenigen Monaten. Der Einbau selbst dauert meist zwei bis fünf Arbeitstage." },
          { question: "Warten Sie auch Heizungen anderer Hersteller?", answer: "Ja, wir warten Gas-, Öl- und Pelletheizungen sowie Wärmepumpen gängiger Hersteller. Sprechen Sie uns mit Hersteller und Baujahr Ihrer Anlage an." },
          { question: "Darf ich noch eine Gasheizung einbauen lassen?", answer: "Ja. Mit dem Gebäudemodernisierungsgesetz ist die 65-Prozent-Vorgabe für neue Heizungen entfallen. Wir beraten Sie offen, ob eine Gasheizung oder eine Hybridlösung für Ihr Haus langfristig sinnvoll ist." },
        ],
      },
      {
        type: "cta",
        heading: "Sprechen wir über Ihre neue Heizung",
        text: "Erzählen Sie uns von Ihrem Haus. Wir kommen vorbei, rechnen ehrlich nach und erstellen ein förderfähiges Angebot.",
        primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Förderung prüfen", href: "/leistungen/heizung/foerderung-heizung" },
        image: img("ratgeber-waermepumpe-lautstaerke-abstand", "Wärmepumpe im Garten eines Hauses in der Abenddämmerung", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Neue Heizung: der große Ratgeber", href: "/ratgeber/heizung", text: "Heizungsarten, Kosten, Gesetz" },
          { label: "Wärmepumpe: der große Ratgeber", href: "/ratgeber/waermepumpe", text: "Technik, Kosten und Eignung" },
          { label: "Heizungsförderung", href: "/foerderung/heizungsfoerderung", text: "Fördersätze, Boni und Antrag" },
          { label: "Heizungsanfrage-Assistent", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", text: "In drei Schritten zur Anfrage" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/heizung/heizungsmodernisierung",
    title: "Heizungsmodernisierung im Unterallgäu | Axtner",
    description:
      "Alte Heizung raus, effiziente Technik rein: Axtner modernisiert Ihre Heizung im Unterallgäu – mit Heizlastberechnung, Förderantrag und festem Zeitplan.",
    navLabel: "Heizungsmodernisierung",
    hero: {
      heading: "Heizungsmodernisierung: Ihre neue Heizung vom Fachbetrieb",
      text: "Gemeinsam finden wir die Heizung, die zu Ihnen passt – effizient, förderfähig und zukunftssicher.",
      image: img("heizungsmodernisierung", "Neue Heizungsanlage im Technikraum"),
      ctas: [{ label: "Heizungsanfrage starten", href: "#anfrage" }],
      points: ["Demontage bis Einweisung aus einer Hand", "Hydraulischer Abgleich inklusive", "Heizkörper-Check vor dem Tausch", "Förderfähiges Angebot"],
    },
    answer: {
      question: "Wie läuft eine Heizungsmodernisierung ab?",
      text: "In drei Schritten: Besichtigung, Planung mit Fördercheck und Einbau – dabei ersetzen wir Ihre alte Heizung durch ein System, das zu Gebäude, Heizkörpern und Budget passt. Grundlage ist eine raumweise Heizlastberechnung, nicht die Leistung des alten Kessels.",
      facts: [
        { value: "2–5 Arbeitstage", label: "dauert der Tausch selbst meist" },
        { value: "Über 20 Jahre", label: "alt? Dann lohnt es sich, den Tausch zu planen" },
        { value: "DIN EN 12831", label: "Heizlast raumweise berechnet statt geschätzt" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Gemeinsam finden wir die Heizung, die zu Ihnen passt",
        paragraphs: [
          "Wärmepumpe, Hybridheizung, Pellets oder Gas-Brennwert: Wir vergleichen die Systeme für Ihr Haus offen und verständlich – mit Anschaffungs- und Betriebskosten und der möglichen Förderung. Demontage der Altanlage, Montage, hydraulischer Abgleich, Inbetriebnahme und Einweisung bekommen Sie aus einer Hand.",
          "Eine neue Heizung ist eine Entscheidung für viele Jahre. Wir nehmen uns Zeit, Ihr Haus kennenzulernen – im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – und prüfen auch, ob Ihre vorhandenen Heizkörper bleiben können.",
        ],
      },
      {
        type: "textImage",
        heading: "Ist jetzt der richtige Zeitpunkt für eine neue Heizung?",
        paragraphs: [
          "Häufige Reparaturen, steigende Verbrauchswerte oder eine Anlage, die älter als 20 Jahre ist, sind klare Signale. Wer rechtzeitig plant, kann den Tausch in Ruhe vorbereiten und Förderungen nutzen.",
          "Ein Notfalltausch im Winter lässt dagegen kaum Zeit für Vergleiche und Förderanträge. Planen Sie den Tausch deshalb am besten für die Übergangszeit im Frühjahr oder Sommer.",
        ],
        bullets: ["Anlage älter als 20 Jahre", "Reparaturen häufen sich", "Verbrauch steigt ohne erkennbaren Grund", "Sanierung von Fenstern oder Dach steht an"],
        image: img("ratgeber-heizung", "Heizgerät mit Speicher und Rohrleitungen in einem Technikraum", "4:3"),
      },
      {
        type: "features",
        heading: "Welche Heizung passt zu Ihnen und Ihrem Zuhause?",
        items: [
          {
            title: "Wärmepumpe",
            text: "Nutzt Umweltwärme aus Luft, Erde oder Wasser – ideal mit Photovoltaik.",
            icon: "leaf",
            image: img("ratgeber-waermepumpe-luft-wasser", "Luft-Wasser-Wärmepumpe auf einem Kiesbett vor einem modernen Haus", "4:5"),
          },
          {
            title: "Hybridheizung",
            text: "Kombiniert Wärmepumpe und Brennwertkessel für hohe Versorgungssicherheit.",
            icon: "spark",
            image: img("news-gas-hybrid", "Gas-Brennwertgerät und Wärmepumpen-Inneneinheit nebeneinander mit Speicher", "4:5"),
          },
          {
            title: "Pelletheizung",
            text: "Heizen mit dem nachwachsenden Rohstoff Holz.",
            icon: "flame",
            image: img("news-froeling", "Pelletofen neben gestapeltem Brennholz im Technikraum", "4:5"),
          },
          {
            title: "Weitere Heizlösungen",
            text: "Solarthermie, Gas-Brennwert und individuelle Kombinationen.",
            icon: "sun",
            image: img("solarthermie", "Solarkollektoren auf dem Ziegeldach eines Allgäuer Hauses", "4:5"),
          },
        ],
      },
      {
        type: "prose",
        heading: "Was eine gute Heizungsplanung ausmacht",
        nodes: [
          { type: "p", text: "Viele Heizungen sind zu groß ausgelegt, weil die Leistung einfach vom alten Kessel übernommen wurde. Eine zu große Wärmepumpe taktet häufig und arbeitet ineffizient. Deshalb gehören zu unserer Planung:" },
          {
            type: "checklist",
            items: [
              "**Heizlastberechnung** raumweise nach DIN EN 12831 statt Schätzung nach Faustformel",
              "**Prüfung der Heizkörper:** Reichen sie für niedrigere Vorlauftemperaturen, oder sollten einzelne getauscht werden?",
              "**Hydraulischer Abgleich**, damit jeder Raum genau die Wärme bekommt, die er braucht",
              "**Warmwasser:** passender Speicher und Hygienekonzept",
              "**Strom:** Anschlussleistung, Zählerschrank, Wärmepumpentarif und Photovoltaik",
              "**Förderung:** förderfähiges Angebot und Bestätigung zum Antrag",
            ],
          },
          { type: "p", text: "Wie der Heizungstausch Schritt für Schritt abläuft, erklärt der Ratgeber [Heizung tauschen: Ablauf](/ratgeber/heizung/heizung-tauschen-ablauf). Was das Gesetz seit der Reform 2026 verlangt, steht unter [Heizungsgesetz: was gilt](/ratgeber/heizung/heizungsgesetz-geg)." },
        ],
      },
      {
        type: "ablauf",
        accent: "kupfer",
        eyebrow: "Ablauf",
        heading: "Schritt für Schritt zu Ihrer neuen Heizung",
        intro: "Eine neue Heizung ist eine Entscheidung für viele Jahre. So gehen wir sie mit Ihnen an.",
        steps: [
          {
            title: "Persönlich kennenlernen",
            text: "Wir besuchen Sie, schauen uns Gebäude, Heizkörper und die alte Anlage an und hören zu.",
            points: ["Besichtigung vor Ort", "Verbrauch und Pläne"],
            image: img("wartung-service", "Fachmann sieht sich eine Heizungsanlage im Hauswirtschaftsraum an", "4:3"),
          },
          {
            title: "Gemeinsam planen",
            text: "Sie erhalten eine klare Empfehlung mit Heizlastberechnung, Angebot und Fördercheck.",
            points: ["Systemvergleich", "Förderfähiges Angebot"],
            image: img("ratgeber-waermepumpe-kosten", "Beratungsgespräch am Esstisch mit einem Grundriss", "4:3"),
          },
          {
            title: "Zuverlässig umsetzen",
            text: "Demontage, Montage, Inbetriebnahme und Einweisung aus einer Hand – meist in zwei bis fünf Arbeitstagen.",
            points: ["Hydraulischer Abgleich", "Einweisung inklusive"],
            image: img("heizungsanfrage", "Neue Wärmepumpen-Inneneinheit und Speicher in einem aufgeräumten Technikraum", "4:3"),
          },
        ],
      },
      {
        type: "einwaende",
        heading: "Was viele vor der neuen Heizung zögern lässt",
        items: [
          {
            einwand: "Meine Heizung läuft doch noch.",
            antwort: "Gerade dann ist ein guter Zeitpunkt zum Planen: Solange die Anlage läuft, können Sie Systeme in Ruhe vergleichen, Förderung beantragen und im Frühjahr oder Sommer tauschen. Ein Notfalltausch im Winter lässt dafür kaum Zeit.",
            link: { label: "Heizkosten vergleichen", href: "/rechner/heizkostenvergleich" },
          },
          {
            einwand: "Für eine neue Heizung muss ich alle Heizkörper austauschen.",
            antwort: "Oft nicht. Wir prüfen, ob die vorhandenen Heizkörper für niedrigere Vorlauftemperaturen reichen, und tauschen nur einzelne, wo es nötig ist.",
            link: { label: "Wärmepumpe mit Heizkörpern", href: "/ratgeber/waermepumpe/mit-heizkoerpern" },
          },
          {
            einwand: "Dann sitzen wir wochenlang ohne Heizung und Warmwasser da.",
            antwort: "Der Tausch selbst dauert meist zwei bis fünf Arbeitstage, ohne Heizung sind Sie in der Regel nur ein bis wenige Tage. Am besten planen wir den Tausch deshalb für das Frühjahr oder den Sommer.",
          },
        ],
      },
      {
        type: "prose",
        heading: "Kosten einer neuen Heizung",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte für den Heizungstausch im Einfamilienhaus, inklusive Montage",
            head: ["System", "Richtwert vor Förderung", "Was den Preis bestimmt"],
            rows: [
              ["Luft-Wasser-Wärmepumpe", "{{f:preis-waermepumpe}}", "Leistung, Aufstellort, Speicher, Heizkörpertausch"],
              ["Hybridheizung", "{{f:preis-hybrid}}", "Weiterverwendung des Kessels, Regelung"],
              ["Pelletheizung", "{{f:preis-pellet}}", "Lagerraum, Austragung, Pufferspeicher"],
              ["Gas-Brennwertheizung", "{{f:preis-gas-brennwert}}", "Abgasführung, Speicher"],
            ],
            note: "Zusätzlich können Kosten für Elektroarbeiten, Demontage und Entsorgung der Altanlage sowie den Tausch einzelner Heizkörper anfallen.",
          },
        ],
      },
      {
        type: "band",
        text: "Wie hoch ist Ihr Zuschuss? Der Förderrechner zeigt es Ihnen in wenigen Schritten.",
        link: { label: "Förderung berechnen", href: "/rechner/heizungsfoerderung" },
      },
      {
        type: "foerderBox",
        heading: "Welche Förderung kommt für Sie infrage?",
        text: "Für viele neue Heizungen gibt es Zuschüsse. Wir prüfen Ihre Möglichkeiten und unterstützen beim Antrag.",
        programs: ["kfw-458", "bafa-heizungsoptimierung"],
        primary: { label: "Zur Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
        secondary: { label: "Förderung im Überblick", href: "/foerderung" },
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "form",
        form: "heizung-wizard",
        heading: "Sprechen wir über Ihre neue Heizung",
        intro: "Drei kurze Fragen – dann melden wir uns bei Ihnen.",
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Heizungsmodernisierung",
        items: [
          { question: "Wann sollte ich meine Heizung modernisieren?", answer: "Spätestens wenn die Anlage häufig ausfällt, der Verbrauch steigt oder sie älter als 20 Jahre ist. Eine frühzeitige Planung gibt Ihnen die Wahl statt eines Notfalltauschs." },
          { question: "Wie lange dauert eine Heizungsmodernisierung?", answer: "Der reine Tausch dauert meist zwei bis fünf Arbeitstage. Die Planung inklusive Förderantrag sollten Sie mit einigen Wochen Vorlauf einplanen." },
          { question: "Welche Förderung gibt es für eine neue Heizung?", answer: "Für klimafreundliche Heizungen zahlt die KfW eine Grundförderung von {{f:beg-heizung-grund}} plus Boni für selbst nutzende Eigentümer. Die Höhe hängt von Heizsystem, Einkommen und Ihrer Situation ab." },
          { question: "Wann ist der beste Zeitpunkt für den Heizungstausch?", answer: "Am besten außerhalb der Heizperiode, also im Frühjahr oder Sommer – dann ist auch genügend Zeit für Förderantrag und Planung." },
        ],
      },
      {
        type: "brands",
        heading: "Passende Marken & Hersteller",
        brands: [
          { name: "Buderus", url: "https://www.buderus.de/de" },
          { name: "Fröling", url: "https://www.froeling.com/at.html" },
          { name: "Brötje", url: "https://www.broetje.de/" },
        ],
      },
      {
        type: "cta",
        heading: "Planen Sie den Tausch, bevor es eilt",
        text: "Wer rechtzeitig plant, hat die Wahl statt eines Notfalltauschs im Winter. Wir sehen uns Ihre Anlage an und vergleichen die Möglichkeiten offen – inklusive Förderung.",
        primary: { label: "Heizungsanfrage starten", href: "#anfrage" },
        secondary: { label: "Heizkosten vergleichen", href: "/rechner/heizkostenvergleich" },
        image: img("ratgeber-waermepumpe-altbau", "Älteres Wohnhaus mit Fensterläden und Wärmepumpe im Garten", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Heizung tauschen: Ablauf", href: "/ratgeber/heizung/heizung-tauschen-ablauf", text: "Jeder Schritt mit Zeitbedarf" },
          { label: "Heizungsgesetz: was gilt", href: "/ratgeber/heizung/heizungsgesetz-geg", text: "Die Reform 2026 im Detail" },
          { label: "Heizungsförderung", href: "/foerderung/heizungsfoerderung", text: "Fördersätze und Antrag" },
          { label: "Förderrechner Heizung", href: "/rechner/heizungsfoerderung", text: "Ihren Zuschuss berechnen" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/heizung/regenerativ-heizen",
    title: "Wärmepumpe & regenerative Heizung im Allgäu | Axtner",
    description:
      "Wärmepumpe, Pellets oder Solarthermie: Axtner plant Ihre regenerative Heizung im Unterallgäu, prüft den Altbau und begleitet den Förderantrag.",
    navLabel: "Regenerativ heizen",
    hero: {
      heading: "Regenerativ heizen mit Wärmepumpe, Pellets und Solar",
      text: "Klimaschonend heizen mit erneuerbaren Energien: Wärme, die Klima und Geldbeutel schont.",
      image: img("regenerativ-heizen", "Wärmepumpe im Garten mit Solardach"),
      ctas: [{ label: "Beratung anfragen", href: "#anfrage" }],
      points: ["Wärmepumpe, Pellets und Solarthermie", "Altbau-Check vor dem Angebot", "Abgestimmt auf Ihre PV-Anlage", "Heizkurve nach Wochen nachjustiert"],
    },
    answer: {
      question: "Lohnt sich eine Wärmepumpe im Altbau?",
      text: "Häufig ja: Entscheidend ist nicht das Baujahr, sondern die Vorlauftemperatur, die Ihr Haus an kalten Tagen braucht – oft reichen der Tausch einzelner Heizkörper und ein hydraulischer Abgleich. Das prüfen wir bei der Besichtigung; passt die Wärmepumpe allein nicht, planen wir Pellets, Solarthermie oder eine Hybridheizung.",
      facts: [
        { value: "{{f:wp-vorlauf}}", label: "Vorlauftemperatur oder weniger: gut geeignet für eine Wärmepumpe" },
        { value: "{{f:wp-jaz-bestand}}", label: "Jahresarbeitszahl (JAZ) von Luft-Wasser-Wärmepumpen in Bestandsgebäuden (Feldmessungen)" },
        { value: "bis zu {{f:beg-heizung-max-quote}}", label: "Zuschuss der KfW für Wärmepumpe, Pellets und Solarthermie" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Klimaschonend heizen – mit erneuerbaren Energien",
        paragraphs: [
          "Wer im Allgäu eine Wärmepumpe einbauen lassen möchte, heizt regenerativ: Die Wärme stammt aus Umweltwärme, Sonne oder Holz statt aus Gas oder Öl. Im Unterallgäu bauen wir dafür vor allem Wärmepumpen ein, außerdem Pelletheizungen und Solarthermie – einzeln oder kombiniert.",
          "Ob eine Wärmepumpe in Ihrem Haus effizient arbeitet, hängt vor allem von der nötigen Vorlauftemperatur ab. Wir prüfen das bei der Besichtigung und rechnen die Heizlast raumweise aus – auch und gerade im Altbau.",
        ],
      },
      {
        type: "textImage",
        heading: "Heizen mit Wärmepumpe",
        subheading: "Axtner GmbH: Ihr Fachbetrieb für nachhaltige Wärme",
        paragraphs: [
          "Eine Wärmepumpe holt den größten Teil der Heizenergie aus der Umwelt. Richtig geplant und eingestellt, arbeitet sie auch in Bestandsgebäuden sehr effizient.",
          "Feldmessungen zeigen für Luft-Wasser-Wärmepumpen in Bestandsgebäuden Jahresarbeitszahlen von {{f:wp-jaz-bestand}}: Aus einer Kilowattstunde Strom werden also rund drei Kilowattstunden Wärme. Alles Weitere im [Wärmepumpen-Ratgeber](/ratgeber/waermepumpe).",
        ],
        image: img("waermepumpe", "Außeneinheit einer Luft-Wasser-Wärmepumpe", "4:3"),
      },
      {
        type: "prose",
        heading: "Wärmepumpe im Altbau: unser Check",
        tone: "stone",
        nodes: [
          { type: "p", text: "Eine Wärmepumpe braucht keinen Neubau. Mit diesen Punkten prüfen wir, ob und wie sie in Ihrem Haus funktioniert:" },
          {
            type: "checklist",
            items: [
              "Welche Vorlauftemperatur braucht Ihr Haus an kalten Tagen? Gut geeignet sind {{f:wp-vorlauf}} oder weniger.",
              "Wie hoch ist die Heizlast – raumweise berechnet, nicht geschätzt?",
              "Reichen die Heizkörper, oder sollten einzelne getauscht werden?",
              "Wo kann das Außengerät stehen, ohne Nachbarn zu stören?",
              "Reicht der Stromanschluss, und ist Platz im Zählerschrank?",
            ],
          },
          { type: "p", text: "Wann es ohne Komplettsanierung klappt, erklärt der Ratgeber [Wärmepumpe im Altbau](/ratgeber/waermepumpe/altbau). Ist die Wärmepumpe allein nicht die beste Lösung, planen wir eine [Hybridheizung](/ratgeber/heizung/hybridheizung) oder eine [Pelletheizung](/ratgeber/heizung/pelletheizung)." },
        ],
      },
      {
        type: "band",
        text: "Ob eine Wärmepumpe in Ihrem Haus effizient arbeitet, zeigt die Besichtigung mit Heizlastberechnung.",
        link: { label: "Besichtigung anfragen", href: "#anfrage" },
      },
      {
        type: "textImage",
        heading: "Wärmepumpe kombiniert mit Photovoltaik",
        subheading: "Stromkosten sparen, Komfort gewinnen",
        paragraphs: [
          "Mit eigenem Solarstrom betreiben Sie Ihre Wärmepumpe noch günstiger. Ein Speicher macht den Strom auch abends nutzbar.",
          "Im Sommer deckt die Photovoltaikanlage den Warmwasserbedarf oft vollständig. Im Winter liefert sie weniger – eine gute Regelung legt Warmwasser und Speicherladung deshalb gezielt in sonnige Stunden.",
        ],
        bullets: [
          "Unsere Leistungen für die Kombination aus Wärmepumpe und Photovoltaik:",
          "Abgestimmte Planung von Wärmepumpe, PV-Anlage und Speicher",
          "Intelligente Steuerung für maximalen Eigenverbrauch",
        ],
        image: img("waermepumpe-pv", "Haus mit Photovoltaikanlage und Wärmepumpe", "4:3"),
        reverse: true,
      },
      {
        type: "photoCards",
        eyebrow: "Sonne und Holz",
        heading: "Heizen mit Solarenergie, Holz und Pellets",
        intro: "Nicht in jedem Haus ist die Wärmepumpe allein die beste Lösung. Diese Systeme planen wir allein oder in Kombination.",
        items: [
          {
            title: "Solarthermie",
            text: "Kollektoren wandeln Sonnenlicht in Wärme für Warmwasser und Heizung. Im Sommer decken sie einen großen Teil des Warmwassers, im Winter liefern sie wenig – deshalb meist kombiniert mit Pellets oder Gas-Brennwert.",
            image: img("heizung-solarthermie-detail", "Solarkollektoren auf einem Ziegeldach in der Nahaufnahme", "4:3"),
          },
          {
            title: "Pelletheizung",
            text: "Pelletkessel erreichen auch hohe Vorlauftemperaturen – gut für Häuser, in denen eine Wärmepumpe nur mit großem Aufwand effizient wäre. Sie brauchen einen trockenen Lagerraum und eine jährliche Wartung.",
            image: img("heizung-pellet-lager", "Pelletkessel mit Vorratsbehälter in einem trockenen Heizraum", "4:3"),
            href: "/ratgeber/heizung/pelletheizung",
          },
          {
            title: "Pellets und Scheitholz",
            text: "Kombikessel für Pellets und Scheitholz sind eine Option für Haushalte mit eigenem Holz.",
            image: img("heizung-scheitholz-kessel", "Gestapeltes Scheitholz vor einem Holzschuppen im Garten", "4:3"),
          },
        ],
      },
      {
        type: "ablauf",
        accent: "kupfer",
        eyebrow: "Ablauf",
        heading: "So kommt Ihre Wärmepumpe ins Haus",
        intro: "Fünf Schritte von der Besichtigung bis zur fein eingestellten Anlage – danach bleiben wir mit Wartung und Kundendienst Ihr Ansprechpartner.",
        steps: [
          {
            title: "Besichtigung",
            text: "Wir prüfen Heizraum, Heizkörper, Aufstellort und Stromanschluss.",
            points: ["Heizkörper-Check", "Aufstellort"],
            image: img("ratgeber-waermepumpe-mit-heizkoerpern", "Heizkörper unter einem Fenster in einem hellen Wohnzimmer", "4:3"),
          },
          {
            title: "Auslegung",
            text: "Heizlastberechnung, Gerätewahl und Schallprüfung am Aufstellort – damit die Wärmepumpe passt und die Nachbarn nichts hören.",
            points: ["Heizlast raumweise", "Schallprüfung"],
            image: img("ratgeber-waermepumpe-lautstaerke-abstand", "Wärmepumpe im Garten eines Hauses in der Abenddämmerung", "4:3"),
          },
          {
            title: "Förderantrag",
            text: "Förderfähiges Angebot und Vertrag mit auflösender Bedingung; den Antrag bei der KfW stellen Sie mit unseren Unterlagen.",
            points: ["Bestätigung zum Antrag", "Vor Baubeginn"],
            image: img("foerderung", "Grundriss, Unterlagen und Taschenrechner auf einem Holztisch", "4:3"),
          },
          {
            title: "Einbau",
            text: "Fundament, Montage und Elektroanschluss – meist zwei bis fünf Arbeitstage.",
            points: ["Meist 2–5 Arbeitstage", "Elektro inklusive"],
            image: img("ratgeber-waermepumpe-stromverbrauch-stromtarif", "Geöffneter Zählerschrank neben der Inneneinheit einer Wärmepumpe", "4:3"),
          },
          {
            title: "Einregulierung",
            text: "Wir stellen die Heizkurve ein und justieren nach einigen Wochen Betrieb nach.",
            points: ["Heizkurve", "Nachjustieren"],
            image: img("ratgeber-waermepumpe-jaz-cop-erklaert", "Display an der Wand mit Verbrauchsdiagramm der Wärmepumpe", "4:3"),
          },
        ],
      },
      {
        type: "einwaende",
        heading: "Drei Vorbehalte gegen die Wärmepumpe – und was dahintersteckt",
        items: [
          {
            einwand: "Mit Heizkörpern funktioniert keine Wärmepumpe.",
            antwort: "Eine Fußbodenheizung ist keine Voraussetzung. Werden Ihre Räume an kalten Tagen mit {{f:wp-vorlauf}} Vorlauftemperatur oder weniger warm, arbeitet die Wärmepumpe auch mit Heizkörpern effizient; sonst tauschen wir gezielt einzelne.",
            link: { label: "Wärmepumpe mit Heizkörpern", href: "/ratgeber/waermepumpe/mit-heizkoerpern" },
          },
          {
            einwand: "Eine Wärmepumpe ist zu laut für die Nachbarn.",
            antwort: "Moderne Geräte sind leise. Entscheidend sind Aufstellort, Ausblasrichtung und Nachtmodus: Vor der Montage prüfen wir, dass am Nachbarfenster die Richtwerte der TA Lärm eingehalten werden.",
            link: { label: "Lautstärke und Abstand", href: "/ratgeber/waermepumpe/lautstaerke-abstand" },
          },
          {
            einwand: "Eine Wärmepumpe verbraucht zu viel Strom.",
            antwort: "Feldmessungen zeigen für Luft-Wasser-Wärmepumpen in Bestandsgebäuden Jahresarbeitszahlen von {{f:wp-jaz-bestand}}: Aus einer Kilowattstunde Strom werden rund drei Kilowattstunden Wärme. Was das für Ihr Haus bedeutet, zeigt der Kostenrechner.",
            link: { label: "Wärmepumpen-Kostenrechner", href: "/rechner/waermepumpe-kosten" },
          },
        ],
      },
      {
        type: "prose",
        heading: "Kosten und Förderung",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte für regenerative Heizungen im Einfamilienhaus, inklusive Montage",
            head: ["System", "Richtwert vor Förderung", "Förderung (KfW 458)"],
            rows: [
              ["Luft-Wasser-Wärmepumpe", "{{f:preis-waermepumpe}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"],
              ["Sole-Wasser-Wärmepumpe", "{{f:preis-erdwaermepumpe}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"],
              ["Pelletheizung", "{{f:preis-pellet}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"],
            ],
            note: "Zusammen höchstens {{f:beg-heizung-max-quote}} der förderfähigen Kosten. Details im Ratgeber [Wärmepumpe: Kosten](/ratgeber/waermepumpe/kosten) und mit dem [Wärmepumpen-Kostenrechner](/rechner/waermepumpe-kosten).",
          },
        ],
      },
      {
        type: "foerderBox",
        heading: "Wir begleiten Ihren Förderantrag",
        text: "Für Wärmepumpe, Pellets und Solarthermie erstellen wir das förderfähige Angebot, die Bestätigung zum Antrag und nach dem Einbau alle Nachweise.",
        programs: ["kfw-458"],
        primary: { label: "Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "anfrage",
        accent: "kupfer",
        heading: "Ihre Anfrage zum regenerativen Heizen",
        intro: "Drei kurze Angaben helfen uns bei der Vorbereitung – dann melden wir uns und vereinbaren die Besichtigung.",
        thema: "Regenerativ heizen",
        submit: "Besichtigung anfragen",
        fragen: [
          { id: "system", label: "Welches System interessiert Sie?", options: ["Luft-Wasser-Wärmepumpe", "Erdwärme", "Pellets", "Solarthermie", "Noch offen"], required: true },
          { id: "waermeverteilung", label: "Wie kommt die Wärme heute in die Räume?", options: ["Heizkörper", "Fußbodenheizung", "Beides", "Weiß ich nicht"] },
          { id: "photovoltaik", label: "Haben Sie eine Photovoltaikanlage?", options: ["Ja", "Nein", "Geplant"] },
        ],
        danach: ["Wir melden uns und klären Ihre ersten Fragen.", "Bei der Besichtigung prüfen wir Heizkörper, Aufstellort und Stromanschluss.", "Sie erhalten eine ehrliche Empfehlung mit Heizlastberechnung."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zum regenerativen Heizen",
        items: [
          { question: "Luft-Wasser oder Erdwärme?", answer: "Die Luft-Wasser-Wärmepumpe ist günstiger in der Anschaffung und braucht keine Bohrung. Erdwärme arbeitet effizienter, kostet aber mehr und braucht eine wasserrechtliche Erlaubnis. Bei hohem Wärmebedarf und passendem Grundstück kann sich Erdwärme lohnen." },
          { question: "Lohnt sich Photovoltaik zur Wärmepumpe?", answer: "Meist ja, vor allem für Warmwasser und die Übergangszeit. Im Winter deckt die PV-Anlage nur einen kleinen Teil. Wie viel Sie sparen, hängt von Anlagengröße, Speicher und Verbrauch ab." },
          { question: "Welche Förderung bekomme ich für eine Wärmepumpe?", answer: "Die KfW zahlt eine Grundförderung von {{f:beg-heizung-grund}} plus Boni für selbst nutzende Eigentümer, zusammen höchstens {{f:beg-heizung-max-quote}}. Wir erstellen die Unterlagen für Ihren Antrag." },
        ],
      },
      {
        type: "cta",
        heading: "Passt eine Wärmepumpe zu Ihrem Haus?",
        text: "Wir finden es bei einer Besichtigung heraus – mit Heizlastberechnung, ehrlicher Empfehlung und förderfähigem Angebot.",
        primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Kosten berechnen", href: "/rechner/waermepumpe-kosten" },
        image: img("news-waermepumpe-eco1", "Wärmepumpe an der Hauswand neben einem bepflanzten Beet", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Wärmepumpe: der große Ratgeber", href: "/ratgeber/waermepumpe", text: "Technik, Kosten und Eignung" },
          { label: "Wärmepumpe im Altbau", href: "/ratgeber/waermepumpe/altbau", text: "Wann es ohne Komplettsanierung klappt" },
          { label: "Pelletheizung", href: "/ratgeber/heizung/pelletheizung", text: "Heizen mit Holz" },
          { label: "Wärmepumpen-Kostenrechner", href: "/rechner/waermepumpe-kosten", text: "Ihr Haus durchrechnen" },
          { label: "Photovoltaik", href: "/leistungen/haustechnik/photovoltaik", text: "Solarstrom für die Wärmepumpe" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/heizung/foerderung-heizung",
    title: "Heizungsförderung beantragen mit Axtner | Axtner",
    description:
      "Axtner erstellt die Bestätigung zum Antrag, plant förderfähig und begleitet Sie bis zur Auszahlung. Aktuelle Fördersätze erklärt unser Förderratgeber.",
    navLabel: "Förderung Heizung",
    hero: {
      heading: "Förderung Heizung: Wir begleiten Ihren Antrag",
      text: "Ihre Heizungsförderung finden: Wir zeigen Ihnen, welche Zuschüsse für Ihre neue Heizung infrage kommen – und begleiten Sie sicher durch den Antrag.",
      image: img("foerderung-heizung", "Unterlagen und Taschenrechner auf einem Holztisch"),
      ctas: [{ label: "Förderberatung anfragen", href: "#anfrage" }],
      points: ["Programme und Voraussetzungen geprüft", "Antrag vor Beginn der Arbeiten", "Nachweise für die Auszahlung", "Auch BAFA-Zuschuss und Steuerbonus"],
    },
    answer: {
      question: "Wie beantrage ich die Förderung für eine neue Heizung?",
      text: "Den Zuschuss für Ihre neue Heizung beantragen Sie selbst bei der KfW, und zwar vor Beginn der Arbeiten. Alle Unterlagen dafür erstellen wir: förderfähiges Angebot, Vertrag mit auflösender Bedingung, Bestätigung zum Antrag und nach dem Einbau die Nachweise.",
      facts: [
        { value: "KfW 458", label: "Zuschuss für die neue Heizung – den Antrag stellen Sie, die Unterlagen kommen von uns" },
        { value: "{{f:beg-heizung-kosten-max}}", label: "förderfähige Kosten höchstens für die erste Wohneinheit" },
        { value: "Vor Baubeginn", label: "muss der Antrag gestellt sein" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Passende Möglichkeiten im Überblick",
        paragraphs: [
          "Hilfe beim Förderantrag für Ihre Heizung: Den Zuschuss beantragen Sie selbst bei der KfW, die Unterlagen dafür erstellen wir – ein förderfähiges Angebot, einen Vertrag mit auflösender Bedingung, die Bestätigung zum Antrag und nach dem Einbau alle Nachweise für die Auszahlung.",
          "Die Förderlandschaft ändert sich regelmäßig; zuletzt wurde die Heizungsförderung zum {{f:beg-reform-datum}} neu gefasst. Welche Programme es gibt und wie sie funktionieren, erklärt unser Überblick [Förderung für Heizung und Bad](/foerderung).",
        ],
      },
      {
        type: "features",
        heading: "Sicher durch die Antragstellung",
        intro: "Gemeinsam mehr aus der Förderung machen.",
        items: [
          { title: "Welche Förderung passt zu Ihrem Vorhaben?", text: "Wir prüfen Programme und Voraussetzungen.", icon: "euro", image: img("ratgeber-waermepumpe-kosten", "Beratungsgespräch am Esstisch mit einem Grundriss", "4:5") },
          { title: "So läuft Ihre Förderung ab", text: "Vertrag, Antrag vor Beginn der Arbeiten, Umsetzung, Nachweis.", icon: "check", image: img("foerderung", "Grundriss, Unterlagen und Taschenrechner auf einem Holztisch", "4:5") },
          { title: "Für diese Heizsysteme sind Förderungen möglich", text: "Wärmepumpe, Biomasse, Solarthermie und mehr.", icon: "leaf", image: img("regenerativ-heizen", "Haus mit Solardach und Wärmepumpe im Garten bei Abendlicht", "4:5") },
        ],
      },
      {
        type: "subsidy",
        heading: "Ihre mögliche Förderhöhe",
        items: [
          { value: "{{f:beg-heizung-grund}}", label: "Grundförderung" },
          { value: "{{f:beg-heizung-klimabonus}}", label: "Klimageschwindigkeitsbonus für selbst nutzende Eigentümer" },
          { value: "{{f:beg-heizung-einkommensbonus}}", label: "Einkommensbonus, gestaffelt" },
          { value: "{{f:beg-heizung-max-quote}}", label: "Förderung höchstens möglich" },
        ],
      },
      {
        type: "textImage",
        heading: "Wer kann Fördermittel beantragen?",
        paragraphs: [
          "Antragsberechtigt sind in der Regel Eigentümerinnen und Eigentümer von Wohngebäuden, Wohnungseigentümergemeinschaften und unter bestimmten Bedingungen auch Mieter. Die Boni erhalten nur Eigentümer, die das Haus selbst bewohnen.",
          "Die genauen Bedingungen prüfen wir gemeinsam – am besten, bevor Sie einen Vertrag unterschreiben.",
        ],
        image: img("ratgeber-waermepumpe-altbau", "Älteres Wohnhaus mit Fensterläden und Wärmepumpe im Garten", "4:3"),
        cta: { label: "Förderberatung anfragen", href: "#anfrage" },
      },
      {
        type: "einwaende",
        heading: "Warum viele den Förderantrag aufschieben",
        items: [
          {
            einwand: "Der Förderantrag ist mir zu kompliziert.",
            antwort: "Ihr Teil ist überschaubar: Vertrag unterschreiben, Antrag im KfW-Kundenportal stellen und nach dem Einbau den Nachweis einreichen. Angebot, Vertrag und alle Bestätigungen bereiten wir vor.",
          },
          {
            einwand: "Mit dem Antrag warte ich lieber, bis die Fördersätze klarer sind.",
            antwort: "Die Heizungsförderung wurde zum {{f:beg-reform-datum}} neu gefasst. Welche Sätze heute für Sie gelten und worauf Sie beim Zeitpunkt achten sollten, prüfen wir im Einzelfall.",
            link: { label: "Ihren Zuschuss berechnen", href: "/rechner/heizungsfoerderung" },
          },
        ],
      },
      {
        type: "prose",
        heading: "Was wir für Ihren Antrag übernehmen",
        nodes: [
          {
            type: "table",
            caption: "Aufgabenteilung beim Förderantrag (KfW 458)",
            head: ["Schritt", "Das machen Sie", "Das machen wir"],
            rows: [
              ["Angebot", "Vorhaben mit uns besprechen", "förderfähiges Angebot mit allen nötigen Positionen"],
              ["Vertrag", "Vertrag mit auflösender Bedingung unterschreiben", "Vertrag vorbereiten"],
              ["Antrag", "Antrag im KfW-Kundenportal stellen", "Bestätigung zum Antrag (BzA) erstellen"],
              ["Einbau", "Termin abstimmen", "Einbau, hydraulischer Abgleich, Inbetriebnahme"],
              ["Auszahlung", "Nachweis im Portal einreichen", "Bestätigung nach Durchführung (BnD) und Rechnung"],
            ],
            note: "Bezeichnungen der Bestätigungen nach dem bisherigen Verfahren der KfW [PRÜFEN: Verfahren nach der Neufassung 07/2026].",
          },
        ],
      },
      {
        type: "band",
        text: "Wie hoch ist Ihr Zuschuss? Der Förderrechner zeigt es Ihnen in wenigen Schritten.",
        link: { label: "Förderung berechnen", href: "/rechner/heizungsfoerderung" },
      },
      {
        type: "prose",
        heading: "Weitere Förderwege",
        tone: "stone",
        nodes: [
          { type: "p", text: "Neben dem Zuschuss für die Heizung selbst kommen oft weitere Programme infrage – etwa für den hydraulischen Abgleich, neue Heizkörper oder eine Energieberatung. Statt eines Zuschusses können Sie die Kosten auch über die Steuer geltend machen, aber nie beides für dieselbe Maßnahme." },
          { type: "programs", ids: ["bafa-heizungsoptimierung", "bafa-energieberatung", "steuer-35c"] },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "anfrage",
        accent: "kupfer",
        heading: "Ihre Förderung früh klären",
        intro: "Der Antrag muss vor Beginn der Arbeiten gestellt sein. Ein paar kurze Angaben genügen – dann melden wir uns bei Ihnen.",
        thema: "Förderung Heizung",
        submit: "Förderberatung anfragen",
        fragen: [
          { id: "vorhaben", label: "Was haben Sie vor?", options: ["Wärmepumpe", "Pelletheizung", "Solarthermie", "Hybridheizung", "Heizungsoptimierung", "Noch offen"], required: true },
          { id: "selbst-bewohnt", label: "Bewohnen Sie das Haus selbst?", options: ["Ja", "Nein, vermietet", "Teilweise"] },
          { id: "antrag", label: "Haben Sie schon einen Förderantrag gestellt?", options: ["Nein, noch nicht", "Ja", "Weiß ich nicht"] },
        ],
        danach: ["Wir klären mit Ihnen Vorhaben und Fördermöglichkeiten.", "Sie erhalten ein förderfähiges Angebot.", "Den Antrag stellen Sie mit unseren Unterlagen – vor Beginn der Arbeiten."],
      },
      {
        type: "faq",
        heading: "Antworten auf häufige Fragen",
        items: [
          { question: "Gibt es 2027 noch Heizungsförderungen?", answer: "Ja, klimafreundliche Heizungen werden weiterhin gefördert, für Wärmepumpe, Pellets und Solarthermie gibt es Zuschüsse der KfW." },
          { question: "Wird eine Wärmepumpe gefördert?", answer: "Ja, Wärmepumpen gehören zu den förderfähigen Heizsystemen. Zur Grundförderung von {{f:beg-heizung-grund}} kommen für selbst nutzende Eigentümer Boni hinzu." },
          { question: "Wie hoch ist die Förderung?", answer: "Sie setzt sich aus Grundförderung, Klimageschwindigkeitsbonus und Einkommensbonus zusammen, zusammen höchstens {{f:beg-heizung-max-quote}} der förderfähigen Kosten von bis zu {{f:beg-heizung-kosten-max}} für die erste Wohneinheit. Wir rechnen das für Sie konkret aus." },
          { question: "Wann muss ich die Förderung beantragen?", answer: "Nach Abschluss des Vertrags mit auflösender Bedingung und vor Beginn der Arbeiten. Deshalb sollten Sie frühzeitig mit uns sprechen." },
          { question: "Wird eine neue Gasheizung gefördert?", answer: "Nein. Gas- und Ölheizungen werden nicht gefördert. Bei einer Hybridheizung kann der Teil mit erneuerbarer Energie förderfähig sein – das prüfen wir im Einzelfall." },
        ],
      },
      {
        type: "cta",
        heading: "Wir begleiten Ihren Förderantrag",
        text: "Sprechen Sie uns früh an – dann planen wir förderfähig und Ihr Antrag ist gestellt, bevor die Arbeiten beginnen.",
        primary: { label: "Förderberatung anfragen", href: "/kontakt?betreff=F%C3%B6rderung%20Heizung" },
        secondary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        image: img("rechner-waermepumpe", "Wärmepumpe vor einem Haus mit Holzfassade im Abendlicht", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen und offizielle Quellen",
        items: [
          { label: "Heizungsförderung erklärt", href: "/foerderung/heizungsfoerderung", text: "Fördersätze, Boni und Beispiele" },
          { label: "Förderrechner Heizung", href: "/rechner/heizungsfoerderung", text: "Ihren Zuschuss berechnen" },
          { label: "BAFA-Einzelmaßnahmen", href: "/foerderung/bafa-einzelmassnahmen", text: "Zuschüsse für Optimierung und Dämmung" },
          { label: "Steuerbonus für die Sanierung", href: "/foerderung/steuerbonus-sanierung", text: "§ 35c und § 35a EStG" },
          { label: "BAFA: Merkblatt zur Antragstellung", href: "https://www.bafa.de/SharedDocs/Downloads/DE/Energie/beg_merkblatt_allgemein_antragstellung_neu.html", text: "Offizielle Hinweise des BAFA" },
          { label: "BAFA: Förderprogramm im Überblick", href: "https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/Foerderprogramm_im_Ueberblick/foerderprogramm_im_ueberblick_node.html", text: "Offizielle Übersicht des BAFA" },
          { label: "BAFA: Informationen für Antragstellende", href: "https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/Informationen_fuer_Antragstellende/informationen_fuer_antragstellende_node.html", text: "Offizielle Seite des BAFA" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/heizung/wartung-und-service",
    title: "Heizungswartung & Service im Unterallgäu | Axtner",
    description:
      "Regelmäßige Wartung für Gas, Öl, Pellets und Wärmepumpe: Termin online anfragen, Heizung effizient halten und im Störfall schnell Hilfe bekommen.",
    navLabel: "Wartung und Service",
    hero: {
      heading: "Wartung und Service für Ihre Heizung",
      text: "Regelmäßige Wartung spart Energie, verlängert die Lebensdauer und beugt Ausfällen vor.",
      image: img("wartung-service", "Techniker prüft eine Heizungsanlage"),
      ctas: [{ label: "Wartung anfragen", href: "#anfrage" }],
      points: ["Gas, Öl, Pellets und Wärmepumpe", "Prüfen, reinigen, einstellen", "Protokoll mit Empfehlungen", "Kundendienst bei Störungen"],
    },
    answer: {
      question: "Wie oft muss eine Heizung gewartet werden?",
      text: "Wir empfehlen eine Wartung einmal im Jahr, bei Wärmepumpen je nach Hersteller alle ein bis zwei Jahre. Das hält den Verbrauch niedrig, verlängert die Lebensdauer und beugt Ausfällen im Winter vor.",
      facts: [
        { value: "1× im Jahr", label: "empfohlen, bei Wärmepumpen je nach Hersteller alle ein bis zwei Jahre" },
        { value: "1–2 Stunden", label: "dauert die Wartung je nach Anlage, mit Protokoll" },
        { value: "§ 35a EStG", label: "Arbeitskosten als Handwerkerleistung absetzbar" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Damit Ihre Heizung läuft und läuft und läuft",
        paragraphs: [
          "Eine Heizungswartung einmal im Jahr – in Bad Wörishofen und im ganzen Unterallgäu – hält den Verbrauch niedrig, verlängert die Lebensdauer und beugt Ausfällen im Winter vor. Wir warten Gas-, Öl- und Pelletheizungen sowie Wärmepumpen im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren.",
          "Eine gut gewartete Heizung arbeitet effizienter und fällt seltener aus. Unser Kundendienst ist schnell bei Ihnen – auch wenn es einmal dringend ist.",
        ],
      },
      {
        type: "features",
        heading: "Heizungscheck",
        items: [
          { title: "So sparen Sie Energiekosten", text: "Optimal eingestellte Brenner und Pumpen senken den Verbrauch spürbar.", icon: "euro", image: img("rechner-heizkosten", "Warmes Wohnzimmer mit Heizkörper unter dem Fenster am Abend", "4:5") },
          { title: "Unser Heizungscheck für Sie", text: "Sicherheitsprüfung, Reinigung, Einstellung und Protokoll.", icon: "check", image: img("heizungsmodernisierung", "Aufgeräumter Technikraum mit Heizgerät, Rohrleitungen und Warmwasserspeicher", "4:5") },
          { title: "Schnelle Hilfe", text: "Im Störfall sind wir rasch für Sie da.", icon: "clock", image: img("ueber-uns-werkstatt", "Hände mit einem Pressgerät an einem Kupferrohr in der Werkstatt", "4:5") },
        ],
      },
      {
        type: "prose",
        heading: "Das gehört zur Wartung",
        nodes: [
          {
            type: "table",
            caption: "Wartungsumfang je Heizsystem",
            head: ["Heizsystem", "Typische Arbeiten"],
            rows: [
              ["Gas-Brennwert", "Brenner und Wärmetauscher reinigen, Abgaswerte messen und einstellen, Siphon und Kondensatablauf prüfen, Dichtheit, Sicherheitseinrichtungen"],
              ["Öl", "Brennerdüse und Filter tauschen, Brennraum reinigen, Abgasmessung, Tank- und Leitungssichtprüfung"],
              ["Pellets", "Brennraum und Wärmetauscher reinigen, Asche entsorgen, Zündung und Fördersystem prüfen, Lager kontrollieren"],
              ["Wärmepumpe", "Verdampfer und Kondensatablauf reinigen, Kältekreis auf Dichtheit prüfen, Heizkreisdruck, Filter, Regelung und Heizkurve"],
              ["alle Systeme", "Anlagendruck und Ausdehnungsgefäß, Sicherheitsventil, Pumpe, Protokoll mit Empfehlungen"],
            ],
          },
          { type: "p", text: "Was bei der Wartung genau passiert und was Sie selbst tun können, erklären die Ratgeber [Heizungswartung](/ratgeber/heizung/heizungswartung) und [Wärmepumpe warten](/ratgeber/waermepumpe/wartung)." },
        ],
      },
      {
        type: "ablauf",
        layout: "wechsel",
        accent: "kupfer",
        eyebrow: "Ablauf",
        heading: "So kommen Sie zu Ihrem Wartungstermin",
        intro: "Drei Schritte, und Ihre Heizung ist für die nächste Heizperiode gerüstet.",
        steps: [
          {
            title: "Anfrage senden",
            text: "Formular unten ausfüllen oder anrufen – mit Hersteller und Baujahr der Anlage.",
            points: ["Hersteller und Baujahr", "Gas, Öl, Pellets, Wärmepumpe"],
            image: img("rechner", "Grundriss, Taschenrechner und Kaffeetasse auf einem Holztisch", "4:3"),
          },
          {
            title: "Termin erhalten",
            text: "Wir schlagen Ihnen einen Termin vor, am besten außerhalb der Heizperiode.",
            points: ["Am besten Frühjahr oder Sommer", "Reparaturen vor dem Winter erledigt"],
            image: img("ratgeber-waermepumpe-mit-photovoltaik", "Einfamilienhaus mit Solardach und Wärmepumpe an einem Sommertag", "4:3"),
          },
          {
            title: "Wartung",
            text: "Je nach Anlage etwa ein bis zwei Stunden; Sie erhalten ein Protokoll mit Empfehlungen.",
            points: ["Prüfen, reinigen, einstellen", "Protokoll mit Empfehlungen"],
            image: img("ratgeber-waermepumpe-jaz-cop-erklaert", "Display an der Wand mit Verbrauchsdiagramm der Heizung", "4:3"),
          },
        ],
      },
      {
        type: "band",
        text: "Am besten im Frühjahr oder Sommer: Sichern Sie sich Ihren Wartungstermin vor der Heizperiode.",
        link: { label: "Wartung anfragen", href: "#anfrage" },
      },
      {
        type: "prose",
        heading: "Heizung ausgefallen?",
        nodes: [
          { type: "p", text: "Bevor Sie den Kundendienst rufen, lohnt sich ein kurzer Check – oft ist die Ursache schnell behoben:" },
          {
            type: "checklist",
            items: [
              "Ist die Heizung eingeschaltet und die Sicherung im Sicherungskasten in Ordnung?",
              "Zeigt das Display eine Fehlermeldung? Notieren Sie den Code.",
              "Ist der Wasserdruck im grünen Bereich (meist 1 bis 2 bar)?",
              "Ist bei Öl oder Pellets genug Brennstoff vorhanden?",
              "Ist bei der Wärmepumpe das Außengerät frei von Laub oder Schnee?",
            ],
          },
          { type: "p", text: "Hilft das nicht, rufen Sie uns an: [08247 5830](tel:+4982475830). Mehr Tipps im Ratgeber [Heizung ausgefallen: was tun](/ratgeber/heizung/heizung-stoerung-was-tun)." },
        ],
      },
      {
        type: "einwaende",
        heading: "Gründe, die Wartung zu verschieben – und warum sie selten tragen",
        items: [
          {
            einwand: "Meine Heizung läuft doch noch – Wartung brauche ich nicht.",
            antwort: "Bei der Wartung finden wir Verschleiß, bevor er im Winter zum Ausfall führt. Optimal eingestellte Brenner und Pumpen senken außerdem den Verbrauch, und die Anlage hält länger.",
          },
          {
            einwand: "Eine Wartung ist doch gar keine Pflicht.",
            antwort: "Eine allgemeine Wartungspflicht gibt es nicht, wohl aber Pflichten wie die Überprüfung durch den Schornsteinfeger. Viele Hersteller machen die regelmäßige Wartung jedoch zur Bedingung für ihre Garantie.",
            link: { label: "Wärmepumpe warten: Inspektion und Pflichten", href: "/ratgeber/waermepumpe/wartung" },
          },
          {
            einwand: "Meine Heizung hat ein anderer Betrieb eingebaut.",
            antwort: "Das ist kein Hindernis. Wir warten Heizungen gängiger Hersteller, auch wenn wir sie nicht eingebaut haben. Nennen Sie uns bei der Anfrage Hersteller und Baujahr.",
            link: { label: "Wartung anfragen", href: "#anfrage" },
          },
        ],
      },
      {
        type: "anfrage",
        accent: "kupfer",
        heading: "Wartung oder Service anfragen",
        intro: "Sagen Sie uns kurz, um welche Anlage es geht – dann melden wir uns mit einem Terminvorschlag. Bei einer Störung rufen Sie uns am besten direkt an.",
        thema: "Wartung und Service Heizung",
        submit: "Wartung anfragen",
        fragen: [
          { id: "heizsystem", label: "Welche Heizung haben Sie?", options: ["Gas", "Öl", "Pellets", "Wärmepumpe", "Sonstiges"], required: true },
          { id: "anliegen", label: "Worum geht es?", options: ["Jährliche Wartung", "Störung", "Erstwartung einer neuen Anlage"], required: true },
          { id: "baujahr", label: "Wie alt ist die Anlage ungefähr?", options: ["Unter 5 Jahre", "5–10 Jahre", "10–20 Jahre", "Über 20 Jahre", "Weiß ich nicht"] },
        ],
        danach: ["Wir melden uns und schlagen Ihnen einen Termin vor.", "Wir prüfen, reinigen und stellen Ihre Anlage ein.", "Sie erhalten ein Protokoll mit Empfehlungen."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Heizungswartung",
        items: [
          { question: "Wann ist der beste Zeitpunkt für die Wartung?", answer: "Im Frühjahr oder Sommer. Dann sind Termine leichter zu bekommen, und eventuelle Reparaturen sind vor der Heizperiode erledigt." },
          { question: "Was kostet eine Heizungswartung?", answer: "Als Richtwert für die jährliche Wartung gilt {{f:preis-wartung-heizung}}, zuzüglich Verschleißteile nach Aufwand." },
          { question: "Kann ich die Wartungskosten von der Steuer absetzen?", answer: "Ja, die Arbeitskosten zählen zu den Handwerkerleistungen nach § 35a EStG: {{f:steuer-35a}}. Sie erhalten dafür eine Rechnung mit ausgewiesenem Arbeitsanteil; bezahlen Sie per Überweisung." },
        ],
      },
      {
        type: "cta",
        heading: "Gut vorbereitet in den nächsten Winter",
        text: "Sichern Sie sich Ihren Wartungstermin am besten im Frühjahr oder Sommer – dann sind eventuelle Reparaturen vor der Heizperiode erledigt.",
        primary: { label: "Wartung anfragen", href: "#anfrage" },
        secondary: { label: "Heizung ausgefallen: was tun", href: "/ratgeber/heizung/heizung-stoerung-was-tun" },
        image: img("rechner-heizlast", "Beleuchtetes Einfamilienhaus im Winter vor verschneiten Bergen", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Heizungswartung", href: "/ratgeber/heizung/heizungswartung", text: "Was passiert, was es bringt" },
          { label: "Wärmepumpe warten", href: "/ratgeber/waermepumpe/wartung", text: "Inspektion und Pflichten" },
          { label: "Heizung ausgefallen: was tun", href: "/ratgeber/heizung/heizung-stoerung-was-tun", text: "Checkliste für den Ernstfall" },
          { label: "Neue Heizung: der große Ratgeber", href: "/ratgeber/heizung", text: "Wenn sich Reparaturen nicht mehr lohnen" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/heizung/heizen-mit-gas",
    title: "Gasheizung & Gas-Hybrid im Unterallgäu | Axtner",
    description:
      "Gas-Brennwert heute einbauen? Was das Heizungsgesetz verlangt, wann eine Hybridlösung sinnvoll ist und wie Axtner Ihre Gasheizung tauscht.",
    navLabel: "Heizen mit Gas",
    hero: {
      heading: "Heizen mit Gas: Brennwerttechnik und Hybrid",
      text: "Effizienter heizen, Umwelt schonen: Moderne Brennwerttechnik und Hybridlösungen holen das Maximum aus jedem Kubikmeter Gas.",
      image: img("heizen-mit-gas", "Gas-Brennwertkessel an einer Wand"),
      ctas: [{ label: "Gasheizung anfragen", href: "#anfrage" }],
    },
    answer: {
      text: "Eine neue Gasheizung darf wieder ohne Vorgabe zu erneuerbaren Energien eingebaut werden. Ob sie sich über 20 Jahre lohnt oder eine Wärmepumpe oder Hybridlösung günstiger ist, rechnen wir mit Ihnen offen durch.",
      facts: [
        { value: "1–3 Arbeitstage", label: "Einbau inklusive Abgasanlage" },
        { value: "Ab 2029", label: "müssen Gaslieferanten einen steigenden Bio-Anteil beimischen" },
        { value: "Über 20 Jahre", label: "rechnen wir Gas, Hybrid und Wärmepumpe für Ihr Haus offen gegeneinander" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Effizienter heizen, Umwelt schonen",
        paragraphs: [
          "Sie möchten im Allgäu eine Gasheizung einbauen? Das ist wieder ohne Vorgabe zu erneuerbaren Energien möglich: Mit dem {{f:gesetz-gmodg}} ist die 65-Prozent-Regel {{f:gesetz-65-regel}}. Dafür müssen Lieferanten ab 2029 einen steigenden Bio-Anteil beimischen, und die CO₂-Kosten auf Gas steigen.",
          "Wir bauen Gas-Brennwertgeräte und Gas-Hybridheizungen ein – und rechnen mit Ihnen offen durch, ob sich eine Gasheizung über 20 Jahre für Ihr Haus lohnt oder ob eine Wärmepumpe oder Hybridlösung günstiger ist.",
        ],
      },
      {
        type: "textImage",
        heading: "Ihr Fachbetrieb für Gasheizungen",
        subheading: "Ganz entspannt zur neuen Heizung",
        paragraphs: [
          "Ob Erdgas oder Flüssiggas: Wir planen und installieren Ihre Gasheizung fachgerecht und zeigen Ihnen, wie sie sich mit erneuerbaren Energien kombinieren lässt.",
        ],
        image: img("ueber-uns-werkstatt", "Hände mit einem Pressgerät an einem Kupferrohr in der Werkstatt", "4:3"),
      },
      {
        type: "textImage",
        heading: "Gas – auf den Kessel kommt es an",
        paragraphs: [
          "Moderne Brennwertkessel nutzen auch die Wärme im Abgas. Das senkt den Verbrauch deutlich gegenüber alten Kesseln.",
          "Damit der Brennwerteffekt wirklich eintritt, muss das Heizungswasser kühl genug zurückfließen. Ein hydraulischer Abgleich und eine passend eingestellte Heizkurve sind deshalb Teil jedes Einbaus.",
        ],
        image: img("heizung-zeitpunkt", "Alter Heizkessel mit Rohrleitungen in einem Kellerraum", "4:3"),
        reverse: true,
      },
      {
        type: "prose",
        heading: "Gas-Brennwert oder Gas-Hybrid?",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Gasheizung und Gas-Hybrid im Vergleich",
            head: ["", "Gas-Brennwert", "Gas-Hybrid (Wärmepumpe + Gas)"],
            rows: [
              ["Anschaffung", "{{f:preis-gas-brennwert}}", "{{f:preis-hybrid}}"],
              ["Betriebskosten", "abhängig vom Gaspreis inklusive CO₂-Kosten", "großer Teil über die Wärmepumpe, Gas nur an kalten Tagen"],
              ["Förderung", "keine", "für den Wärmepumpen-Teil möglich [PRÜFEN: Förderfähigkeit nach Neufassung 07/2026]"],
              ["Gut geeignet für", "Häuser, in denen eine Wärmepumpe absehbar nicht in Frage kommt", "Häuser mit hohem Wärmebedarf, die schrittweise saniert werden"],
            ],
          },
          { type: "p", text: "Welche Alternativen zur reinen Gasheizung es gibt, erklärt der Ratgeber [Alternativen zur Gasheizung](/ratgeber/heizung/gasheizung-alternativen); wie eine Hybridheizung arbeitet, steht unter [Hybridheizung](/ratgeber/heizung/hybridheizung) und in unserem Beitrag [Gas-Hybridheizung](/news/gas-hybridheizung)." },
        ],
      },
      {
        type: "band",
        text: "Brennwert oder Hybrid? Wir rechnen beides für Ihr Haus durch – inklusive Betriebskosten.",
        link: { label: "Vergleich anfragen", href: "#anfrage" },
      },
      {
        type: "steps",
        heading: "So tauschen wir Ihre Gasheizung",
        items: [
          { title: "Besichtigung", text: "Gerät, Abgasführung, Speicher und Gasanschluss prüfen." },
          { title: "Angebot", text: "Brennwert oder Hybrid – mit Vergleich der Kosten über die Nutzungsdauer." },
          { title: "Einbau", text: "Meist ein bis drei Arbeitstage inklusive Abgasanlage." },
          { title: "Abnahme", text: "Inbetriebnahme, Einstellung, Abnahme durch den Schornsteinfeger." },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "anfrage",
        accent: "kupfer",
        heading: "Ihre Anfrage zur Gasheizung",
        intro: "Zwei, drei Angaben genügen – dann melden wir uns und sehen uns Ihre Anlage an.",
        thema: "Heizen mit Gas",
        submit: "Gasheizung anfragen",
        fragen: [
          { id: "loesung", label: "Was kommt für Sie infrage?", options: ["Gas-Brennwert", "Gas-Hybrid", "Noch offen"], required: true },
          { id: "gasanschluss", label: "Welcher Gasanschluss ist vorhanden?", options: ["Erdgas", "Flüssiggas", "Kein Anschluss", "Weiß ich nicht"] },
          { id: "alter", label: "Wie alt ist Ihre jetzige Heizung?", options: ["Unter 10 Jahre", "10–20 Jahre", "Über 20 Jahre", "Weiß ich nicht"] },
        ],
        danach: ["Wir melden uns und besprechen Ihr Vorhaben.", "Wir prüfen Gerät, Abgasführung und Gasanschluss vor Ort.", "Sie erhalten ein Angebot mit Kostenvergleich über die Nutzungsdauer."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Gasheizung",
        items: [
          { question: "Darf ich 2027 noch eine neue Gasheizung einbauen?", answer: "Ja. Nach der Reform zum Gebäudemodernisierungsgesetz gilt die 65-Prozent-Vorgabe für neue Heizungen nicht mehr. Ab 2029 müssen Gaslieferanten einen steigenden Bio-Anteil beimischen, was den Gaspreis beeinflussen kann." },
          { question: "Lohnt sich eine Gasheizung noch?", answer: "Die Anschaffung ist günstig, die Betriebskosten hängen aber von Gas- und CO₂-Preis ab, die tendenziell steigen. Über 20 Jahre gerechnet ist eine Wärmepumpe oder Hybridheizung oft günstiger. Wir rechnen beides für Ihr Haus durch." },
          { question: "Kann ich meine Gasheizung später zur Hybridheizung erweitern?", answer: "Oft ja. Viele Brennwertgeräte lassen sich mit einer Wärmepumpe kombinieren, wenn Regelung und Hydraulik darauf vorbereitet sind. Sprechen Sie das beim Tausch an, dann planen wir die Anschlüsse mit." },
          { question: "Was ist mit Flüssiggas?", answer: "Flüssiggas eignet sich für Häuser ohne Gasanschluss. Es braucht einen Tank im Garten oder im Erdreich. Für Flüssiggas gelten dieselben Regeln wie für Erdgas." },
          { question: "Wird eine neue Gasheizung gefördert?", answer: "Nein. Gefördert werden nur Heizungen mit erneuerbaren Energien. Für Maßnahmen zur Optimierung, etwa den hydraulischen Abgleich, gibt es aber BAFA-Zuschüsse." },
        ],
      },
      {
        type: "cta",
        heading: "Gas, Hybrid oder Wärmepumpe?",
        text: "Wir sehen uns Ihre Anlage an und rechnen die Möglichkeiten für Ihr Haus offen gegeneinander – inklusive Betriebskosten.",
        primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Heizkosten vergleichen", href: "/rechner/heizkostenvergleich" },
        image: img("rechner-heizkosten", "Warmes Wohnzimmer mit Heizkörper unter dem Fenster am Abend", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Alternativen zur Gasheizung", href: "/ratgeber/heizung/gasheizung-alternativen", text: "Was es gibt, was es kostet" },
          { label: "Hybridheizung", href: "/ratgeber/heizung/hybridheizung", text: "Wärmepumpe und Gas kombiniert" },
          { label: "Heizungsgesetz: was gilt", href: "/ratgeber/heizung/heizungsgesetz-geg", text: "Die Reform 2026 im Detail" },
          { label: "Gas-Hybridheizung", href: "/news/gas-hybridheizung", text: "Beitrag aus unserem Magazin" },
        ],
      },
    ],
  },
];
