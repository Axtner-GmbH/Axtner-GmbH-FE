import type { ServicePage } from "@/lib/data/types";
import { img } from "../images";

/*
 * The three renewable heating systems, each with its own service page (they used to share "Regenerativ heizen", which
 * is now the overview that compares them and links here). Local service pages (Layer C): what Axtner does in its
 * service area; the nationwide explanations stay in the Ratgeber. Texts reuse the wording of the former shared page
 * and of the Heizung guide; every figure is a token from src/content/seed/facts.json ({{f:…}}), prices stay hidden
 * until Axtner supplies them. Search intents: "Wärmepumpe einbauen lassen", "Pelletheizung einbauen",
 * "Solarthermie Anlage" – each with a local modifier – so the three pages do not compete with each other or with
 * the Ratgeber (informational intent).
 */

const waermepumpe: ServicePage = {
  slug: "leistungen/heizung/waermepumpe",
  title: "Wärmepumpe einbauen lassen im Unterallgäu | Axtner",
  description:
    "Axtner plant und baut Ihre Wärmepumpe im Unterallgäu: Altbau-Check, raumweise Heizlast, leise Aufstellung, Förderantrag und Einregulierung aus einer Hand.",
  navLabel: "Wärmepumpe",
  hero: {
    heading: "Wärmepumpe vom Fachbetrieb: geplant, eingebaut, eingestellt",
    text: "Wir prüfen, ob eine Wärmepumpe zu Ihrem Haus passt, legen sie raumweise aus und stellen sie nach dem Einbau so ein, dass sie sparsam läuft.",
    image: img("waermepumpe", "Außeneinheit einer Luft-Wasser-Wärmepumpe auf einem Kiesbett vor einem Haus"),
    ctas: [
      { label: "Besichtigung anfragen", href: "#anfrage" },
      { label: "Kosten berechnen", href: "/rechner/waermepumpe-kosten" },
    ],
    points: ["Altbau-Check vor dem Angebot", "Heizlast raumweise berechnet", "Schallprüfung am Aufstellort", "Heizkurve nach Wochen nachjustiert"],
  },
  answer: {
    question: "Lohnt sich eine Wärmepumpe in meinem Haus?",
    text: "Häufig ja, auch im Altbau: Entscheidend ist nicht das Baujahr, sondern die Vorlauftemperatur, die Ihr Haus an kalten Tagen braucht. Oft reichen der Tausch einzelner Heizkörper und ein hydraulischer Abgleich. Das prüfen wir bei der Besichtigung, bevor Sie ein Angebot bekommen.",
    facts: [
      { value: "{{f:wp-vorlauf}}", label: "Vorlauftemperatur oder weniger: gut geeignet für eine Wärmepumpe" },
      { value: "{{f:wp-jaz-bestand}}", label: "Jahresarbeitszahl (JAZ) von Luft-Wasser-Wärmepumpen in Bestandsgebäuden (Feldmessungen)" },
      { value: "bis zu {{f:beg-heizung-max-quote}}", label: "Zuschuss der KfW für den Heizungstausch, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}}" },
    ],
  },
  blocks: [
    {
      type: "intro",
      heading: "Wärme aus der Umwelt, sauber eingebaut",
      paragraphs: [
        "Eine Wärmepumpe holt den größten Teil der Heizenergie aus Luft, Erdreich oder Grundwasser. Strom braucht sie nur für Verdichter, Pumpen und Regelung. Im Unterallgäu bauen wir vor allem Luft-Wasser-Wärmepumpen ein, bei passendem Grundstück auch Erdwärmepumpen.",
        "Ob eine Wärmepumpe in Ihrem Haus effizient arbeitet, hängt vor allem von der nötigen Vorlauftemperatur ab. Deshalb beginnt jede Planung bei uns mit einer Besichtigung und einer raumweisen Heizlastberechnung, auch und gerade im Altbau.",
      ],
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
        { type: "p", text: "Wann es ohne Komplettsanierung klappt, erklärt der Ratgeber [Wärmepumpe im Altbau](/ratgeber/waermepumpe/altbau). Ist die Wärmepumpe allein nicht die beste Lösung, planen wir eine [Pelletheizung](/leistungen/heizung/pelletheizung) oder eine Hybridheizung mit [Gas-Brennwert](/leistungen/heizung/heizen-mit-gas)." },
      ],
    },
    {
      type: "prose",
      heading: "Luft, Erde oder Grundwasser?",
      nodes: [
        { type: "p", text: "Wärmepumpen werden nach ihrer Wärmequelle benannt. Für die meisten Häuser in unserer Region läuft die Wahl auf Luft-Wasser oder Sole-Wasser (Erdwärme) hinaus." },
        {
          type: "table",
          caption: "Wärmepumpen-Arten für das Einfamilienhaus",
          head: ["Bauart", "Wärmequelle", "Effizienz im Bestand", "Was Sie brauchen"],
          rows: [
            ["[Luft-Wasser](/ratgeber/waermepumpe/luft-wasser)", "Außenluft", "gut; JAZ {{f:wp-jaz-bestand}}", "Platz für das Außengerät mit Abstand zu Nachbarn; meist genehmigungsfrei"],
            ["[Sole-Wasser (Erdwärme)](/ratgeber/waermepumpe/sole-wasser-erdwaerme)", "Erdreich über Sonde oder Kollektor", "sehr gut; JAZ {{f:wp-jaz-erdwaerme}}", "Bohrung oder große Kollektorfläche; wasserrechtliche Erlaubnis"],
            ["Wasser-Wasser", "Grundwasser über zwei Brunnen", "sehr gut, wenn Menge und Qualität passen", "Brunnenbohrung, Wasseranalyse und Genehmigung"],
          ],
          note: "Die Luft-Wasser-Wärmepumpe ist günstiger in der Anschaffung und braucht keine Bohrung. Erdwärme arbeitet effizienter, kostet aber mehr – bei hohem Wärmebedarf und passendem Grundstück kann sie sich lohnen.",
        },
      ],
    },
    {
      type: "textImage",
      heading: "Wärmepumpe kombiniert mit Photovoltaik",
      subheading: "Eigener Solarstrom für die Heizung",
      paragraphs: [
        "Mit eigenem Solarstrom betreiben Sie Ihre Wärmepumpe noch günstiger. Ein Speicher macht den Strom auch abends nutzbar.",
        "Im Sommer deckt die Photovoltaikanlage den Warmwasserbedarf oft vollständig. Im Winter liefert sie weniger – eine gute Regelung legt Warmwasser und Speicherladung deshalb gezielt in sonnige Stunden.",
      ],
      bullets: ["Abgestimmte Planung von Wärmepumpe, PV-Anlage und Speicher", "Regelung für möglichst hohen Eigenverbrauch"],
      image: img("waermepumpe-pv", "Haus mit Photovoltaikanlage und Wärmepumpe", "4:3"),
      cta: { label: "Photovoltaik vom Fachbetrieb", href: "/leistungen/haustechnik/photovoltaik" },
      reverse: true,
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
          text: "Förderfähiges Angebot und Vertrag mit auflösender oder aufschiebender Bedingung; den Antrag bei der KfW stellen Sie mit unseren Unterlagen.",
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
          caption: "Richtwerte für eine Wärmepumpe im Einfamilienhaus, inklusive Montage",
          head: ["System", "Richtwert vor Förderung", "Förderung (KfW 458)"],
          rows: [
            ["Luft-Wasser-Wärmepumpe", "{{f:preis-waermepumpe}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"],
            ["Sole-Wasser-Wärmepumpe", "{{f:preis-erdwaermepumpe}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"],
          ],
          note: "Zusammen in der Regel höchstens {{f:beg-heizung-max-quote}}, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}} der förderfähigen Kosten. Was den Preis bestimmt: Leistung, Aufstellort, Speicher und ein möglicher Heizkörpertausch. Details im Ratgeber [Wärmepumpe: Kosten](/ratgeber/waermepumpe/kosten) und mit dem [Wärmepumpen-Kostenrechner](/rechner/waermepumpe-kosten).",
        },
      ],
    },
    {
      type: "foerderBox",
      heading: "Wir begleiten Ihren Förderantrag",
      text: "Für Ihre Wärmepumpe erstellen wir das förderfähige Angebot, die Bestätigung zum Antrag und nach dem Einbau alle Nachweise.",
      programs: ["kfw-458"],
      primary: { label: "Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
    },
    { type: "prose", nodes: [{ type: "praxis", text: null }] },
    {
      type: "anfrage",
      accent: "kupfer",
      heading: "Ihre Anfrage zur Wärmepumpe",
      intro: "Drei kurze Angaben helfen uns bei der Vorbereitung – dann melden wir uns und vereinbaren die Besichtigung.",
      thema: "Wärmepumpe",
      submit: "Besichtigung anfragen",
      fragen: [
        { id: "bauart", label: "Welche Wärmepumpe interessiert Sie?", options: ["Luft-Wasser", "Erdwärme", "Noch offen"], required: true },
        { id: "waermeverteilung", label: "Wie kommt die Wärme heute in die Räume?", options: ["Heizkörper", "Fußbodenheizung", "Beides", "Weiß ich nicht"] },
        { id: "photovoltaik", label: "Haben Sie eine Photovoltaikanlage?", options: ["Ja", "Nein", "Geplant"] },
      ],
      danach: ["Wir melden uns und klären Ihre ersten Fragen.", "Bei der Besichtigung prüfen wir Heizkörper, Aufstellort und Stromanschluss.", "Sie erhalten eine ehrliche Empfehlung mit Heizlastberechnung."],
    },
    {
      type: "faq",
      heading: "Häufige Fragen zur Wärmepumpe",
      items: [
        { question: "Luft-Wasser oder Erdwärme?", answer: "Die Luft-Wasser-Wärmepumpe ist günstiger in der Anschaffung und braucht keine Bohrung. Erdwärme arbeitet effizienter, kostet aber mehr und braucht eine wasserrechtliche Erlaubnis. Bei hohem Wärmebedarf und passendem Grundstück kann sich Erdwärme lohnen." },
        { question: "Brauche ich für eine Wärmepumpe eine Fußbodenheizung?", answer: "Nein. Werden Ihre Räume an kalten Tagen mit {{f:wp-vorlauf}} Vorlauftemperatur oder weniger warm, arbeitet die Wärmepumpe auch mit Heizkörpern effizient. Wo das nicht reicht, tauschen wir gezielt einzelne Heizkörper." },
        { question: "Wie lange dauert der Einbau?", answer: "Der Einbau selbst dauert meist zwei bis fünf Arbeitstage. Davor liegen Besichtigung, Auslegung und Förderantrag; danach stellen wir die Heizkurve ein und justieren nach einigen Wochen nach." },
        { question: "Lohnt sich Photovoltaik zur Wärmepumpe?", answer: "Meist ja, vor allem für Warmwasser und die Übergangszeit. Im Winter deckt die PV-Anlage nur einen kleinen Teil. Wie viel Sie sparen, hängt von Anlagengröße, Speicher und Verbrauch ab." },
        { question: "Welche Förderung bekomme ich für eine Wärmepumpe?", answer: "Die KfW zahlt eine Grundförderung von {{f:beg-heizung-grund}} plus Boni für selbst nutzende Eigentümer, zusammen in der Regel höchstens {{f:beg-heizung-max-quote}}, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}}. Wir erstellen die Unterlagen für Ihren Antrag." },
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
        { label: "Was kostet eine Wärmepumpe?", href: "/ratgeber/waermepumpe/kosten", text: "Anschaffung, Einbau, Betrieb" },
        { label: "Wärmepumpe mit Photovoltaik", href: "/ratgeber/waermepumpe/mit-photovoltaik", text: "Solarstrom sinnvoll nutzen" },
        { label: "Wärmepumpen-Kostenrechner", href: "/rechner/waermepumpe-kosten", text: "Ihr Haus durchrechnen" },
      ],
    },
  ],
};

