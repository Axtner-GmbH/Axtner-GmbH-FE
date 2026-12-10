import type { ServicePage } from "@/lib/data/types";
import { img } from "../images";

/*
 * Leistungen hub, Haustechnik and Lüftung/Klima pages. Original headings from the audit (chapter 7) are kept;
 * wave 1 expands every page to the brief's structure. Titles, descriptions and H1 from docs/seo/keyword-map.csv.
 * Prices and legal values are tokens from src/content/seed/facts.json ({{f:…}}).
 */

export const haustechnikPages: ServicePage[] = [
  {
    slug: "leistungen",
    title: "Leistungen: Heizung, Bad & Haustechnik | Axtner",
    description:
      "Heizungsmodernisierung, Badsanierung, Trinkwasser, Photovoltaik und Klima aus einer Hand – Axtner GmbH, Ihr SHK-Fachbetrieb im Unterallgäu seit 1975.",
    navLabel: "Leistungen",
    hero: {
      eyebrow: "Leistungen",
      heading: "Unsere Leistungen für Heizung, Bad und Haustechnik",
      text: "Bad, Heizung und Haustechnik – seit 1975 aus einer Hand, geplant und gebaut von einem Fachbetrieb aus Bad Wörishofen.",
      image: img("leistungen-hero", "Fachbetrieb-Werkstatt mit Werkzeug und Rohrsystemen"),
      ctas: [{ label: "Beratung anfragen", href: "/kontakt" }],
    },
    blocks: [
      {
        type: "intro",
        heading: "Ein Fachbetrieb für alles, was im Haus fließt, wärmt und lüftet",
        paragraphs: [
          "Axtner ist ein SHK-Fachbetrieb aus Bad Wörishofen: Wir planen, bauen und warten Heizungen, Bäder, Trinkwasser- und Lüftungsanlagen sowie Photovoltaik. Vor Ort sind wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren für Sie da.",
          "Weil wir alle Gewerke der Haustechnik kennen, denken wir sie zusammen: Die neue Wärmepumpe wird mit der Photovoltaik geplant, die Badsanierung mit Leitungen und Lüftung.",
        ],
      },
      {
        type: "tiles",
        heading: "Unsere Leistungsbereiche",
        items: [
          { title: "Bad", text: "Modernisierung, barrierefreie Bäder und Inspiration.", href: "/leistungen/bad", image: img("leistungen-bad", "Helles, modernes Badezimmer mit bodengleicher Dusche und Holzwaschtisch", "4:3") },
          { title: "Heizung", text: "Wärmepumpe, Hybrid, Gas, Förderung und Service.", href: "/leistungen/heizung", image: img("leistungen-heizung", "Moderne Wärmepumpe vor einem Einfamilienhaus", "4:3") },
          { title: "Haustechnik", text: "Trinkwasser, Gebäudemanagement und Photovoltaik.", href: "/leistungen/haustechnik", image: img("leistungen-haustechnik", "Moderne Haustechnik mit Rohrleitungen und Verteilern", "4:3") },
          { title: "Lüftung, Klima- und Kältetechnik", text: "Optimales Raumklima zu jeder Jahreszeit.", href: "/leistungen/lueftung-klima-und-kaeltetechnik", image: img("leistungen-lueftung", "Wandklimagerät in einem hellen Wohnzimmer", "4:3") },
        ],
      },
      {
        type: "prose",
        heading: "Wo wir für Sie arbeiten",
        nodes: [
          { type: "p", text: "Einbau, Wartung und Kundendienst übernehmen wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – etwa 50 Kilometer rund um Bad Wörishofen. Kurze Wege heißen schnelle Termine und schnelle Hilfe, wenn es einmal klemmt." },
          { type: "p", text: "Außerhalb dieses Gebiets helfen wir Ihnen mit Online-Badplanung, Videoberatung und unseren [Ratgebern](/ratgeber) weiter. Den [3D-Planer](/leistungen/planungshilfen/3d-planer) können Sie überall in Deutschland kostenlos nutzen." },
        ],
      },
      {
        type: "steps",
        heading: "So arbeiten wir",
        items: [
          { title: "Zuhören", text: "Wir lernen Ihr Haus und Ihre Wünsche kennen – vor Ort oder per Video." },
          { title: "Planen", text: "Sie erhalten eine nachvollziehbare Empfehlung und ein transparentes Angebot." },
          { title: "Umsetzen", text: "Ein Ansprechpartner koordiniert alle Gewerke bis zur Übergabe." },
          { title: "Betreuen", text: "Wartung und Kundendienst auch in den Jahren danach." },
        ],
      },
      { type: "planningTools", heading: "Planungshilfen für Ihr Projekt" },
      {
        type: "related",
        heading: "Wissen für Ihr Projekt",
        items: [
          { label: "Ratgeber für Heizung, Bad und Haustechnik", href: "/ratgeber", text: "Alle Themen im Überblick" },
          { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "Zuschüsse, Kredite und Steuerbonus" },
          { label: "Wärmepumpe: der große Ratgeber", href: "/ratgeber/waermepumpe", text: "Technik, Kosten und Eignung" },
          { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/haustechnik",
    title: "Haustechnik im Unterallgäu: Wasser & Energie | Axtner",
    description:
      "Trinkwasserinstallation, Enthärtung, Photovoltaik und Gebäudetechnik: Axtner sorgt im Unterallgäu dafür, dass die Technik in Ihrem Haus zuverlässig läuft.",
    navLabel: "Haustechnik",
    hero: {
      heading: "Haustechnik: Wasser, Strom und Steuerung",
      text: "Die passende Haustechnik entwickeln wir gemeinsam: sauberes Wasser, zuverlässige Anlagen und eigener Solarstrom – für Neubau, Modernisierung und Sanierung.",
      image: img("leistungen-haustechnik", "Moderne Haustechnik mit Rohrleitungen und Verteilern"),
      ctas: [{ label: "Beratung anfragen", href: "#anfrage" }],
      points: ["Ein Betrieb für Wasser, Strom und Wärme", "Planung, Einbau und Wartung", "Abgestimmt mit Heizung und Bad", "Auch für Wohnanlagen und Gewerbe"],
    },
    answer: {
      question: "Was gehört alles zur Haustechnik?",
      text: "Zur Haustechnik gehören alle Anlagen, die Ihr Haus mit Wasser, Wärme, Luft und Strom versorgen: Heizung, Trinkwasser- und Abwasserinstallation, Warmwasser, Lüftung, Photovoltaik und die Regelung dieser Anlagen. Axtner plant, baut und betreut sie aus einer Hand – von Leitungen, Filter und Enthärtung bis zur Photovoltaik mit Speicher.",
      facts: [
        { value: "Seit 1975", label: "Fachbetrieb aus Bad Wörishofen" },
        { value: "Neubau und Sanierung", label: "Haustechnik für beides, abgestimmt mit Heizung und Bad" },
        { value: "ca. 50 km", label: "rund um Bad Wörishofen sind wir vor Ort" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Die passende Haustechnik entwickeln wir gemeinsam",
        paragraphs: [
          "Als Haustechnik-Fachbetrieb im Unterallgäu kümmern wir uns um alle Anlagen, die Ihr Haus mit Wasser, Wärme, Luft und Strom versorgen. Wir installieren Trinkwasserleitungen, Filter und Enthärtungsanlagen, planen Photovoltaik mit Speicher und betreuen die Technik von Wohnanlagen und Gewerbeobjekten im Unterallgäu.",
          "Was zu einem modernen Einfamilienhaus gehört und welche Pflichten Sie als Eigentümer haben, erklärt unser Ratgeber [Haustechnik](/ratgeber/haustechnik).",
        ],
      },
      {
        type: "ablauf",
        accent: "schiefer",
        layout: "wechsel",
        eyebrow: "Zusammenspiel",
        heading: "Haustechnik, die zusammenspielt",
        intro: "Wasser, Strom und Wärme – geplant als ein System und betreut vom selben Betrieb, der es gebaut hat.",
        steps: [
          {
            title: "Wasser",
            text: "Saubere Leitungen, Filter und Enthärtung für Ihr Trinkwasser – hygienisch geplant, ohne Totleitungen.",
            points: ["Trinkwasserinstallation", "Filter und Enthärtung"],
            image: img("ratgeber-haustechnik", "Hausanschluss mit Trinkwasserfilter und Druckminderer an der Wand", "4:3"),
          },
          {
            title: "Strom",
            text: "Photovoltaik erzeugt Ihren eigenen Strom – mit Speicher auch am Abend.",
            points: ["Photovoltaik", "Stromspeicher"],
            image: img("stromspeicher", "Batteriespeicher im Hauswirtschaftsraum neben der Waschmaschine", "4:3"),
          },
          {
            title: "Wärme",
            text: "Heizung, Warmwasser und Solarstrom werden aufeinander abgestimmt – damit die Wärmepumpe läuft, wenn die Sonne scheint.",
            points: ["Abgestimmte Regelung", "Weniger Energie"],
            image: img("news-kit65", "Technikraum mit Heizgerät, Wärmepumpen-Inneneinheit und Kupferleitungen", "4:3"),
          },
          {
            title: "Betreuung",
            text: "Wartung, Kundendienst und Gebäudemanagement halten alles am Laufen – über viele Jahre.",
            points: ["Wartung", "Gebäudemanagement"],
            image: img("ueber-uns", "Werkbank mit Werkzeug und Rohrstücken in der Werkstatt", "4:3"),
          },
        ],
      },
      {
        type: "tiles",
        heading: "Unsere Leistungen im Bereich Haustechnik",
        items: [
          { title: "Wasser / Trinkwasser", text: "Installation, Filter, Enthärtung und Hygiene.", href: "/leistungen/haustechnik/wasser-trinkwasser", image: img("wasser-trinkwasser", "Glas Wasser unter einer modernen Küchenarmatur", "4:3") },
          { title: "Gebäudemanagement", text: "Wartungsverträge und technische Betreuung.", href: "/leistungen/haustechnik/gebaeudemanagement", image: img("gebaeudemanagement", "Technikzentrale eines Mehrfamilienhauses", "4:3") },
          { title: "Photovoltaik", text: "Solarstrom erzeugen, speichern und selbst nutzen.", href: "/leistungen/haustechnik/photovoltaik", image: img("photovoltaik", "Photovoltaikanlage auf einem Einfamilienhaus im Allgäu", "4:3") },
        ],
      },
      {
        type: "features",
        heading: "Warum Haustechnik aus einer Hand",
        items: [
          { title: "Alles passt zusammen", text: "Heizung, Warmwasser, Photovoltaik und Lüftung werden aufeinander abgestimmt geplant.", icon: "check", image: img("ratgeber-waermepumpe-stromverbrauch-stromtarif", "Geöffneter Zählerschrank neben der Inneneinheit einer Wärmepumpe", "4:5") },
          { title: "Hygienisch geplant", text: "Trinkwasserinstallation ohne Totleitungen, mit passenden Temperaturen.", icon: "drop", image: img("news-grohe-blue", "Glas frisches Wasser unter einer Küchenarmatur", "4:5") },
          { title: "Weniger Energie", text: "Eigener Solarstrom, effiziente Pumpen und eine gute Regelung senken die Kosten.", icon: "sun", image: img("waermepumpe-pv", "Haus mit Photovoltaikanlage und Wärmepumpe", "4:5") },
          { title: "Betreut über Jahre", text: "Wartung und Kundendienst vom selben Betrieb, der die Anlage gebaut hat.", icon: "wrench", image: img("wartung-service", "Fachmann prüft eine Heizungsanlage im Hauswirtschaftsraum", "4:5") },
        ],
      },
      {
        type: "band",
        text: "Neubau, Sanierung oder eine einzelne Anlage? Erzählen Sie uns, was Sie vorhaben.",
        link: { label: "Vorhaben schildern", href: "#anfrage" },
      },
      {
        type: "steps",
        heading: "So gehen wir vor",
        items: [
          { title: "Gespräch", text: "Sie schildern uns Ihr Vorhaben – Neubau, Modernisierung oder eine einzelne Anlage." },
          { title: "Bestandsaufnahme", text: "Wir sehen uns Ihre Anlagen vor Ort an: Leitungen, Heizung, Dach und Zählerschrank." },
          { title: "Empfehlung", text: "Was ist nötig, was ist sinnvoll, was kann warten – mit Angebot." },
          { title: "Umsetzung und Betreuung", text: "Einbau aus einer Hand, danach Wartung und Kundendienst vom selben Betrieb." },
        ],
      },
      {
        type: "einwaende",
        heading: "Was Hausbesitzer oft zögern lässt",
        items: [
          {
            einwand: "Für jede Anlage beauftrage ich lieber einen eigenen Spezialisten.",
            antwort: "Das geht, doch dann plant jeder nur seine Anlage. Wenn Heizung, Warmwasser und Solarstrom aufeinander abgestimmt sind, läuft die Wärmepumpe dann, wenn die Sonne scheint. Und Wartung und Kundendienst kommen vom selben Betrieb, der die Anlage gebaut hat.",
            link: { label: "Wärmepumpe mit Photovoltaik", href: "/ratgeber/waermepumpe/mit-photovoltaik" },
          },
          {
            einwand: "Unsere Technik läuft doch, da muss nichts gemacht werden.",
            antwort: "Solange alles zuverlässig läuft, ersetzen wir nichts. Bei der Bestandsaufnahme sagen wir Ihnen, was nötig ist, was sinnvoll ist und was warten kann. Verzinkte Stahlleitungen, braunes Wasser oder häufige Undichtigkeiten sind allerdings Gründe, genauer hinzusehen.",
            link: { label: "Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser" },
          },
        ],
      },
      {
        type: "anfrage",
        accent: "schiefer",
        heading: "Erzählen Sie uns von Ihrem Vorhaben",
        intro: "Zwei kurze Angaben genügen – dann melden wir uns und besprechen, was für Ihr Haus sinnvoll ist.",
        thema: "Haustechnik",
        submit: "Beratung anfragen",
        fragen: [
          { id: "thema", label: "Worum geht es?", options: ["Trinkwasser und Wassertechnik", "Photovoltaik und Speicher", "Gebäudebetreuung und Wartung", "Mehreres davon", "Noch offen"], required: true },
          { id: "objekt", label: "Neubau oder Bestand?", options: ["Neubau", "Modernisierung", "Sanierung"] },
        ],
        danach: ["Wir melden uns und besprechen Ihr Vorhaben.", "Wir sehen uns Ihre Anlagen vor Ort an.", "Sie erhalten unsere Empfehlung mit Angebot."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Haustechnik",
        items: [
          { question: "Übernehmen Sie auch Arbeiten im Neubau?", answer: "Ja, wir planen und installieren Haustechnik für Neubau, Modernisierung und Sanierung. Im Neubau stimmen wir uns früh mit Architekt und Elektriker ab." },
          { question: "Wann sollten alte Wasserleitungen erneuert werden?", answer: "Bei verzinkten Stahl- oder Bleileitungen, häufigen Undichtigkeiten oder braunem Wasser. Spätestens bei einer Badsanierung lohnt sich der Austausch der Leitungen im Bad." },
          { question: "Betreuen Sie auch Mehrfamilienhäuser?", answer: "Ja. Für Wohnanlagen und Gewerbeobjekte übernehmen wir Wartung, Trinkwasserhygiene und Heizungsbetrieb im Rahmen unseres Gebäudemanagements." },
        ],
      },
      {
        type: "cta",
        heading: "Sprechen wir über die Technik in Ihrem Haus",
        text: "Wir sehen uns Ihre Anlagen an und empfehlen, was wirklich sinnvoll ist – vom Filter bis zur Photovoltaik.",
        primary: { label: "Beratung anfragen", href: "/kontakt?betreff=Haustechnik" },
        secondary: { label: "Zur Photovoltaik", href: "/leistungen/haustechnik/photovoltaik" },
        image: img("news-waterchampion", "Küchenarmatur aus Edelstahl vor einem Fenster mit Blick ins Grüne", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Wasser, Luft, Warmwasser und Steuerung" },
          { label: "Trinkwasserhygiene und Legionellen", href: "/ratgeber/haustechnik/trinkwasserhygiene-legionellen", text: "Pflichten und Vorbeugung" },
          { label: "Wärmepumpe mit Photovoltaik", href: "/ratgeber/waermepumpe/mit-photovoltaik", text: "Solarstrom zum Heizen" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/haustechnik/wasser-trinkwasser",
    title: "Trinkwasser & Wasseraufbereitung im Allgäu | Axtner",
    description:
      "Neue Leitungen, Enthärtungsanlage, Filter und Hygienekonzept: Axtner installiert Ihre Trinkwassertechnik im Unterallgäu normgerecht und wartungsfreundlich.",
    navLabel: "Wasser / Trinkwasser",
    hero: {
      heading: "Wasser und Trinkwasser: sicher installiert",
      text: "Wassertechnik, die zu Ihrem Zuhause passt: sauberes Trinkwasser, weiches Wasser und clevere Nutzung von Regen- und Grauwasser.",
      image: img("wasser-trinkwasser", "Glas Wasser unter einer modernen Küchenarmatur"),
      ctas: [{ label: "Beratung anfragen", href: "#anfrage" }],
      points: ["Filter, Druckminderer und Enthärtung", "Leitungsnetze ohne Totstränge", "Wasserhärte messen wir vor Ort", "Neubau und Leitungssanierung"],
    },
    answer: {
      question: "Wer ist für die Trinkwasserleitungen im Haus verantwortlich?",
      text: "Für die Leitungen ab dem Hausanschluss sind Sie als Eigentümer verantwortlich – bis dorthin ist das Trinkwasser streng kontrolliert. Wir erneuern Leitungen, bauen Filter, Druckminderer und Enthärtung ein und planen die Installation so, dass das Wasser hygienisch bleibt.",
      facts: [
        { value: "Ab Hausanschluss", label: "sind Sie für die Leitungen im Haus verantwortlich" },
        { value: "Partikelfilter", label: "nach dem Wasserzähler in der Regel empfohlen" },
        { value: "25–50 °C", label: "in diesem Bereich vermehren sich Legionellen besonders" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Wassertechnik, die zu Ihrem Zuhause passt",
        paragraphs: [
          "Für Ihre Trinkwasserinstallation gilt: Trinkwasser ist bis zum Hausanschluss streng kontrolliert – für die Leitungen dahinter sind Sie als Eigentümer verantwortlich. Wir installieren und erneuern Trinkwasserleitungen, bauen Filter, Druckminderer und Enthärtungsanlagen ein und planen die Installation so, dass das Wasser hygienisch bleibt.",
          "Ob Neubau, Leitungssanierung im Altbau oder eine einzelne Enthärtungsanlage: Wir prüfen zuerst, was Ihre Anlage braucht, und empfehlen nur, was wirklich sinnvoll ist.",
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Wassertechnik",
        heading: "Rund um Ihr Trinkwasser",
        intro: "Leitungen, Filter, Enthärtung und Hygiene – was wir für Ihre Wasserinstallation übernehmen.",
        items: [
          {
            title: "Sanitärinstallation für Neubau und Modernisierung",
            text: "Wir planen Leitungsnetze hygienisch, effizient und normgerecht – im Neubau ebenso wie bei der Sanierung alter Leitungen. Bei einer Badsanierung erneuern wir die Leitungen im Bad in der Regel mit.",
            image: img("sanitaerinstallation", "Neue Trinkwasserleitungen in einer Vorwand", "4:3"),
          },
          {
            title: "Trinkwasserfilter",
            text: "Filter halten Partikel wie Sand oder Rost zurück, bevor sie Leitungen, Armaturen und Geräte schädigen. Rückspülfilter mit Automatik nehmen Ihnen das regelmäßige Rückspülen ab.",
            image: img("ratgeber-haustechnik", "Hausanschluss mit Trinkwasserfilter und Druckminderer an der Wand", "4:3"),
          },
          {
            title: "Wasserenthärtung gegen Kalk",
            text: "Bei hartem Wasser schützt eine Enthärtungsanlage Leitungen, Warmwasserbereiter und Geräte vor Kalk – und spart Reinigungsaufwand.",
            image: img("enthaertung", "Wasserenthärtungsanlage im Hauswirtschaftsraum", "4:3"),
          },
          {
            title: "Legionellen vorbeugen",
            text: "Ausreichende Temperaturen, durchströmte Leitungen ohne Totstränge und eine durchdachte Planung schützen vor Legionellen. Auch die Wartung der Anlage verringert hygienische Risiken.",
            image: img("ratgeber-heizung", "Heizgerät mit Speicher und Rohrleitungen in einem Technikraum", "4:3"),
          },
        ],
      },
      {
        type: "prose",
        heading: "Wann Sie Ihre Wasserinstallation prüfen lassen sollten",
        tone: "stone",
        nodes: [
          { type: "p", text: "Einige Anzeichen sprechen dafür, dass wir uns Leitungen, Filter und Warmwasser genauer ansehen:" },
          {
            type: "checklist",
            items: [
              "**Alte Leitungen:** verzinkte Stahl- oder Bleileitungen im Haus.",
              "**Braunes Wasser oder Rostpartikel:** Hinweise auf Korrosion in den Leitungen.",
              "**Druckverlust oder häufige Undichtigkeiten:** oft ein Zeichen für Leitungen am Ende ihrer Lebensdauer.",
              "**Kalk an Armaturen und Geräten:** bei hartem Wasser kann eine Enthärtung sinnvoll sein.",
              "**Filter lange nicht gewechselt oder rückgespült:** dann wird er selbst zum Hygieneproblem.",
              "**Badsanierung geplant:** der richtige Zeitpunkt, die Leitungen im Bad mit zu erneuern.",
            ],
          },
          { type: "p", text: "**Wasserhärte:** Die Härtebereiche sind gesetzlich festgelegt: {{f:wasserhaerte-bereiche}}. Ihren Wert erfahren Sie bei Ihrem Wasserversorger; wir messen ihn auch gern vor Ort." },
          { type: "p", text: "**Legionellen:** Für größere Anlagen gilt: {{f:dvgw-w551-temperatur}}." },
        ],
      },
      {
        type: "band",
        text: "Erkennen Sie einen dieser Punkte bei sich wieder? Wir prüfen Ihre Anlage und empfehlen, was wirklich sinnvoll ist.",
        link: { label: "Prüfung anfragen", href: "#anfrage" },
      },
      {
        type: "textImage",
        heading: "Regen- und Grauwasser sinnvoll nutzen",
        paragraphs: [
          "**Regenwasser sammeln und verwenden:** für Garten, WC-Spülung und Waschmaschine – mit einem getrennten Leitungsnetz, das nicht mit dem Trinkwasser verbunden ist.",
          "**Grauwasser aufbereiten und wiederverwenden:** leicht verschmutztes Wasser aus Dusche und Waschtisch erneut nutzen.",
        ],
        image: img("regenwasser-nutzung", "Regenwassertank mit Pumpe und getrennt gekennzeichneten Leitungen im Hauswirtschaftsraum", "4:3"),
        reverse: true,
      },
      {
        type: "steps",
        heading: "So gehen wir vor",
        items: [
          { title: "Bestandsaufnahme", text: "Leitungsmaterial, Wasserhärte, Filter, Druck und Warmwasserbereitung prüfen." },
          { title: "Empfehlung", text: "Was ist nötig, was ist sinnvoll, was kann warten – mit Angebot." },
          { title: "Installation", text: "Leitungen, Filter oder Enthärtung fachgerecht einbauen und in Betrieb nehmen." },
          { title: "Wartung", text: "Filterwechsel, Salz und Kontrolle der Anlage in sinnvollen Intervallen." },
        ],
      },
      {
        type: "einwaende",
        heading: "Was wir zum Trinkwasser oft hören",
        items: [
          {
            einwand: "Unser Leitungswasser ist doch gut, ein Filter ist unnötig.",
            antwort: "Bis zum Hausanschluss stimmt das: Dort ist das Trinkwasser streng kontrolliert. Ein Partikelfilter nach dem Wasserzähler ist trotzdem in der Regel empfohlen, denn er hält eingeschwemmten Sand oder Rost zurück, bevor sie Leitungen, Armaturen und Geräte schädigen.",
          },
          {
            einwand: "Etwas Kalk im Wasser schadet nicht, eine Enthärtungsanlage braucht man nicht.",
            antwort: "Bei weichem Wasser stimmt das. Die Härtebereiche sind gesetzlich festgelegt: {{f:wasserhaerte-bereiche}}. Bei hartem Wasser schützt eine Enthärtung Leitungen, Warmwasserbereiter und Geräte vor Kalk – wir messen Ihre Wasserhärte und empfehlen eine Anlage nur, wenn sie sinnvoll ist.",
            link: { label: "Wasserhärte messen lassen", href: "#anfrage" },
          },
          {
            einwand: "Legionellen sind nur ein Thema für große Wohnanlagen.",
            antwort: "Feste Temperaturvorgaben gelten für Großanlagen: {{f:dvgw-w551-temperatur}}. Vermehren können sich Legionellen aber in jeder Installation, vor allem zwischen etwa 25 und 50 °C und in Leitungen mit stehendem Wasser. Deshalb planen wir auch im Einfamilienhaus ohne Totstränge.",
            link: { label: "Trinkwasserhygiene für Wohnanlagen", href: "/leistungen/haustechnik/gebaeudemanagement" },
          },
        ],
      },
      {
        type: "prose",
        heading: "Kosten",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte Wassertechnik",
            head: ["Leistung", "Richtwert", "Was den Preis bestimmt"],
            rows: [
              ["Enthärtungsanlage inklusive Einbau", "{{f:preis-enthaertung}}", "Haushaltsgröße, Wasserhärte, Anschlusssituation"],
              ["Leitungserneuerung", "[PRÜFEN: Axtner-Preisdaten]", "Leitungslängen, Zugänglichkeit, Wand- und Bodenarbeiten"],
            ],
          },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "brands",
        heading: "Passende Marken & Hersteller",
        brands: [
          { name: "Grünbeck", url: "https://www.gruenbeck.de/" },
          { name: "KEMPER", url: "https://www.kemper-group.com/de/home/" },
          { name: "Viega", url: "https://www.viega.de/de/homepage.html" },
        ],
      },
      {
        type: "anfrage",
        accent: "schiefer",
        heading: "Ihre Frage zum Trinkwasser",
        intro: "Sagen Sie uns kurz, worum es geht – dann melden wir uns und vereinbaren einen Termin für die Bestandsaufnahme.",
        thema: "Trinkwasser",
        submit: "Wassertechnik anfragen",
        fragen: [
          { id: "anliegen", label: "Worum geht es?", options: ["Leitungen erneuern", "Enthärtung", "Trinkwasserfilter", "Legionellen-Vorsorge", "Sonstiges"], required: true },
          { id: "gebaeude", label: "Um welches Gebäude geht es?", options: ["Einfamilienhaus", "Mehrfamilienhaus", "Gewerbe"] },
          { id: "wasserhaerte", label: "Kennen Sie Ihre Wasserhärte?", options: ["Ja", "Nein"] },
        ],
        danach: ["Wir rufen Sie an und klären Ihr Anliegen.", "Wir prüfen Leitungen, Wasserhärte und Filter vor Ort.", "Sie erhalten unsere Empfehlung mit Angebot."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zu Wassertechnik und Trinkwasser",
        items: [
          { question: "Wann ist es sinnvoll, Wasserleitungen auszutauschen?", answer: "Bei alten verzinkten oder bleihaltigen Leitungen, häufigen Undichtigkeiten oder einer Badsanierung ist der Austausch meist sinnvoll." },
          { question: "Darf ich Regenwasser im Haus verwenden?", answer: "Für WC-Spülung, Waschmaschine und Garten ja – mit einem getrennten Leitungsnetz, das nicht mit dem Trinkwasser verbunden ist." },
          { question: "Worin unterscheiden sich Regenwasser und Grauwasser?", answer: "Regenwasser wird vom Dach gesammelt, Grauwasser ist leicht verschmutztes Abwasser aus Dusche, Badewanne oder Waschtisch." },
        ],
      },
      {
        type: "cta",
        heading: "Gemeinsam die passende Wassertechnik finden",
        text: "Wir prüfen Ihre Anlage und empfehlen, was wirklich sinnvoll ist – rufen Sie uns an oder schreiben Sie uns.",
        primary: { label: "Beratung anfragen", href: "/kontakt?betreff=Trinkwasser" },
        secondary: { label: "Ratgeber Haustechnik", href: "/ratgeber/haustechnik" },
        image: img("ueber-uns-werkstatt", "Hände eines Installateurs beim Verpressen eines Rohrs", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Trinkwasserhygiene und Legionellen", href: "/ratgeber/haustechnik/trinkwasserhygiene-legionellen", text: "Temperaturen, Pflichten, Vorbeugung" },
          { label: "Wasserenthärtung", href: "/ratgeber/haustechnik/wasserenthaertung", text: "Wann sie sich lohnt" },
          { label: "Wasserschaden vorbeugen", href: "/ratgeber/haustechnik/wasserschaden-vorbeugen", text: "Leckageschutz und Kontrolle" },
          { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Alle Anlagen im Überblick" },
          { label: "Gebäudemanagement", href: "/leistungen/haustechnik/gebaeudemanagement", text: "Trinkwasserhygiene für Wohnanlagen und Gewerbe" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/haustechnik/gebaeudemanagement",
    title: "Gebäudetechnik für Wohnanlagen im Allgäu | Axtner",
    description:
      "Wartung, Trinkwasserhygiene und Heizungsbetrieb für Mehrfamilienhäuser und Gewerbe: Axtner betreut die Technik Ihrer Immobilien im Unterallgäu.",
    navLabel: "Gebäudemanagement",
    hero: {
      heading: "Gebäudemanagement für Haustechnik",
      text: "Gemeinsam sorgen wir für eine zuverlässige Gebäudetechnik: Wartung, Instandhaltung und Betreuung Ihrer Heizungs- und Sanitäranlagen – planbar und aus einer Hand.",
      image: img("gebaeudemanagement", "Technikzentrale eines Mehrfamilienhauses"),
      ctas: [{ label: "Angebot anfragen", href: "#anfrage" }],
      points: ["Für Wohnanlagen, Gewerbe und Verwaltung", "Heizung, Trinkwasser und Sanitär", "Wartungsplan passend zur Immobilie", "Betreiberpflichten im Blick"],
    },
    answer: {
      question: "Was übernimmt ein Wartungsvertrag für die Haustechnik?",
      text: "Mit einem Wartungsvertrag übernehmen wir für Eigentümer, Hausverwaltungen und Gewerbe die technische Betreuung von Heizung, Trinkwasser und Sanitär: regelmäßige Wartung und Instandhaltung, Dokumentation, Störungsbeseitigung und Vorschläge, wie sich Betriebskosten senken lassen.",
      facts: [
        { value: "1× im Jahr", label: "Heizungen in der Regel prüfen, Trinkwasseranlagen nach Vorgabe" },
        { value: "Feste Ansprechpartner", label: "planbare Termine und kurze Wege" },
        { value: "Protokolle", label: "für jede Wartung und Prüfung" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Ein Wartungsvertrag, der zu Ihrer Immobilie passt",
        paragraphs: [
          "Ob Gebäudetechnik im Mehrfamilienhaus, im Einfamilienhaus oder im Gewerbeobjekt: Wir stimmen Umfang und Intervalle auf Ihre Anlagen ab.",
          "Für Eigentümer, Hausverwaltungen und Gewerbe übernehmen wir die technische Betreuung von Heizung, Trinkwasser und Sanitär im Unterallgäu: regelmäßige Wartung, Dokumentation, Störungsbeseitigung und Vorschläge, wie sich Betriebskosten senken lassen.",
        ],
      },
      {
        type: "features",
        heading: "Damit Ihre Heizung dauerhaft zuverlässig arbeitet",
        items: [
          { title: "Heizung", text: "Regelmäßige Wartung, Einstellung und Dokumentation.", icon: "flame", image: img("ratgeber-heizung", "Heizgerät mit Speicher und Rohrleitungen in einem Technikraum", "4:5") },
          { title: "Gemeinsam kümmern wir uns um Ihre Sanitäranlagen", text: "Trinkwasserhygiene, Armaturen und Entwässerung.", icon: "drop", image: img("ratgeber-haustechnik", "Hausanschluss mit Trinkwasserfilter und Druckminderer an der Wand", "4:5") },
          { title: "Gemeinsam finden wir Einsparpotenziale in Ihrer Gebäudetechnik", text: "Hydraulischer Abgleich, Pumpen, Regelung.", icon: "euro", image: img("ratgeber-waermepumpe-jaz-cop-erklaert", "Display an der Wand mit Verbrauchsdiagramm", "4:5") },
          { title: "Ein verlässlicher Partner für Ihre Gebäudetechnik", text: "Feste Ansprechpartner und kurze Wege.", icon: "users", image: img("ueber-uns", "Werkbank mit Werkzeug und Rohrstücken in der Werkstatt", "4:5") },
        ],
      },
      {
        type: "prose",
        heading: "Pflichten, die wir für Sie im Blick behalten",
        tone: "stone",
        nodes: [
          { type: "p", text: "Als Betreiber einer Wohnanlage tragen Sie Verantwortung für die Haustechnik. Einige Pflichten im Überblick:" },
          {
            type: "table",
            caption: "Typische Betreiberpflichten in Mehrfamilienhäusern",
            head: ["Bereich", "Pflicht", "Grundlage"],
            rows: [
              ["Trinkwasser", "regelmäßige Untersuchung auf Legionellen bei Großanlagen; Handeln bei Überschreitung von {{f:trinkwv-legionellen}}", "Trinkwasserverordnung [PRÜFEN: Intervall]"],
              ["Heizung", "Überprüfung durch den Schornsteinfeger, Betriebssicherheit", "Kehr- und Überprüfungsordnung"],
              ["Kältemittel", "{{f:f-gase-pruefung}}", "F-Gase-Verordnung"],
              ["Dokumentation", "Nachweise über Wartung und Prüfungen", "Herstellervorgaben, Versicherung"],
            ],
            note: "Überblick ohne Anspruch auf Vollständigkeit; welche Pflichten für Ihre Immobilie gelten, klären wir bei der Bestandsaufnahme.",
          },
          { type: "p", text: "Hintergründe zur Trinkwasserhygiene im Ratgeber [Trinkwasserhygiene und Legionellen](/ratgeber/haustechnik/trinkwasserhygiene-legionellen)." },
        ],
      },
      {
        type: "band",
        text: "Sie verwalten eine Wohnanlage oder ein Gewerbeobjekt? Wir behalten Wartung, Prüfungen und Protokolle für Sie im Blick.",
        link: { label: "Betreuung anfragen", href: "#anfrage" },
      },
      {
        type: "ablauf",
        accent: "schiefer",
        layout: "zeitleiste",
        eyebrow: "Ablauf",
        heading: "So starten wir die Betreuung",
        intro: "Vier Schritte bis zum Wartungsvertrag, der zu Ihrer Immobilie passt.",
        steps: [
          { title: "Begehung", text: "Wir nehmen alle Anlagen auf: Heizung, Trinkwasser, Pumpen, Regelung.", points: ["Alle Anlagen", "Vor Ort"], image: img("leistungen-haustechnik", "Verteiler mit gedämmten Rohrleitungen in einem Technikraum", "4:3") },
          { title: "Wartungsplan", text: "Umfang, Intervalle und Zuständigkeiten – passend zu Ihrer Immobilie.", points: ["Intervalle", "Zuständigkeiten"], image: img("foerderung", "Grundriss, Unterlagen und Taschenrechner auf einem Holztisch", "4:3") },
          { title: "Vertrag", text: "Ein Angebot für den Wartungsvertrag mit klaren Leistungen.", points: ["Klare Leistungen", "Planbare Kosten"], image: img("ratgeber-waermepumpe-kosten", "Beratungsgespräch am Tisch mit einem Grundriss", "4:3") },
          { title: "Betreuung", text: "Regelmäßige Termine, Protokolle und Hilfe bei Störungen.", points: ["Protokolle", "Hilfe bei Störungen"], image: img("wartung-service", "Fachmann prüft eine Heizungsanlage im Hauswirtschaftsraum", "4:3") },
        ],
      },
      {
        type: "einwaende",
        heading: "Was Verwalter und Eigentümer oft fragen",
        items: [
          {
            einwand: "Die Technik betreut bei uns schon der Hausmeister oder das Facility Management.",
            antwort: "Beides ergänzt sich: Der Hausmeister bemerkt Störungen im Alltag früh. Wartung, Einstellung und Dokumentation von Heizung und Trinkwasseranlage brauchen aber das Fachwissen eines SHK-Fachbetriebs – etwa wenn Legionellen den Wert von {{f:trinkwv-legionellen}} überschreiten und gehandelt werden muss.",
            link: { label: "Betreiberpflichten im Überblick", href: "/ratgeber/haustechnik" },
          },
          {
            einwand: "Ein Wartungsvertrag kostet nur Geld, wir rufen an, wenn etwas kaputt ist.",
            antwort: "Regelmäßige Wartung findet Einsparpotenziale, zum Beispiel durch optimierte Einstellungen, effiziente Pumpen und einen hydraulischen Abgleich. Sie erhalten Prüfprotokolle als Nachweis für Versicherung und Herstellervorgaben, und im Störfall kennen wir Ihre Anlagen bereits.",
            link: { label: "Wartungsplan anfragen", href: "#anfrage" },
          },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "anfrage",
        accent: "schiefer",
        heading: "Erzählen Sie uns von Ihrer Immobilie",
        intro: "Mit wenigen Angaben können wir die Begehung vorbereiten und den Umfang der Betreuung einschätzen.",
        thema: "Gebäudemanagement",
        submit: "Angebot anfragen",
        fragen: [
          { id: "objektart", label: "Um welches Objekt geht es?", options: ["Einfamilienhaus", "Mehrfamilienhaus", "Wohnanlage", "Gewerbe", "Verwaltungsgebäude"], required: true },
          { id: "einheiten", label: "Wie viele Wohneinheiten?", options: ["1–5", "6–20", "Mehr als 20", "Keine Wohnungen"] },
          { id: "anlagen", label: "Welche Anlagen sollen wir betreuen?", options: ["Heizung", "Trinkwasser und Sanitär", "Beides"] },
        ],
        danach: ["Wir melden uns und vereinbaren eine Begehung.", "Wir nehmen Ihre Anlagen auf und schlagen einen Wartungsplan vor.", "Sie erhalten ein Angebot für den Wartungsvertrag."],
      },
      {
        type: "faq",
        heading: "Ihre Fragen rund um die technische Gebäudebetreuung",
        items: [
          { question: "Für welche Immobilien können wir einen Wartungsvertrag vereinbaren?", answer: "Für Ein- und Mehrfamilienhäuser, Wohnanlagen sowie Gewerbe- und Verwaltungsgebäude." },
          { question: "Wie oft sollten wir Ihre Heizungs- und Sanitärtechnik überprüfen?", answer: "Heizungen in der Regel einmal jährlich, Trinkwasseranlagen je nach Anlage und Vorgaben." },
          { question: "Welche Unterstützung erhalten Hausverwaltungen durch einen Wartungsvertrag?", answer: "Planbare Termine, feste Ansprechpartner, Prüfprotokolle und schnelle Hilfe im Störfall." },
        ],
      },
      {
        type: "brands",
        heading: "Passende Marken & Hersteller",
        brands: [
          { name: "KEMPER", url: "https://www.kemper-group.com/de/home/" },
          { name: "Ideal Standard", url: "https://www.idealstandard.de/" },
          { name: "IMI Hydronic", url: "https://www.imi-hydronic.com/de-de" },
          { name: "Grünbeck", url: "https://www.gruenbeck.de/" },
          { name: "SCHELL", url: "https://www.schell.eu/de-de/" },
          { name: "Buderus", url: "https://www.buderus.de/de" },
          { name: "VIGOUR", url: "https://www.vigour.de/" },
          { name: "Viega", url: "https://www.viega.de/de/homepage.html" },
          { name: "GROHE", url: "https://www.grohe.de/de_de/" },
          { name: "Geberit", url: "https://www.geberit.de/home/" },
          { name: "Fröling", url: "https://www.froeling.com/at.html" },
          { name: "Danfoss", url: "https://www.danfoss.com/de-de/" },
          { name: "ELCO", url: "https://www.elco.de/" },
          { name: "akotec", url: "https://www.akotec.eu/" },
          { name: "Gienger Memmingen", url: "https://www.gc-gruppe.de/unternehmen/gienger-memmingen-kg" },
          { name: "Kleiner", url: "https://www.kleiner.de/" },
        ],
      },
      {
        type: "cta",
        heading: "Lassen Sie uns über die Betreuung Ihrer Immobilie sprechen",
        text: "Wir erstellen Ihnen ein Angebot für einen passenden Wartungsvertrag – mit festen Ansprechpartnern und planbaren Terminen.",
        primary: { label: "Kontakt aufnehmen", href: "/kontakt?betreff=Geb%C3%A4udemanagement" },
        secondary: { label: "Zu Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
        image: img("news-kit65", "Technikraum mit Heizgerät, Wärmepumpen-Inneneinheit und Kupferleitungen", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen",
        items: [
          { label: "Trinkwasserhygiene und Legionellen", href: "/ratgeber/haustechnik/trinkwasserhygiene-legionellen", text: "Pflichten für Betreiber" },
          { label: "Projektgeschäft und Objektbau", href: "/deutschlandweit/projektgeschaeft", text: "Haustechnik für größere Projekte" },
          { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service", text: "Heizungswartung für Einfamilienhäuser" },
          { label: "Wasser und Trinkwasser", href: "/leistungen/haustechnik/wasser-trinkwasser", text: "Leitungen, Filter, Enthärtung und Hygiene" },
          { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Pflichten und Anlagen im Überblick" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/haustechnik/photovoltaik",
    title: "Photovoltaik & Stromspeicher im Unterallgäu | Axtner",
    description:
      "Solarstrom für Haus und Wärmepumpe: Axtner plant PV-Anlage und Speicher passend zu Ihrem Verbrauch im Unterallgäu – mit Wirtschaftlichkeitsberechnung.",
    navLabel: "Photovoltaik",
    hero: {
      heading: "Photovoltaik und Stromspeicher",
      text: "Photovoltaik – die passende Solarlösung für Ihr Zuhause: Solarstrom erzeugen, speichern und selbst nutzen – für Haushalt, Wärmepumpe und E-Auto.",
      image: img("photovoltaik", "Photovoltaikanlage auf einem Einfamilienhaus im Allgäu"),
      ctas: [{ label: "Beratung anfragen", href: "#anfrage" }],
      points: ["Abgestimmt auf Wärmepumpe und E-Auto", "Angebot mit Wirtschaftlichkeitsberechnung", "Anmeldung beim Netzbetreiber", "Speicher auch später nachrüstbar"],
    },
    answer: {
      question: "Lohnt sich eine Photovoltaikanlage auf meinem Haus?",
      text: "Meist ja, wenn eine geeignete Dachfläche vorhanden ist – am meisten, wenn Sie einen großen Teil des Stroms selbst verbrauchen, etwa für Wärmepumpe, Warmwasser oder E-Auto. Deshalb planen wir Anlage und Speicher nach Ihrem Verbrauch, nicht nach der Dachgröße allein.",
      facts: [
        { value: "{{f:pv-nullsteuer}}", label: "auf Lieferung und Montage von Anlagen bis 30 kWp auf Wohngebäuden" },
        { value: "Wenige Tage", label: "dauert die Montage von Modulen, Wechselrichter und Speicher meist" },
        { value: "Verbrauch zuerst", label: "Anlage und Speicher passend zu Ihrem Bedarf" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Solarstrom, der zu Ihrem Verbrauch passt",
        paragraphs: [
          "Photovoltaik in Bad Wörishofen und im Unterallgäu lohnt sich am meisten, wenn Sie einen großen Teil des Stroms selbst verbrauchen – etwa für Wärmepumpe, Warmwasser oder E-Auto. Wir planen Anlage und Speicher deshalb nicht nach der Dachgröße allein, sondern nach Ihrem Verbrauch und Ihrer Heizung.",
          "Auf Lieferung und Installation von Anlagen bis 30 kWp auf Wohngebäuden fallen {{f:pv-nullsteuer}} an.",
        ],
      },
      {
        type: "textImage",
        heading: "Mit einem Balkonkraftwerk selbst Strom erzeugen",
        paragraphs: [
          "Ein Balkonkraftwerk ist der einfache Einstieg in den eigenen Solarstrom – auch für Mieter.",
          "Für Steckersolargeräte bis {{f:balkonkraftwerk-grenze}} gilt eine vereinfachte Anmeldung im Marktstammdatenregister.",
        ],
        image: img("balkonkraftwerk", "Balkonkraftwerk an einem Balkongeländer", "4:3"),
      },
      {
        type: "textImage",
        heading: "Solarstrom speichern und später verwenden",
        paragraphs: [
          "Ein Stromspeicher macht den Solarstrom vom Tag auch abends und nachts nutzbar und erhöht Ihren Eigenverbrauch.",
          "Wie groß der Speicher sein sollte, hängt vom Verbrauch am Abend ab. Ein zu großer Speicher wird im Winter selten voll und rechnet sich schlechter.",
        ],
        image: img("stromspeicher", "Batteriespeicher im Hauswirtschaftsraum", "4:3"),
        reverse: true,
      },
      {
        type: "features",
        heading: "Photovoltaik und Wärmepumpe sinnvoll verbinden",
        items: [
          { title: "Wärmepumpe", text: "Eigenen Solarstrom zum Heizen nutzen.", icon: "leaf" },
          { title: "Mit Solarstrom das eigene Elektroauto laden", text: "Wallbox mit PV-Überschussladen.", icon: "spark" },
          { title: "Ihre Photovoltaikanlage zuverlässig im Blick behalten", text: "Monitoring und Wartung.", icon: "shield" },
        ],
      },
      {
        type: "prose",
        heading: "Was eine gute PV-Planung ausmacht",
        tone: "stone",
        nodes: [
          {
            type: "checklist",
            items: [
              "**Verbrauch zuerst:** Haushaltsstrom, Wärmepumpe und E-Auto ergeben den Bedarf – und den Anteil, den Sie selbst nutzen können.",
              "**Dachfläche und Ausrichtung:** Süd bringt die meiste Energie, Ost-West verteilt den Ertrag besser über den Tag.",
              "**Speicher passend dimensionieren:** nach dem Abendverbrauch, nicht nach der Anlagengröße.",
              "**Energiemanagement:** Wärmepumpe und Warmwasser laufen bevorzugt, wenn die Sonne scheint.",
              "**Zählerschrank und Anmeldung:** Netzbetreiber, Messkonzept und Marktstammdatenregister.",
            ],
          },
          { type: "p", text: "Wie Photovoltaik und Wärmepumpe zusammenarbeiten, erklärt der Ratgeber [Wärmepumpe mit Photovoltaik](/ratgeber/waermepumpe/mit-photovoltaik); Tarife und Stromverbrauch stehen unter [Stromverbrauch und Stromtarif](/ratgeber/waermepumpe/stromverbrauch-stromtarif)." },
        ],
      },
      {
        type: "band",
        text: "Wärmepumpe vorhanden oder geplant? Wir planen Photovoltaik, Speicher und Heizung aufeinander abgestimmt.",
        link: { label: "PV-Beratung anfragen", href: "#anfrage" },
      },
      {
        type: "ablauf",
        accent: "schiefer",
        layout: "zeitleiste",
        eyebrow: "Ablauf",
        heading: "Von der Anfrage zum eigenen Solarstrom",
        intro: "Vier Schritte bis zur Anlage, die zu Ihrem Verbrauch passt.",
        steps: [
          { title: "Verbrauch und Dach prüfen", text: "Stromrechnungen, Heizung, E-Auto, Dachfläche und Verschattung.", points: ["Verbrauchsanalyse", "Dach und Ausrichtung"], image: img("ratgeber-waermepumpe-kosten", "Beratungsgespräch am Tisch mit einem Grundriss", "4:3") },
          { title: "Planung und Angebot", text: "Anlagengröße, Speicher und Wirtschaftlichkeitsberechnung.", points: ["Speicher passend", "Wirtschaftlichkeit"], image: img("foerderung", "Grundriss, Unterlagen und Taschenrechner auf einem Holztisch", "4:3") },
          { title: "Montage", text: "Gerüst, Module, Wechselrichter und Speicher – meist wenige Tage.", points: ["Meist wenige Tage", "Alles aus einer Hand"], image: img("regenerativ-heizen", "Haus mit Solardach und Wärmepumpe im Garten bei Abendlicht", "4:3") },
          { title: "Anmeldung und Inbetriebnahme", text: "Netzbetreiber, Marktstammdatenregister, Einweisung ins Monitoring.", points: ["Anmeldung", "Monitoring"], image: img("ratgeber-waermepumpe-stromverbrauch-stromtarif", "Geöffneter Zählerschrank neben der Inneneinheit einer Wärmepumpe", "4:3") },
        ],
      },
      {
        type: "einwaende",
        heading: "Was gegen Photovoltaik zu sprechen scheint",
        items: [
          {
            einwand: "Photovoltaik lohnt sich ohne hohe Einspeisevergütung nicht mehr.",
            antwort: "Die Rechnung hängt heute vor allem am Eigenverbrauch: Jede Kilowattstunde, die Sie selbst nutzen, müssen Sie nicht aus dem Netz beziehen. Mit Wärmepumpe, Warmwasser oder E-Auto verbrauchen Sie einen großen Teil des Solarstroms selbst – wie viel, zeigt die Wirtschaftlichkeitsberechnung in unserem Angebot.",
            link: { label: "Wärmepumpe mit Photovoltaik", href: "/ratgeber/waermepumpe/mit-photovoltaik" },
          },
          {
            einwand: "Im Winter bringt eine Solaranlage kaum etwas.",
            antwort: "Im Winter erzeugt die Anlage weniger als im Sommer, aber weiterhin Strom; kalte, klare Tage sind sogar günstig für den Wirkungsgrad. Übers Jahr liefert eine Anlage in Deutschland typischerweise {{f:pv-ertrag-kwp}}.",
          },
          {
            einwand: "Ein Stromspeicher rechnet sich nie.",
            antwort: "Ob er sich rechnet, hängt vom Verbrauch am Abend ab. Deshalb dimensionieren wir den Speicher danach und nicht nach der Anlagengröße, denn ein zu großer Speicher wird im Winter selten voll.",
            link: { label: "Stromverbrauch und Stromtarif", href: "/ratgeber/waermepumpe/stromverbrauch-stromtarif" },
          },
        ],
      },
      {
        type: "prose",
        heading: "Kosten",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte Photovoltaik im Einfamilienhaus",
            head: ["Leistung", "Richtwert", "Was den Preis bestimmt"],
            rows: [
              ["PV-Anlage je kWp", "{{f:preis-pv}}", "Dachform, Gerüst, Module, Wechselrichter"],
              ["Batteriespeicher", "[PRÜFEN: Axtner-Preisdaten]", "Kapazität, Notstromfunktion"],
            ],
          },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "anfrage",
        accent: "schiefer",
        heading: "Ihre Solaranlage: ein paar kurze Angaben",
        intro: "Damit wir die Beratung vorbereiten können: Dach, Verbrauch und Speicherwunsch. Alles Weitere klären wir im Gespräch.",
        thema: "Photovoltaik",
        submit: "PV-Beratung anfragen",
        fragen: [
          { id: "dach", label: "Welche Dachform haben Sie?", options: ["Satteldach", "Flachdach", "Pultdach", "Anderes", "Weiß ich nicht"], required: true },
          { id: "verbraucher", label: "Was ist vorhanden oder geplant?", options: ["Wärmepumpe", "E-Auto", "Wärmepumpe und E-Auto", "Nichts davon"] },
          { id: "speicher", label: "Wünschen Sie einen Stromspeicher?", options: ["Ja", "Nein", "Noch offen"] },
        ],
        danach: ["Wir melden uns und fragen nach Ihrem Stromverbrauch.", "Wir prüfen Dach, Verbrauch und Heizung.", "Sie erhalten Planung und Angebot mit Wirtschaftlichkeitsberechnung."],
      },
      {
        type: "faq",
        heading: "Gut zu wissen: Ihre Fragen zur Photovoltaik",
        items: [
          { question: "Mit welchen Kosten sollte ich bei einer Solaranlage rechnen?", answer: "Das hängt von Größe, Speicher und Montageaufwand ab. Wir erstellen Ihnen ein konkretes Angebot mit Wirtschaftlichkeitsberechnung." },
          { question: "Was muss ich bei der Anmeldung eines Balkonkraftwerks beachten?", answer: "Balkonkraftwerke müssen im Marktstammdatenregister angemeldet werden. Für Geräte bis {{f:balkonkraftwerk-grenze}} gilt das vereinfachte Verfahren." },
          { question: "Kann ich meine Solaranlage später um einen Speicher erweitern?", answer: "In vielen Fällen ja. Wir planen die Anlage so, dass eine spätere Erweiterung möglich bleibt." },
        ],
      },
      {
        type: "cta",
        heading: "Lassen Sie uns Ihre Solarlösung gemeinsam planen",
        text: "Wir prüfen Dachfläche, Verbrauch und Kombinationsmöglichkeiten mit Ihrer Heizung.",
        primary: { label: "Beratung anfragen", href: "/kontakt?betreff=Photovoltaik" },
        secondary: { label: "Wärmepumpe dazu planen", href: "/leistungen/heizung/regenerativ-heizen" },
        image: img("waermepumpe-pv", "Haus mit Photovoltaikanlage und Wärmepumpe", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Wärmepumpe mit Photovoltaik", href: "/ratgeber/waermepumpe/mit-photovoltaik", text: "Solarstrom zum Heizen" },
          { label: "Stromverbrauch und Stromtarif", href: "/ratgeber/waermepumpe/stromverbrauch-stromtarif", text: "Was die Wärmepumpe braucht" },
          { label: "Regenerativ heizen", href: "/leistungen/heizung/regenerativ-heizen", text: "Wärmepumpe vom Fachbetrieb" },
          { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Alle Anlagen im Überblick" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/lueftung-klima-und-kaeltetechnik",
    title: "Klimaanlage & Lüftung im Unterallgäu | Axtner",
    description:
      "Klimagerät fürs Schlafzimmer, Wohnraumlüftung mit Wärmerückgewinnung oder Kältetechnik: Axtner berät und installiert im Unterallgäu.",
    navLabel: "Lüftung, Klima & Kälte",
    hero: {
      heading: "Lüftung, Klima- und Kältetechnik",
      text: "Optimales Raumklima: frische Luft, angenehme Temperaturen und gesunde Raumluft – im Sommer wie im Winter.",
      image: img("leistungen-lueftung", "Wandklimagerät in einem hellen Wohnzimmer"),
      ctas: [{ label: "Beratung anfragen", href: "/kontakt?betreff=Klima%20und%20L%C3%BCftung" }],
    },
    /* Expanded from 55 words (audit finding 11). */
    blocks: [
      {
        type: "intro",
        heading: "Raumklima, das sich gut anfühlt",
        paragraphs: [
          "Sie möchten im Allgäu eine Klimaanlage einbauen lassen? Die Sommer werden heißer, Gebäude dichter. Damit Sie zu Hause und bei der Arbeit gut durchatmen können, planen wir Lüftungs-, Klima- und Kälteanlagen passend zu Ihren Räumen.",
          "Von der einzelnen Split-Klimaanlage im Schlafzimmer bis zur kontrollierten Wohnraumlüftung mit Wärmerückgewinnung – wir beraten, installieren und warten.",
        ],
      },
      {
        type: "features",
        heading: "Unsere Leistungen im Bereich Lüftung, Klima- und Kältetechnik",
        items: [
          { title: "Split-Klimaanlagen", text: "Leise, effiziente Kühlung für einzelne Räume – auch zum Heizen in der Übergangszeit.", icon: "wind" },
          { title: "Wohnraumlüftung", text: "Kontrollierte Lüftung mit Wärmerückgewinnung für frische Luft ohne Wärmeverlust.", icon: "leaf" },
          { title: "Kältetechnik", text: "Lösungen für Gewerbe, Lager und Technikräume.", icon: "spark" },
          { title: "Wartung", text: "Reinigung, Dichtheitsprüfung und Service für einen hygienischen Betrieb.", icon: "wrench" },
        ],
      },
      {
        type: "prose",
        heading: "Klimaanlage oder Lüftung – was brauche ich?",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Klimaanlage und Wohnraumlüftung im Vergleich",
            head: ["", "Split-Klimaanlage", "Wohnraumlüftung mit Wärmerückgewinnung"],
            rows: [
              ["Hauptaufgabe", "Räume kühlen, in der Übergangszeit heizen", "verbrauchte, feuchte Luft gegen frische tauschen"],
              ["Typischer Einsatz", "Schlafzimmer unterm Dach, Büro, Wohnraum", "dichte Neubauten und sanierte Häuser"],
              ["Einbau", "Innen- und Außengerät, Kältemittelleitung", "zentral mit Luftkanälen oder dezentral in der Außenwand"],
              ["Förderung", "in der Regel keine", "als Einzelmaßnahme möglich: {{f:beg-em-huelle}}"],
            ],
          },
          { type: "p", text: "Ob Ihr Haus nach einem Fenstertausch ein Lüftungskonzept braucht, erklärt der Ratgeber [Kontrollierte Wohnraumlüftung](/ratgeber/haustechnik/kontrollierte-wohnraumlueftung). Feuchte im Bad behandelt der Artikel [Lüftung und Schimmel im Bad](/ratgeber/bad/lueftung-schimmel-im-bad)." },
        ],
      },
      {
        type: "steps",
        heading: "So kommt die Klimaanlage an die Wand",
        items: [
          { title: "Beratung", text: "Raumgröße, Sonneneinstrahlung, Standort von Innen- und Außengerät." },
          { title: "Angebot", text: "Gerät, Leitungsweg und Montage – mit festem Termin." },
          { title: "Montage", text: "Ein Raum ist meist an einem Tag fertig installiert." },
          { title: "Wartung", text: "Reinigung und Kontrolle, damit das Gerät hygienisch und effizient bleibt." },
        ],
      },
      {
        type: "prose",
        heading: "Kosten",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte Klima und Lüftung",
            head: ["Leistung", "Richtwert", "Was den Preis bestimmt"],
            rows: [
              ["Split-Klimaanlage für einen Raum inklusive Montage", "{{f:preis-klima-split}}", "Geräteleistung, Leitungslänge, Wanddurchbruch"],
              ["Wohnraumlüftung", "[PRÜFEN: Axtner-Preisdaten]", "zentral oder dezentral, Anzahl der Räume"],
            ],
            note: "Arbeiten an Kältemittelkreisläufen dürfen nur zertifizierte Fachbetriebe ausführen; für Anlagen gelten Prüfpflichten: {{f:f-gase-pruefung}}.",
          },
        ],
      },
      {
        type: "tiles",
        heading: "Aktuell im Fokus",
        items: [
          { title: "Samsung-Klimaanlage", text: "In nur 7 Tagen zur kühlen Brise zu Hause.", href: "/samsung-klimaanlage", image: img("samsung-klimaanlage", "Wandklimagerät über einem Bett in einem ruhigen Schlafzimmer", "4:3") },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "faq",
        heading: "Häufige Fragen zum Raumklima",
        items: [
          { question: "Kann eine Klimaanlage auch heizen?", answer: "Ja, moderne Split-Klimaanlagen arbeiten als Luft-Luft-Wärmepumpe und können in der Übergangszeit effizient heizen." },
          { question: "Wie laut ist eine Split-Klimaanlage?", answer: "Moderne Innengeräte sind sehr leise. Wir planen den Standort von Innen- und Außengerät so, dass niemand gestört wird." },
          { question: "Brauche ich eine Genehmigung?", answer: "In Mietwohnungen und Eigentümergemeinschaften ist meist eine Zustimmung nötig. Wir sagen Ihnen, worauf Sie achten müssen." },
          { question: "Kann ich eine Klimaanlage selbst montieren?", answer: "Nein. Arbeiten am Kältemittelkreislauf dürfen nur zertifizierte Fachbetriebe ausführen. Nur so bleiben Garantie und Betriebssicherheit erhalten." },
          { question: "Brauche ich nach neuen Fenstern eine Lüftungsanlage?", answer: "Nicht immer. Nach DIN 1946-6 sollte bei umfangreichem Fenstertausch ein Lüftungskonzept zeigen, ob Fensterlüftung reicht. Wir beraten Sie, welche Lösung zu Ihrem Haus passt." },
        ],
      },
      {
        type: "cta",
        heading: "Ihr Raumklima, unsere Planung",
        text: "Sprechen Sie mit uns über Klimaanlage oder Lüftung.",
        primary: { label: "Kontakt aufnehmen", href: "/kontakt?betreff=Klima%20und%20L%C3%BCftung" },
        secondary: { label: "Zur Samsung-Klimaanlage", href: "/samsung-klimaanlage" },
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Kontrollierte Wohnraumlüftung", href: "/ratgeber/haustechnik/kontrollierte-wohnraumlueftung", text: "Systeme, Kosten, Förderung" },
          { label: "Lüftung und Schimmel im Bad", href: "/ratgeber/bad/lueftung-schimmel-im-bad", text: "Feuchte richtig abführen" },
          { label: "Haustechnik: der Ratgeber", href: "/ratgeber/haustechnik", text: "Alle Anlagen im Überblick" },
        ],
      },
    ],
  },
];
