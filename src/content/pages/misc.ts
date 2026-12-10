import type { ServicePage } from "@/lib/data/types";
import { img } from "../images";

/* Original headings from the audit; wave 1 expansion and titles/descriptions from docs/seo/keyword-map.csv. */

export const partners = [
  { name: "Gienger Memmingen", url: "https://www.gc-gruppe.de/unternehmen/gienger-memmingen-kg" },
  { name: "GUT Birk" },
  { name: "Kleiner", url: "https://www.kleiner.de/" },
  { name: "akotec", url: "https://www.akotec.eu/" },
  { name: "Buderus", url: "https://www.buderus.de/de" },
  { name: "Danfoss", url: "https://www.danfoss.com/de-de/" },
  { name: "ELCO", url: "https://www.elco.de/" },
  { name: "ELEMENTS Kaufbeuren", url: "https://www.elements-show.de/Kaufbeuren" },
  { name: "Fröling", url: "https://www.froeling.com/at.html" },
  { name: "Geberit", url: "https://www.geberit.de/home/" },
  { name: "GROHE", url: "https://www.grohe.de/de_de/" },
  { name: "Grünbeck", url: "https://www.gruenbeck.de/" },
  { name: "IMI Hydronic", url: "https://www.imi-hydronic.com/de-de" },
  { name: "Ideal Standard", url: "https://www.idealstandard.de/" },
  { name: "KEMPER", url: "https://www.kemper-group.com/de/home/" },
  { name: "SCHELL", url: "https://www.schell.eu/de-de/" },
  { name: "Viega", url: "https://www.viega.de/de/homepage.html" },
  { name: "VIGOUR", url: "https://www.vigour.de/" },
  { name: "Samsung Klimatechnik" },
];