const pelletheizung: ServicePage = {
  slug: "leistungen/heizung/pelletheizung",
  title: "Pelletheizung einbauen lassen im Unterallgäu | Axtner",
  description:
    "Pelletheizung vom Fachbetrieb im Unterallgäu: Kessel, Lagerraum und Pufferspeicher geplant und eingebaut – auch als Kombikessel für Pellets und Scheitholz.",
  navLabel: "Pelletheizung",
  hero: {
    heading: "Pelletheizung: hohe Vorlauftemperaturen aus Holz",
    text: "Für Häuser, in denen eine Wärmepumpe nur mit großem Aufwand effizient wäre: Wir planen Kessel, Lager und Speicher und bauen alles aus einer Hand ein.",
    image: img("heizung-pellet-lager", "Pelletkessel mit Vorratsbehälter in einem trockenen Heizraum"),
    ctas: [
      { label: "Beratung anfragen", href: "#anfrage" },
      { label: "Heizkosten vergleichen", href: "/rechner/heizkostenvergleich" },
    ],
    points: ["Kessel, Lager und Puffer aus einer Hand", "Auch als Kombikessel für Scheitholz", "Förderfähig über die KfW", "Wartung durch unseren Kundendienst"],
  },
  answer: {
    question: "Für wen eignet sich eine Pelletheizung?",
    text: "Für Häuser, die an kalten Tagen hohe Vorlauftemperaturen brauchen – etwa unsanierte Altbauten mit kleinen Heizkörpern. Ein Pelletkessel erreicht diese Temperaturen problemlos. Dafür braucht er einen trockenen Lagerraum, eine regelmäßige Anlieferung und mehr Wartung als eine Wärmepumpe.",
    facts: [
      { value: "{{f:beg-heizung-grund}}", label: "Grundförderung der KfW für den Tausch gegen eine Pelletheizung, plus Boni" },
      { value: "bis zu {{f:beg-heizung-max-quote}}", label: "Zuschuss zusammen mit den Boni für selbst nutzende Eigentümer, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}}" },
    ],
  },
  blocks: [
    {
      type: "intro",
      heading: "Heizen mit Holz – mit moderner Technik",
      paragraphs: [
        "Pelletkessel verbrennen gepresste Holzreste und erreichen problemlos hohe Vorlauftemperaturen. Sie eignen sich deshalb auch für unsanierte Häuser mit kleinen Heizkörpern, in denen eine Wärmepumpe nur nach größeren Umbauten effizient arbeiten würde.",
        "Wir planen die ganze Anlage: Kessel, Austragung aus dem Lager, Pufferspeicher, Abgasführung und Regelung. Für Haushalte mit eigenem Holz bauen wir auch Kombikessel für Pellets und Scheitholz ein.",
      ],
    },
    {
      type: "prose",
      heading: "Was eine Pelletheizung braucht",
      tone: "stone",
      nodes: [
        { type: "p", text: "Bevor Sie sich für Pellets entscheiden, klären wir mit Ihnen vor Ort diese Punkte:" },
        {
          type: "checklist",
          items: [
            "Lagerraum: Gibt es einen trockenen Raum oder Platz für einen Gewebetank in der Nähe des Heizraums?",
            "Anlieferung: Kann der Lieferwagen nah genug heranfahren, damit die Pellets eingeblasen werden können?",
            "Abgas: Ist ein geeigneter Schornstein vorhanden, oder muss er angepasst werden?",
            "Pufferspeicher: Wo kann der Speicher stehen, der den Kessel gleichmäßig laufen lässt?",
            "Wartung: Ein Pelletkessel braucht jährlich Pflege – das übernimmt unser Kundendienst.",
          ],
        },
        { type: "p", text: "Ob Pellets, eine [Wärmepumpe](/leistungen/heizung/waermepumpe) oder eine Kombination das Richtige für Ihr Haus sind, zeigt der Vergleich im Ratgeber [Heizungsarten im Vergleich](/ratgeber/heizung#vergleich)." },
      ],
    },
    {
      type: "photoCards",
      heading: "Pellets, Scheitholz oder beides",
      intro: "Je nachdem, ob Sie eigenes Holz haben und wie bequem die Heizung sein soll, planen wir einen dieser Kessel.",
      items: [
        {
          title: "Pelletkessel",
          text: "Vollautomatisch: Die Pellets kommen über eine Austragung aus dem Lager, der Kessel zündet und regelt sich selbst.",
          image: img("news-froeling", "Holzscheite und Pellets neben einem modernen Heizkessel", "4:3"),
        },
        {
          title: "Kombikessel für Pellets und Scheitholz",
          text: "Eine Option für Haushalte mit eigenem Holz: Sie heizen mit Scheitholz, wenn Sie möchten, und der Kessel wechselt automatisch auf Pellets, wenn das Holz abgebrannt ist.",
          image: img("heizung-scheitholz-kessel", "Gestapeltes Scheitholz vor einem Holzschuppen im Garten", "4:3"),
          href: "/news/froeling-die-kombiheizung-fuer-pellets-und-holz",
        },
        {
          title: "Pellets und Solarthermie",
          text: "Im Sommer übernimmt die Sonne das Warmwasser, der Kessel kann pausieren. Das spart Brennstoff und schont die Anlage.",
          image: img("heizung-solarthermie-detail", "Solarkollektoren auf einem Ziegeldach in der Nahaufnahme", "4:3"),
          href: "/leistungen/heizung/solarthermie",
        },
      ],
    },
    {
      type: "ablauf",
      accent: "kupfer",
      eyebrow: "Ablauf",
      heading: "So kommt Ihre Pelletheizung ins Haus",
      intro: "Von der Besichtigung bis zur ersten Befüllung des Lagers – danach bleiben wir mit Wartung und Kundendienst Ihr Ansprechpartner.",
      steps: [
        {
          title: "Besichtigung",
          text: "Wir sehen uns Heizraum, möglichen Lagerraum, Zufahrt und Schornstein an.",
          points: ["Lagerraum", "Schornstein"],
          image: img("heizung-zeitpunkt", "Alter Heizkessel mit Rohrleitungen in einem Kellerraum", "4:3"),
        },
        {
          title: "Auslegung",
          text: "Heizlastberechnung, Kesselgröße, Lager und Pufferspeicher – passend zu Ihrem Verbrauch.",
          points: ["Heizlast raumweise", "Lager und Puffer"],
          image: img("rechner-heizlast", "Gedämmtes Einfamilienhaus im Winter mit warm erleuchteten Fenstern", "4:3"),
        },
        {
          title: "Förderantrag",
          text: "Förderfähiges Angebot und Vertrag mit auflösender oder aufschiebender Bedingung; den Antrag bei der KfW stellen Sie mit unseren Unterlagen.",
          points: ["Bestätigung zum Antrag", "Vor Baubeginn"],
          image: img("foerderung-heizung", "Neu installierte Wärmepumpen-Inneneinheit im Technikraum, daneben ein Ordner mit Unterlagen für den Förderantrag", "4:3"),
        },
        {
          title: "Einbau und Inbetriebnahme",
          text: "Ausbau der alten Anlage, Montage von Kessel, Austragung und Speicher, Anpassung der Abgasführung und erste Inbetriebnahme.",
          points: ["Alles aus einer Hand", "Einweisung"],
          image: img("heizung-pellet-lager", "Pelletkessel mit Vorratsbehälter in einem trockenen Heizraum", "4:3"),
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
          caption: "Richtwert für eine Pelletheizung im Einfamilienhaus, inklusive Montage",
          head: ["System", "Richtwert vor Förderung", "Förderung (KfW 458)"],
          rows: [["Pelletheizung", "{{f:preis-pellet}}", "Grundförderung {{f:beg-heizung-grund}} plus Boni"]],
          note: "Zusammen in der Regel höchstens {{f:beg-heizung-max-quote}}, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}} der förderfähigen Kosten. Was den Preis bestimmt: Lagerraum, Austragung, Pufferspeicher und Schornstein. Über die Nutzungsdauer gerechnet vergleicht der [Heizkostenvergleich](/rechner/heizkostenvergleich) die Systeme.",
        },
      ],
    },
    {
      type: "foerderBox",
      heading: "Wir begleiten Ihren Förderantrag",
      text: "Für Ihre Pelletheizung erstellen wir das förderfähige Angebot, die Bestätigung zum Antrag und nach dem Einbau alle Nachweise.",
      programs: ["kfw-458"],
      primary: { label: "Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
    },
    {
      type: "brands",
      heading: "Diesen Hersteller bauen wir ein",
      brands: [{ name: "Fröling", url: "https://www.froeling.com/at.html" }],
    },
    { type: "prose", nodes: [{ type: "praxis", text: null }] },
    {
      type: "anfrage",
      accent: "kupfer",
      heading: "Ihre Anfrage zur Pelletheizung",
      intro: "Drei kurze Angaben helfen uns bei der Vorbereitung – dann melden wir uns und vereinbaren die Besichtigung.",
      thema: "Pelletheizung",
      submit: "Besichtigung anfragen",
      fragen: [
        { id: "kessel", label: "Welcher Kessel interessiert Sie?", options: ["Pellets", "Pellets und Scheitholz", "Noch offen"], required: true },
        { id: "lager", label: "Gibt es einen möglichen Lagerraum?", options: ["Ja", "Nein", "Weiß ich nicht"] },
        { id: "heizung-heute", label: "Womit heizen Sie heute?", options: ["Öl", "Gas", "Holz", "Anderes"] },
      ],
      danach: ["Wir melden uns und klären Ihre ersten Fragen.", "Bei der Besichtigung prüfen wir Heizraum, Lager, Zufahrt und Schornstein.", "Sie erhalten eine ehrliche Empfehlung mit Heizlastberechnung."],
    },
    {
      type: "faq",
      heading: "Häufige Fragen zur Pelletheizung",
      items: [
        { question: "Pelletheizung oder Wärmepumpe?", answer: "Braucht Ihr Haus an kalten Tagen hohe Vorlauftemperaturen, ist die Pelletheizung oft die einfachere Lösung. Kommt es mit {{f:wp-vorlauf}} oder weniger aus, arbeitet meist eine Wärmepumpe günstiger und braucht kein Brennstofflager. Wir prüfen beides bei der Besichtigung." },
        { question: "Wie viel Platz braucht das Pelletlager?", answer: "Das hängt von Ihrem Jahresverbrauch und davon ab, wie oft Sie liefern lassen möchten. Wir legen das Lager bei der Planung passend aus – als Lagerraum oder als Gewebetank." },
        { question: "Wie oft muss eine Pelletheizung gewartet werden?", answer: "Ein Pelletkessel braucht mehr Pflege als eine Wärmepumpe. Wir empfehlen eine jährliche Wartung; Asche leeren Sie je nach Modell selbst zwischendurch." },
        { question: "Wird eine Pelletheizung gefördert?", answer: "Ja. Die KfW zahlt eine Grundförderung von {{f:beg-heizung-grund}} plus Boni für selbst nutzende Eigentümer, zusammen in der Regel höchstens {{f:beg-heizung-max-quote}}, bei niedrigem Haushaltseinkommen bis zu {{f:beg-heizung-max-quote-niedrig}}. Wir erstellen die Unterlagen für Ihren Antrag." },
      ],
    },
    {
      type: "cta",
      heading: "Ist eine Pelletheizung das Richtige für Ihr Haus?",
      text: "Wir sehen uns Heizraum, Lager und Schornstein an und sagen Ihnen ehrlich, ob Pellets oder eine Wärmepumpe besser passen.",
      primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
      secondary: { label: "Heizkosten vergleichen", href: "/rechner/heizkostenvergleich" },
      image: img("heizung-scheitholz-kessel", "Gestapeltes Scheitholz vor einem Holzschuppen im Garten", "4:3"),
    },
    {
      type: "related",
      heading: "Weiterlesen",
      items: [
        { label: "Heizungsarten im Vergleich", href: "/ratgeber/heizung", text: "Stärken und Grenzen der Systeme" },
        { label: "Wärmepumpe", href: "/leistungen/heizung/waermepumpe", text: "Die Alternative ohne Brennstoff" },
        { label: "Solarthermie", href: "/leistungen/heizung/solarthermie", text: "Sonnenwärme als Ergänzung" },
        { label: "Kombiheizung für Pellets und Holz", href: "/news/froeling-die-kombiheizung-fuer-pellets-und-holz", text: "Aus unseren News" },
        { label: "Heizkostenvergleich", href: "/rechner/heizkostenvergleich", text: "Systeme über die Nutzungsdauer vergleichen" },
      ],
    },
  ],
};

const solarthermie: ServicePage = {
  slug: "leistungen/heizung/solarthermie",
  title: "Solarthermie für Warmwasser und Heizung | Axtner",
  description:
    "Solarthermie vom Fachbetrieb im Unterallgäu: Kollektoren und Speicher für Warmwasser und Heizungsunterstützung, kombiniert mit Pellets, Gas oder Wärmepumpe.",
  navLabel: "Solarthermie",
  hero: {
    heading: "Solarthermie: Sonnenwärme für Warmwasser und Heizung",
    text: "Kollektoren auf dem Dach wandeln Sonnenlicht in Wärme. Wir planen die Anlage passend zu Ihrer Heizung und binden sie sauber an Speicher und Regelung an.",
    image: img("heizung-solarthermie-detail", "Solarkollektoren auf einem Ziegeldach in der Nahaufnahme"),
    ctas: [{ label: "Beratung anfragen", href: "#anfrage" }],
    points: ["Für Warmwasser oder Heizungsunterstützung", "Passend zu Pellets, Gas oder Wärmepumpe", "Speicher und Regelung aus einer Hand", "Förderfähig über die KfW"],
  },
  answer: {
    question: "Was bringt eine Solarthermie-Anlage?",
    text: "Kostenlose Wärme vom Dach: Im Sommer deckt sie einen großen Teil des Warmwassers, im Winter liefert sie wenig. Solarthermie ist deshalb eine Ergänzung zu Ihrer Heizung, kein Ersatz – meist kombiniert mit Pellets oder Gas-Brennwert.",
    facts: [
      { value: "{{f:beg-heizung-grund}}", label: "Grundförderung der KfW für solarthermische Anlagen, plus Boni" },
    ],
  },
  blocks: [
    {
      type: "intro",
      heading: "Wärme von der Sonne – als Teil Ihrer Heizung",
      paragraphs: [
        "Solarkollektoren erwärmen eine Flüssigkeit, die die Wärme über einen Wärmetauscher an den Speicher im Keller abgibt. Von dort kommt sie als Warmwasser an Ihre Hähne oder, bei größeren Anlagen, auch in die Heizung.",
        "Weil die Sonne im Winter wenig liefert, planen wir Solarthermie immer zusammen mit dem Wärmeerzeuger: einem Pelletkessel, einer Gas-Brennwertheizung oder einer Wärmepumpe. Die Regelung sorgt dafür, dass zuerst die Sonnenwärme genutzt wird.",
      ],
    },
    {
      type: "prose",
      heading: "Warmwasser oder auch Heizung?",
      nodes: [
        { type: "p", text: "Solarthermie-Anlagen gibt es in zwei Größen. Welche zu Ihnen passt, hängt von Dachfläche, Speicherplatz und Ihrer Heizung ab." },
        {
          type: "table",
          caption: "Zwei Arten von Solarthermie-Anlagen",
          head: ["Anlage", "Wofür", "Was Sie brauchen"],
          rows: [
            ["Für Warmwasser", "Erwärmt das Trinkwasser; im Sommer oft ohne Zutun der Heizung", "Kleinere Kollektorfläche und ein Solarspeicher"],
            ["Mit Heizungsunterstützung", "Zusätzlich Wärme für die Heizung in der Übergangszeit", "Größere Kollektorfläche und ein Kombi- oder Pufferspeicher"],
          ],
        },
        { type: "p", text: "Mit einer Wärmepumpe ist oft [Photovoltaik](/leistungen/haustechnik/photovoltaik) die bessere Ergänzung: Der Solarstrom treibt die Wärmepumpe und den Haushalt an. Wir beraten Sie, welche Lösung für Ihr Dach mehr bringt." },
      ],
    },
    {
      type: "prose",
      heading: "Das prüfen wir vor dem Angebot",
      tone: "stone",
      nodes: [
        {
          type: "checklist",
          items: [
            "Dach: Ausrichtung, Neigung und freie Fläche ohne Verschattung.",
            "Speicher: Ist der vorhandene Speicher solartauglich, oder braucht es einen neuen?",
            "Heizung: Wie lässt sich die Anlage an Ihren Kessel oder Ihre Wärmepumpe anbinden?",
            "Leitungsweg: Wie kommen die Solarleitungen vom Dach in den Heizraum?",
          ],
        },
      ],
    },
    {
      type: "ablauf",
      accent: "kupfer",
      eyebrow: "Ablauf",
      heading: "So kommt die Sonnenwärme ins Haus",
      intro: "Von der Dachbesichtigung bis zur eingestellten Regelung – alles aus einer Hand.",
      steps: [
        {
          title: "Besichtigung",
          text: "Wir prüfen Dach, Speicherplatz, Leitungsweg und Ihre Heizung.",
          points: ["Dachfläche", "Speicher"],
          image: img("solarthermie", "Solarkollektoren auf dem Ziegeldach eines Allgäuer Hauses", "4:3"),
        },
        {
          title: "Planung",
          text: "Kollektorfläche und Speichergröße passend zu Ihrem Warmwasserbedarf und Ihrer Heizung.",
          points: ["Kollektorfläche", "Speichergröße"],
          image: img("ratgeber-heizung", "Moderner Heizraum mit Speicher und Rohrleitungen", "4:3"),
        },
        {
          title: "Förderantrag",
          text: "Förderfähiges Angebot und Vertrag mit auflösender oder aufschiebender Bedingung; den Antrag bei der KfW stellen Sie mit unseren Unterlagen.",
          points: ["Bestätigung zum Antrag", "Vor Baubeginn"],
          image: img("ueber-uns-foerderung", "Angebot und Antragsunterlagen in einem Ordner auf einem Schreibtisch im Büro", "4:3"),
        },
        {
          title: "Montage und Inbetriebnahme",
          text: "Kollektoren aufs Dach, Leitungen in den Heizraum, Speicher und Regelung anschließen, Anlage befüllen und einstellen.",
          points: ["Dach und Heizraum", "Regelung eingestellt"],
          image: img("heizungsmodernisierung", "Aufgeräumter Technikraum mit Heizgerät, Rohrleitungen und Warmwasserspeicher", "4:3"),
        },
      ],
    },
    {
      type: "foerderBox",
      heading: "Wir begleiten Ihren Förderantrag",
      text: "Für Ihre Solarthermie-Anlage erstellen wir das förderfähige Angebot, die Bestätigung zum Antrag und nach dem Einbau alle Nachweise.",
      programs: ["kfw-458"],
      primary: { label: "Förderung Heizung", href: "/leistungen/heizung/foerderung-heizung" },
    },
    { type: "prose", nodes: [{ type: "praxis", text: null }] },
    {
      type: "anfrage",
      accent: "kupfer",
      heading: "Ihre Anfrage zur Solarthermie",
      intro: "Drei kurze Angaben helfen uns bei der Vorbereitung – dann melden wir uns und vereinbaren die Besichtigung.",
      thema: "Solarthermie",
      submit: "Besichtigung anfragen",
      fragen: [
        { id: "zweck", label: "Wofür soll die Anlage Wärme liefern?", options: ["Warmwasser", "Warmwasser und Heizung", "Noch offen"], required: true },
        { id: "heizung-heute", label: "Womit heizen Sie heute?", options: ["Gas", "Öl", "Pellets", "Wärmepumpe", "Anderes"] },
        { id: "dach", label: "Wohin zeigt Ihr Dach?", options: ["Süden", "Osten oder Westen", "Weiß ich nicht"] },
      ],
      danach: ["Wir melden uns und klären Ihre ersten Fragen.", "Bei der Besichtigung prüfen wir Dach, Speicher und Heizung.", "Sie erhalten eine ehrliche Empfehlung, ob Solarthermie oder Photovoltaik mehr bringt."],
    },
    {
      type: "faq",
      heading: "Häufige Fragen zur Solarthermie",
      items: [
        { question: "Solarthermie oder Photovoltaik?", answer: "Solarthermie erzeugt Wärme, Photovoltaik Strom. Heizen Sie mit Pellets oder Gas, ergänzt Solarthermie die Heizung direkt. Mit einer Wärmepumpe ist Photovoltaik oft die bessere Wahl, weil der Solarstrom die Wärmepumpe und den Haushalt versorgt." },
        { question: "Kann Solarthermie allein mein Haus heizen?", answer: "Nein. Im Winter liefert die Sonne zu wenig Wärme. Solarthermie ergänzt immer einen Wärmeerzeuger wie Pellets, Gas-Brennwert oder eine Wärmepumpe." },
        { question: "Kann ich Solarthermie an meine bestehende Heizung anschließen?", answer: "Oft ja. Ob Ihr Speicher solartauglich ist oder getauscht werden muss und wie sich die Regelung anbinden lässt, prüfen wir bei der Besichtigung." },
        { question: "Wird Solarthermie gefördert?", answer: "Ja, über die Heizungsförderung der KfW mit einer Grundförderung von {{f:beg-heizung-grund}} plus Boni. Wir erstellen die Unterlagen für Ihren Antrag." },
      ],
    },
    {
      type: "cta",
      heading: "Lohnt sich Solarthermie auf Ihrem Dach?",
      text: "Wir sehen uns Dach, Speicher und Heizung an und sagen Ihnen, ob Solarthermie oder Photovoltaik mehr bringt.",
      primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
      secondary: { label: "Photovoltaik ansehen", href: "/leistungen/haustechnik/photovoltaik" },
      image: img("solarthermie", "Solarkollektoren auf dem Ziegeldach eines Allgäuer Hauses", "4:3"),
    },
    {
      type: "related",
      heading: "Weiterlesen",
      items: [
        { label: "Heizungsarten im Vergleich", href: "/ratgeber/heizung", text: "Stärken und Grenzen der Systeme" },
        { label: "Pelletheizung", href: "/leistungen/heizung/pelletheizung", text: "Gut kombinierbar mit Solarthermie" },
        { label: "Wärmepumpe", href: "/leistungen/heizung/waermepumpe", text: "Heizen mit Umweltwärme" },
        { label: "Photovoltaik", href: "/leistungen/haustechnik/photovoltaik", text: "Solarstrom vom eigenen Dach" },
      ],
    },
  ],
};

export const erneuerbarPages: ServicePage[] = [waermepumpe, pelletheizung, solarthermie];