export const miscPages: ServicePage[] = [
  {
    slug: "ueber-uns",
    title: "Über uns: SHK-Fachbetrieb seit 1975 | Axtner",
    description:
      "Seit 1975 Heizung, Bad und Haustechnik aus Bad Wörishofen: Lernen Sie Axtner kennen – unsere Arbeitsweise, Partner, Ausstellungen und offenen Stellen.",
    navLabel: "Über uns",
    hero: {
      eyebrow: "Über uns",
      heading: "Über uns: Axtner GmbH seit 1975",
      text: "Seit 1975 sorgen wir in Bad Wörishofen und Umgebung für warme Räume, schöne Bäder und zuverlässige Haustechnik.",
      image: img("ueber-uns", "Werkstatt eines Handwerksbetriebs mit Werkbank und Rohrmaterial"),
      ctas: [
        { label: "Kontakt aufnehmen", href: "/kontakt" },
        { label: "Offene Stellen", href: "/ueber-uns/jobs" },
      ],
      points: ["Familienbetrieb seit 1975", "Heizung, Bad und Haustechnik", "Ausstellungen in Kaufbeuren und Memmingen"],
    },
    answer: {
      question: "Wer ist die Axtner GmbH?",
      text: "Die Axtner GmbH ist ein SHK-Fachbetrieb aus Bad Wörishofen: Seit 1975 planen, bauen und warten wir Heizungen, Bäder und Haustechnik – für private Haushalte, Hausverwaltungen und Gewerbekunden.",
      facts: [
        { value: "Seit 1975", label: "Familienbetrieb mit Generationswechsel, heute unter der Leitung von Luca La Gaipa" },
        { value: "2 Ausstellungen", label: "ELEMENTS in Kaufbeuren und Memmingen" },
        { value: "ca. 50 km", label: "rund um Bad Wörishofen sind wir vor Ort" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Ihr Fachhandwerker aus Bad Wörishofen",
        paragraphs: [
          "Wir arbeiten im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – im Einfamilienhaus ebenso wie in Wohnanlagen und Gewerbeobjekten. Kurze Wege bedeuten schnelle Termine und schnelle Hilfe, wenn es einmal klemmt.",
          "Unsere Bäder zeigen wir in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen. Für Kunden außerhalb unseres Einsatzgebiets bieten wir Online-Badplanung und Videoberatung an.",
        ],
      },
      {
        type: "textImage",
        heading: "Professionelle Betreuung",
        paragraphs: [
          "Als Familienbetrieb mit Generationswechsel verbinden wir Erfahrung und frische Ideen. Unter der Leitung von Luca La Gaipa betreuen wir private Haushalte, Hausverwaltungen und Gewerbekunden.",
          "Unsere Fachleute planen, montieren und warten – und sind auch nach der Übergabe für Sie da.",
        ],
        image: img("ueber-uns-werkstatt", "Hände eines Installateurs beim Verpressen eines Rohrs", "4:3"),
      },
      {
        type: "ablauf",
        accent: "kupfer",
        layout: "zeitleiste",
        eyebrow: "Arbeitsweise",
        heading: "So arbeiten wir",
        intro: "Wir empfehlen, was zu Ihrem Haus passt – auch wenn das manchmal die kleinere Lösung ist. Deshalb beginnt jedes Projekt mit einem offenen Gespräch über Ziele, Budget und Zeitplan.",
        steps: [
          {
            title: "Ehrlich beraten",
            text: "Wir sehen uns Ihr Haus vor Ort an. Wärmepumpe, Pellets, Hybrid oder Gas – wir bauen alles ein und vergleichen neutral.",
            points: ["Bestandsaufnahme vor Ort", "Neutraler Vergleich"],
            image: img("barrierefrei-beratung", "Fachmann misst die Wand eines Badezimmers mit dem Zollstock aus", "4:3"),
          },
          {
            title: "Alles koordinieren",
            text: "Ein Ansprechpartner für Ihr Projekt: Bei Badsanierungen stimmen wir alle Gewerke ab, vom Rückbau bis zur letzten Fuge.",
            points: ["Ein Ansprechpartner", "Alle Gewerke"],
            image: img("sanitaerinstallation", "Neue Sanitärinstallation mit Rohrleitungen in einer Vorwand", "4:3"),
          },
          {
            title: "Förderung mitdenken",
            text: "Wir erstellen förderfähige Angebote und die Unterlagen, die Sie für Ihren Antrag brauchen.",
            points: ["Förderfähige Angebote", "Unterlagen für den Antrag"],
            image: img("foerderung", "Unterlagen für einen Förderantrag auf einem Schreibtisch", "4:3"),
          },
          {
            title: "Danach betreuen",
            text: "Wartung und Kundendienst kommen vom selben Betrieb, der die Anlage eingebaut hat – auch Jahre später.",
            points: ["Wartung", "Kundendienst"],
            image: img("wartung-service", "Fachmann prüft eine Heizungsanlage im Hauswirtschaftsraum", "4:3"),
          },
        ],
      },
      {
        type: "band",
        text: "Wissen teilen gehört dazu: In unseren Ratgebern erklären wir, was wir auf der Baustelle täglich erleben – mit Quellen.",
        link: { label: "Zu den Ratgebern", href: "/ratgeber" },
      },
      {
        type: "tiles",
        heading: "Mehr über uns",
        items: [
          { title: "Jobs", text: "Arbeiten bei Axtner GmbH.", href: "/ueber-uns/jobs", image: img("jobs", "Team-Fahrzeug und Werkzeugkoffer vor einer Werkstatt", "4:3") },
          { title: "Partner", text: "Starke Hersteller an unserer Seite.", href: "/ueber-uns/partner", image: img("partner", "Großhandelslager mit Sanitärprodukten", "4:3") },
          { title: "Aktuelles", text: "Neuigkeiten, Trends & Inspiration.", href: "/ueber-uns/aktuelles", image: img("aktuelles", "Detailaufnahme einer modernen Armatur mit Wasserstrahl", "4:3") },
        ],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zu Axtner",
        items: [
          { question: "Wo ist die Axtner GmbH?", answer: "Unser Firmensitz ist in 86825 Bad Wörishofen im Unterallgäu. Bäder und Produkte zeigen wir in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen." },
          { question: "In welchem Gebiet sind Sie tätig?", answer: "Vor Ort im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren, etwa 50 Kilometer rund um Bad Wörishofen. Online-Badplanung und Videoberatung bieten wir deutschlandweit an." },
          { question: "Wann sind Sie erreichbar?", answer: "Montag bis Donnerstag von 8 bis 17 Uhr und freitags von 8 bis 14 Uhr, telefonisch unter 08247 5830 oder über unser Kontaktformular." },
          { question: "Bilden Sie aus?", answer: "Fragen Sie uns gern nach Ausbildungsplätzen. Unsere aktuellen Stellenangebote finden Sie unter Jobs. [PRÜFEN: Ausbildungsangebot von Axtner]" },
        ],
      },
      {
        type: "cta",
        heading: "Lernen Sie uns kennen",
        text: "Rufen Sie an, schreiben Sie uns oder vereinbaren Sie einen Termin in einer unserer Ausstellungen.",
        primary: { label: "Kontakt aufnehmen", href: "/kontakt" },
        secondary: { label: "Unsere Leistungen", href: "/leistungen" },
        image: img("showroom", "Ausstellung mit Badmöbeln, Armaturen und Fliesenmustern", "4:3"),
      },
    ],
  },
  {
    slug: "leistungen/planungshilfen",
    title: "Online-Planungshilfen für Bad & Heizung | Axtner",
    description:
      "3D-Badplaner, Bad-Budgetkalkulator, Heizungsanfrage-Assistent und Rechner: Planen Sie Ihr Projekt online – kostenlos und ohne Anmeldung.",
    navLabel: "Planungshilfen",
    hero: {
      eyebrow: "Planungshilfen",
      heading: "Planungshilfen für Bad und Heizung",
      text: "Planungshilfen für Ihre Sanierung: Planen Sie Ihr Bad in 3D, berechnen Sie einen Preisrahmen oder stellen Sie Ihre Heizungsanfrage – in wenigen Minuten.",
      image: img("planungshilfen", "Tablet mit 3D-Badplanung auf einem Holztisch"),
      ctas: [
        { label: "Bad-Budget berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
        { label: "Heizungsanfrage stellen", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
      ],
      points: ["Kostenlos und ohne Anmeldung", "Planung als PDF speichern", "Direkt an uns senden"],
    },
    answer: {
      question: "Wie kann ich mein Projekt online vorbereiten?",
      text: "Mit unseren Planungshilfen bereiten Sie Ihr Projekt vor, bevor wir uns treffen: Bad in 3D planen, einen Preisrahmen berechnen oder die Daten Ihrer Heizung schicken – kostenlos und ohne Anmeldung.",
      facts: [
        { value: "Kostenlos", label: "alle Planungshilfen, ohne Anmeldung" },
        { value: "2–3 Minuten", label: "für Bad-Budgetkalkulator oder Heizungsanfrage" },
        { value: "Deutschlandweit", label: "nutzbar – Einbau rund um Bad Wörishofen" },
      ],
    },
    blocks: [
      { type: "planningTools", heading: "Unsere Leistungen im Bereich Planungshilfen" },
      {
        type: "prose",
        heading: "Welches Werkzeug passt zu Ihrem Vorhaben?",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Unsere Planungshilfen im Überblick",
            head: ["Werkzeug", "Was Sie damit machen", "Dauer"],
            rows: [
              ["[3D-Planer](/leistungen/planungshilfen/3d-planer)", "Grundriss zeichnen, Bad oder Wohnung einrichten, in 3D begehen, als PDF speichern", "10–30 Minuten"],
              ["[Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator)", "Größe, Ausstattung und Umfang wählen und einen Preisrahmen erhalten", "2–3 Minuten"],
              ["[Heizungsanfrage-Assistent](/leistungen/planungshilfen/heizungsanfrage-assistent)", "Haus und Heizung beschreiben, Rückmeldung mit erster Einschätzung erhalten", "2–3 Minuten"],
              ["[Virtueller Showroom](/leistungen/planungshilfen/elements-plus)", "Badstile, Marken und Produkte entdecken", "beliebig"],
            ],
          },
          { type: "p", text: "Was Sie vor der Planung klären sollten, zeigt die [Checkliste Badplanung](/ratgeber/bad/badplanung-checkliste). Wichtige Maße stehen im Ratgeber [Maße im Bad](/ratgeber/bad/masse-im-bad)." },
        ],
      },
      {
        type: "ablauf",
        accent: "wasser",
        layout: "buehne",
        eyebrow: "Ablauf",
        heading: "Von der Idee zum Angebot",
        intro: "Vier Schritte, die Sie in Ihrem Tempo gehen – jeder lässt sich einzeln nutzen.",
        steps: [
          {
            title: "Ideen sammeln",
            text: "Im virtuellen Showroom entdecken Sie Badstile, Marken und Produkte – zu Hause, wann es Ihnen passt.",
            points: ["Stile und Marken", "Ohne Termin"],
            image: img("showroom-virtuell", "Virtueller Rundgang durch eine Badausstellung auf einem Bildschirm", "4:3"),
          },
          {
            title: "Planen",
            text: "Im 3D-Planer legen Sie Raum, Ausstattung und Materialien fest und sehen Ihr Bad von allen Seiten.",
            points: ["Grundriss und Einrichtung", "Als PDF speichern"],
            image: img("ratgeber-bad-badplanung-checkliste", "Grundrissskizze eines Badezimmers mit Zollstock und Fliesenmustern", "4:3"),
          },
          {
            title: "Preisrahmen kennen",
            text: "Der Bad-Budgetkalkulator zeigt Ihnen nach wenigen Angaben einen ersten Richtwert für Ihr neues Bad.",
            points: ["Größe, Ausstattung, Umfang", "Richtwert statt Angebot"],
            image: img("bad-budget", "Helles, modernes Bad mit bodengleicher Dusche und Holzwaschtisch", "4:3"),
          },
          {
            title: "Anfragen",
            text: "Sie senden uns Ihre Planung oder Ihre Angaben. Wir melden uns, sehen uns alles vor Ort an und erstellen Ihr Angebot.",
            points: ["Aufmaß vor Ort", "Verbindliches Angebot"],
            image: img("kontakt", "Empfangstheke eines Handwerksbetriebs mit Pflanzen und warmem Licht", "4:3"),
          },
        ],
      },
      {
        type: "band",
        text: "Lieber gleich mit einem Menschen planen? Wir beraten Sie auch persönlich – im Betrieb, in der Ausstellung oder per Video.",
        link: { label: "Beratung anfragen", href: "/kontakt" },
      },
      {
        type: "faq",
        heading: "Fragen zu den Planungshilfen",
        items: [
          { question: "Kosten die Planungshilfen etwas?", answer: "Nein. 3D-Planer, Bad-Budgetkalkulator und Heizungsanfrage-Assistent sind kostenlos und funktionieren ohne Anmeldung." },
          { question: "Wird meine Planung gespeichert?", answer: "Ihre 3D-Planung wird automatisch in Ihrem Browser gespeichert. Über „Teilen“ erhalten Sie einen Code, mit dem Sie die Planung später oder auf einem anderen Gerät wieder öffnen." },
          { question: "Kann ich den 3D-Planer auch außerhalb des Allgäus nutzen?", answer: "Ja, von überall in Deutschland. Einbau und Montage übernehmen wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren; außerhalb helfen wir mit Online-Badplanung und Videoberatung weiter." },
          { question: "Ist der Preis aus dem Bad-Budgetkalkulator verbindlich?", answer: "Nein, er ist ein Richtwert. Ein verbindliches Angebot erhalten Sie nach einem Aufmaß bei Ihnen vor Ort." },
        ],
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf" },
          { label: "Neue Heizung: der große Ratgeber", href: "/ratgeber/heizung", text: "Alle Systeme im Vergleich" },
          { label: "Rechner", href: "/rechner", text: "Wärmepumpe, Förderung, Heizkosten" },
        ],
      },
      {
        type: "cta",
        heading: "Ihr Projekt ist geplant?",
        text: "Schicken Sie uns Ihre Planung oder Ihre Fragen – wir melden uns persönlich und besprechen die nächsten Schritte.",
        primary: { label: "Anfrage senden", href: "/kontakt" },
        secondary: { label: "Alle Rechner", href: "/rechner" },
        image: img("stil-modern", "Modernes Bad mit großformatigen grauen Fliesen und schwarzen Armaturen", "4:3"),
      },
    ],
  },
  {
    slug: "samsung-klimaanlage",
    title: "Samsung Klimaanlage mit Einbau im Allgäu | Axtner",
    description:
      "Leise Samsung Split-Klimageräte für Schlafzimmer und Wohnraum, fachgerecht installiert. Angebot anfordern und Wunschtermin für die Montage sichern.",
    navLabel: "Samsung-Klimaanlage",
    hero: {
      eyebrow: "Klimaanlage",
      heading: "Samsung Klimaanlage mit Einbau",
      text: "Jetzt mit einer Split-Klimaanlage abkühlen: In nur 7 Tagen zur kühlen Brise zu Hause – Beratung, Lieferung und Montage aus einer Hand.",
      image: img("samsung-klimaanlage", "Wandklimagerät über einem Bett in einem ruhigen Schlafzimmer"),
      ctas: [{ label: "Angebot anfordern", href: "#angebot" }],
    },
    /* The duplicated H2/H3 block from the old page was removed (audit). */
    blocks: [
      {
        type: "intro",
        heading: "Jetzt mit einer Split-Klimaanlage abkühlen",
        paragraphs: [
          "Eine Split-Klimaanlage besteht aus einem leisen Innengerät an der Wand und einem Außengerät, die über eine Kältemittelleitung verbunden sind. Sie kühlt einzelne Räume schnell herunter und kann in der Übergangszeit auch heizen.",
          "Wir liefern und montieren Samsung Split-Klimageräte im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – von der Beratung über den Wanddurchbruch bis zur Einweisung.",
        ],
      },
      {
        type: "steps",
        heading: "In nur 7 Tagen zur kühlen Brise zu Hause",
        items: [
          { title: "Tag 1 – Anfrage", text: "Sie senden uns das Formular." },
          { title: "Tag 2 – Beratung", text: "Wir klären Räume, Größe und Standort." },
          { title: "Tag 3 – Angebot", text: "Sie erhalten Ihr persönliches Angebot." },
          { title: "Bis Tag 7 – Montage", text: "Installation und Einweisung durch unsere Fachleute." },
        ],
      },
      {
        type: "textImage",
        heading: "Die Samsung-Klimaanlage ist Ihre Lösung für einen kühlen und erholsamen Schlaf!",
        paragraphs: [
          "Leise Innengeräte und eine sanfte Luftführung sorgen für angenehme Temperaturen, ohne dass kalte Luft direkt auf Sie bläst.",
          "Gerade Schlafzimmer unter dem Dach heizen sich im Sommer stark auf. Ein Klimagerät, das abends einige Stunden läuft, bringt die Temperatur auf ein angenehmes Niveau.",
        ],
        image: img("klima-schlafzimmer", "Ruhiges Schlafzimmer am Abend mit Wandklimagerät", "4:3"),
      },
      {
        type: "features",
        heading: "Erfahren Sie mehr über die Kosten einer Klimaanlage für Ihr Haus oder Ihre Wohnung:",
        items: [
          { title: "Samsung Airise Living", text: "Der kompakte Einstieg für Wohn- und Schlafräume.", icon: "wind" },
          { title: "Samsung Wind-Free", text: "Kühlen ohne direkten Luftzug.", icon: "leaf" },
          { title: "Samsung Wind-Free Exklusiv", text: "Premium-Design und höchster Komfort.", icon: "spark" },
        ],
      },
      {
        type: "prose",
        heading: "Was kostet eine Split-Klimaanlage?",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Richtwert Split-Klimaanlage mit Montage",
            head: ["Leistung", "Richtwert", "Was den Preis bestimmt"],
            rows: [["Ein Raum, Innen- und Außengerät", "{{f:preis-klima-split}}", "Gerätemodell und Leistung, Leitungslänge, Wanddurchbruch, Montagehöhe"]],
            note: "Ihr genaues Angebot erhalten Sie nach der Beratung. Arbeiten am Kältemittelkreislauf führen ausschließlich zertifizierte Fachleute aus.",
          },
        ],
      },
      {
        type: "textImage",
        heading: "Ihr perfektes Angebot für Samsung Split-Klimaanlagen",
        subheading: "Vorteile der Samsung Split-Klimaanlage:",
        paragraphs: ["Unser Partner im Bereich Klimaanlagen liefert effiziente Technik – wir sorgen für die fachgerechte Montage."],
        bullets: ["Kühlen und Heizen in einem Gerät", "Leiser Betrieb", "Steuerung per App", "Energieeffiziente Inverter-Technik"],
        reverse: true,
      },
      { type: "form", form: "samsung", heading: "Ihr persönlicher Ansprechpartner", intro: "Wir sind der richtige Partner an Ihrer Seite – zuverlässig & kompetent! Fordern Sie jetzt Ihr Angebot an." },
      {
        type: "faq",
        heading: "Häufige Fragen zur Samsung-Klimaanlage",
        items: [
          { question: "Wie schnell ist die Klimaanlage montiert?", answer: "Nach Ihrer Anfrage beraten wir Sie, erstellen das Angebot und montieren das Gerät – im Idealfall innerhalb von sieben Tagen. Die Montage für einen Raum dauert meist einen Tag." },
          { question: "Kann die Klimaanlage auch heizen?", answer: "Ja. Split-Klimageräte arbeiten als Luft-Luft-Wärmepumpe und können in der Übergangszeit effizient heizen. Die Zentralheizung ersetzen sie in der Regel nicht." },
          { question: "Wie laut ist ein Samsung-Innengerät?", answer: "Moderne Innengeräte sind im Nachtbetrieb sehr leise. Wir planen den Standort so, dass der Luftstrom nicht direkt auf Bett oder Sofa gerichtet ist." },
          { question: "Brauche ich eine Genehmigung für das Außengerät?", answer: "Im eigenen Haus meist nicht. In Mietwohnungen und Eigentümergemeinschaften brauchen Sie die Zustimmung von Vermieter oder Eigentümergemeinschaft." },
          { question: "Muss eine Klimaanlage gewartet werden?", answer: "Ja, Filter sollten regelmäßig gereinigt und das Gerät von einem Fachbetrieb geprüft werden, damit es hygienisch und effizient bleibt." },
        ],
      },
      {
        type: "related",
        heading: "Weiterlesen",
        items: [
          { label: "Lüftung, Klima- und Kältetechnik", href: "/leistungen/lueftung-klima-und-kaeltetechnik", text: "Alle Raumklima-Leistungen" },
          { label: "Samsung", href: "/marken/samsung", text: "Die Marke im Überblick" },
          { label: "Kontrollierte Wohnraumlüftung", href: "/ratgeber/haustechnik/kontrollierte-wohnraumlueftung", text: "Frische Luft ohne Wärmeverlust" },
        ],
      },
    ],
  },
];

/** Meta for pages with their own layout (descriptions written new where the audit found none). */
export const pageMeta = {
  kontakt: {
    title: "Kontakt & Anfahrt: Axtner in Bad Wörishofen | Axtner",
    description:
      "Rufen Sie an, schreiben Sie uns oder nutzen Sie das Formular: Axtner GmbH in Bad Wörishofen – Öffnungszeiten, Anfahrt und schnelle Rückmeldung.",
  },
  jobs: {
    title: "Jobs im SHK-Handwerk in Bad Wörishofen | Axtner",
    description:
      "Anlagenmechaniker, Kundendienst, Monteure und Kaufleute (m/w/d): Arbeiten Sie bei Axtner in Bad Wörishofen. Jetzt in wenigen Schritten bewerben.",
  },
  partner: {
    title: "Partner & Hersteller | Axtner GmbH Bad Wörishofen",
    description:
      "Mit welchen Herstellern und Großhändlern Axtner arbeitet – und warum Sie davon bei Qualität, Ersatzteilen und Garantie profitieren.",
  },
  aktuelles: {
    title: "Aktuelles: Neuheiten für Bad & Heizung | Axtner",
    description:
      "Neue Produkte, Trends und Technik für Bad, Heizung und Küche – kurz erklärt von Axtner, Ihrem Fachbetrieb aus Bad Wörishofen.",
  },
  planer: {
    title: "3D-Badplaner kostenlos & ohne Anmeldung | Axtner",
    description:
      "Planen Sie Ihr Bad oder Ihre Wohnung in 3D: Grundriss zeichnen, einrichten, in 3D begehen, als PDF speichern und direkt Angebot anfragen – kostenlos.",
  },
  heizungsanfrage: {
    title: "Heizung anfragen in 3 Minuten: Assistent | Axtner",
    description:
      "Beantworten Sie ein paar Fragen zu Haus und Heizung – wir melden uns mit einer ersten Einschätzung und einem Terminvorschlag im Unterallgäu.",
  },
  badBudget: {
    title: "Bad-Budgetkalkulator: Kosten Badsanierung | Axtner",
    description:
      "Was kostet Ihr neues Bad? Größe, Ausstattung und Umfang wählen und sofort einen Preisrahmen erhalten – kostenlos, mit Erklärung der Annahmen.",
  },
  elementsPlus: {
    title: "Virtueller Showroom: Badstile entdecken | Axtner",
    description:
      "Badstile von modern bis klassisch, starke Marken und Produkte: Entdecken Sie den virtuellen Showroom und übernehmen Sie Favoriten in den 3D-Planer.",
  },
  produkte: {
    title: "Produkte für Bad & Heizung vom Fachbetrieb | Axtner",
    description:
      "Waschtische, Duschen, WCs, Armaturen und Heizkörper: Filtern Sie nach Raum, Marke, Stil und Preis und übernehmen Sie Produkte in den 3D-Planer.",
  },
  impressum: {
    title: "Impressum | Axtner GmbH in Bad Wörishofen",
    description:
      "Impressum der Axtner GmbH, Heizung & Bad in Bad Wörishofen: Anbieterangaben, Kontakt und Geschäftsführung sowie Hinweise zu Haftung, Urheberrecht und Bildquellen.",
  },
  datenschutz: {
    title: "Datenschutz | Axtner GmbH, Heizung & Bad in Bad Wörishofen",
    description:
      "Datenschutzerklärung der Axtner GmbH: welche Daten wir auf dieser Website, bei Anfragen, Bewerbungen und im 3D-Planer verarbeiten und welche Rechte Sie haben.",
  },
  agb: {
    title: "AGB | Axtner GmbH, Heizung & Bad in Bad Wörishofen",
    description:
      "Allgemeine Geschäftsbedingungen der Axtner GmbH, Heizung & Bad in Bad Wörishofen. Die AGB werden derzeit überarbeitet – bei Fragen erreichen Sie uns gern direkt.",
  },
} as const;
