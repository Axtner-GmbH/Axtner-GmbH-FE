import type { ServicePage } from "@/lib/data/types";
import { img } from "../images";

/*
 * Bad service pages. Original headings from the audit (chapter 7) are kept; wave 1 expands every page to the
 * brief's structure (answer-first intro, benefits, process, Richtwert table, Förderung box, brands,
 * "Aus unserer Praxis" placeholder, FAQ, related Ratgeber links). Titles, descriptions and H1 from docs/seo/keyword-map.csv.
 * Prices and funding values are tokens from src/content/seed/facts.json ({{f:…}}), never hard-coded.
 */

export const badPages: ServicePage[] = [
  {
    slug: "leistungen/bad",
    title: "Badsanierung im Unterallgäu aus einer Hand | Axtner",
    description:
      "Ihr neues Bad aus einer Hand: Planung, Sanitär, Fliesen-Koordination und Montage im Unterallgäu. Kostenrahmen online berechnen und im 3D-Planer entwerfen.",
    navLabel: "Bad",
    hero: {
      heading: "Badsanierung und Badplanung aus einer Hand",
      text: "Vom kompletten Umbau bis zum neuen Waschplatz: Wir planen, koordinieren und bauen Ihr Bad – mit einem Ansprechpartner für alle Gewerke.",
      image: img("leistungen-bad", "Helles, modernes Badezimmer mit bodengleicher Dusche und Holzwaschtisch"),
      ctas: [
        { label: "Bad im 3D-Planer gestalten", href: "/leistungen/planungshilfen/3d-planer" },
        { label: "Beratung anfragen", href: "#anfrage" },
      ],
      points: ["Fester Ablaufplan vor Baubeginn", "Entwurf vorab im 3D-Planer", "Ausstellungen in Kaufbeuren und Memmingen"],
    },
    answer: {
      question: "Wie läuft eine Badsanierung mit Axtner ab?",
      text: "Vom Aufmaß über den Entwurf im 3D-Planer bis zur Übergabe plant und baut Axtner Ihr Bad aus einer Hand – mit einem Ansprechpartner, der alle Gewerke koordiniert.",
      facts: [
        { value: "2–4 Wochen", label: "Bauzeit einer Komplettsanierung" },
        { value: "1 Ansprechpartner", label: "für Installation, Fliesen, Elektro, Trockenbau und Montage" },
        { value: "ca. 50 km", label: "rund um Bad Wörishofen sind wir vor Ort" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Alles rund um Ihr Bad",
        paragraphs: [
          "Badsanierung in Bad Wörishofen und Umgebung: Axtner plant und baut Bäder im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren – von der Komplettsanierung über den barrierefreien Umbau bis zum neuen Waschplatz. Sie haben einen Ansprechpartner, der Installation, Fliesen, Elektro, Trockenbau und Montage koordiniert.",
          "Ihren Entwurf können Sie vorab im [3D-Planer](/leistungen/planungshilfen/3d-planer) selbst gestalten und mit dem [Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator) einen Kostenrahmen berechnen. Danach messen wir bei Ihnen auf und erstellen ein verbindliches Angebot.",
        ],
      },
      {
        type: "ablauf",
        eyebrow: "Ablauf",
        heading: "So entsteht Ihr Bad",
        intro: "In vier Schritten vom ersten Gespräch bis zum fertigen Bad – Sie haben die ganze Zeit einen Ansprechpartner.",
        steps: [
          {
            title: "Beraten und aufmessen",
            text: "Wir kommen zu Ihnen, messen auf und hören zu: Wie nutzen Sie Ihr Bad, was stört Sie heute, was wünschen Sie sich?",
            points: ["Aufmaß vor Ort", "Wünsche und Budget"],
            image: img("ratgeber-bad-badplanung-checkliste", "Grundrissskizze eines Bades mit Fliesenmustern auf einem Holztisch", "4:3"),
          },
          {
            title: "Planen und auswählen",
            text: "Ihr Bad entsteht zuerst im 3D-Planer. Fliesen, Möbel und Armaturen sehen Sie in der ELEMENTS-Ausstellung im Original.",
            points: ["Entwurf in 3D", "Verbindliches Angebot"],
            image: img("planungshilfen", "Tablet mit 3D-Ansicht eines geplanten Badezimmers", "4:3"),
          },
          {
            title: "Bauen",
            text: "Ein Team koordiniert Installation, Elektro, Trockenbau, Fliesen und Montage – nach festem Zeitplan, meist in zwei bis vier Wochen.",
            points: ["Ablaufplan vor Baubeginn", "Alle Gewerke abgestimmt"],
            image: img("sanitaerinstallation", "Neue Wasserleitungen und Vorwandelement während der Badsanierung", "4:3"),
          },
          {
            title: "Genießen",
            text: "Wir übergeben Ihnen Ihr fertiges Bad. Das Wasser läuft – Ihre Wohlfühloase ist bereit.",
            points: ["Übergabe zum vereinbarten Termin", "Ansprechpartner auch danach"],
            image: img("inspiration-wannenbad", "Fertiges Bad mit freistehender Wanne vor einem großen Fenster", "4:3"),
          },
        ],
      },
      {
        type: "einwaende",
        heading: "Was viele vor der Badsanierung zögern lässt",
        items: [
          {
            einwand: "Eine Badsanierung dauert Wochen, und das Haus ist so lange eine Baustelle.",
            antwort: "Eine Komplettsanierung dauert meist zwei bis vier Wochen Bauzeit, eine Teilsanierung wie der Tausch der Wanne gegen eine Dusche oft nur ein bis zwei Wochen. Vor Baubeginn erhalten Sie einen Ablaufplan mit allen Gewerken und dem Termin der Übergabe.",
            link: { label: "Badsanierung: Ablauf und Dauer", href: "/ratgeber/bad/badsanierung-ablauf-dauer" },
          },
          {
            einwand: "Installateur, Fliesenleger und Elektriker muss ich am Ende doch selbst koordinieren.",
            antwort: "Das übernehmen wir. Installation, Elektro, Trockenbau, Estrich, Fliesen und Montage stimmen wir untereinander ab, und Sie haben während der gesamten Bauzeit einen Ansprechpartner.",
          },
          {
            einwand: "Was das Bad am Ende kostet, weiß ich erst, wenn es zu spät ist.",
            antwort: "Einen ersten Preisrahmen berechnen Sie selbst mit dem Bad-Budgetkalkulator. Nach dem Aufmaß bei Ihnen erhalten Sie ein verbindliches Angebot, bevor gebaut wird.",
            link: { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
          },
        ],
      },
      {
        type: "tiles",
        heading: "Unsere Leistungen im Bereich Bad",
        items: [
          {
            title: "Badmodernisierung",
            text: "Von der großen Lösung bis zu kleinen Details – Badsanierung aus einer Hand.",
            href: "/leistungen/bad/badmodernisierung",
            image: img("badmodernisierung", "Modernisiertes Bad mit großformatigen Fliesen", "4:3"),
          },
          {
            title: "Barrierefreies Bad",
            text: "Mehr Bewegungsfreiheit und Komfort – vorausschauend geplant.",
            href: "/leistungen/bad/barrierefreies-bad",
            image: img("barrierefreies-bad", "Barrierefreies Bad mit bodengleicher Dusche und Haltegriffen", "4:3"),
          },
          {
            title: "Badinspiration und Musterbäder",
            text: "Lassen Sie sich von Musterbädern für jede Größe und jeden Anspruch inspirieren.",
            href: "/leistungen/bad/badinspiration-und-musterbaeder",
            image: img("badinspiration", "Designbad mit freistehender Badewanne in warmem Licht", "4:3"),
          },
        ],
      },
      {
        type: "features",
        heading: "Warum ein Bad aus einer Hand",
        intro: "Bei einer Badsanierung arbeiten fünf bis sieben Gewerke im selben kleinen Raum. Ob das Ergebnis stimmt, entscheidet die Koordination.",
        items: [
          {
            title: "Ein Ansprechpartner",
            text: "Sie stimmen keine Termine zwischen Installateur, Fliesenleger und Elektriker ab – das übernehmen wir.",
            icon: "users",
            image: img("badsanierung-hand", "Installateur montiert eine Armatur über einem Aufsatzwaschbecken", "4:5"),
          },
          {
            title: "Fester Zeitplan",
            text: "Vor Baubeginn erhalten Sie einen Ablaufplan mit allen Gewerken und dem Termin der Übergabe.",
            icon: "clock",
            image: img("ratgeber-bad-badsanierung-ablauf-dauer", "Bad im Rohbau mit Abdichtung und Vorwandelement", "4:5"),
          },
          {
            title: "Saubere Technik",
            text: "Leitungen, Abdichtung und Vorwand nach den anerkannten Regeln der Technik – das, was man später nicht mehr sieht.",
            icon: "shield",
            image: img("ratgeber-bad-vorwandinstallation", "Wandhängendes WC vor einer gefliesten Vorwand", "4:5"),
          },
          {
            title: "Planung zum Anfassen",
            text: "Entwurf im 3D-Planer, Produkte in der ELEMENTS-Ausstellung in Kaufbeuren oder Memmingen ansehen.",
            icon: "bath",
            image: img("materialien", "Fliesen-, Holz- und Steinmuster auf einem Tisch neben einem Fenster", "4:5"),
          },
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Für jedes Bad",
        heading: "Groß, klein oder ganz speziell",
        intro: "Ob Familienbad, Gäste-WC oder die Dusche statt der Wanne: Jedes Bad stellt andere Fragen. Hier finden Sie die passenden Antworten.",
        items: [
          {
            title: "Familienbad",
            text: "Doppelwaschtisch, viel Stauraum und robuste Oberflächen für den Alltag zu mehreren.",
            image: img("inspiration-familienbad", "Familienbad mit Doppelwaschtisch aus Eiche und Badewanne", "4:5"),
            href: "/leistungen/bad/badinspiration-und-musterbaeder",
          },
          {
            title: "Kleines Bad",
            text: "Mit heller Gestaltung, Nischen und einer klugen Raumaufteilung wirkt auch ein kleines Bad großzügig.",
            image: img("ratgeber-bad-kleines-bad-gestalten", "Kleines, helles Bad mit Duschbereich und Waschtisch", "4:3"),
            href: "/ratgeber/bad/kleines-bad-gestalten",
          },
          {
            title: "Gäste-WC",
            text: "Wenig Fläche, großer Auftritt: Ideen für das kleinste Bad im Haus.",
            image: img("ratgeber-bad-gaeste-wc-gestalten", "Gestaltetes Gäste-WC mit kompaktem Waschtisch", "4:3"),
            href: "/ratgeber/bad/gaeste-wc-gestalten",
          },
          {
            title: "Dusche statt Wanne",
            text: "Bodengleich, offen und leicht zu reinigen – wann sich der Tausch lohnt.",
            image: img("ratgeber-bad-badewanne-oder-dusche", "Bad mit bodengleicher Dusche und Glaswand", "4:3"),
            href: "/ratgeber/bad/badewanne-oder-dusche",
          },
          {
            title: "Duschbad",
            text: "Kompakt und klar geplant – ideal, wenn jeder Zentimeter zählt.",
            image: img("inspiration-duschbad", "Kompaktes Duschbad mit Glaswand und schwarzen Armaturen", "4:3"),
            href: "/leistungen/bad/badinspiration-und-musterbaeder",
          },
        ],
      },
      {
        type: "band",
        text: "Was kostet Ihr neues Bad? Den Preisrahmen berechnen Sie in wenigen Schritten.",
        link: { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
      },
      {
        type: "prose",
        heading: "Was kostet ein neues Bad?",
        tone: "stone",
        nodes: [
          {
            type: "p",
            text: "Die Kosten hängen weniger von der Größe ab als vom Umfang: Werden Leitungen erneuert, Anschlüsse versetzt, eine bodengleiche Dusche eingebaut? Welche Ausstattung wählen Sie? Die folgenden Richtwerte gelten für eine Komplettsanierung inklusive aller Gewerke.",
          },
          {
            type: "table",
            caption: "Richtwerte Badsanierung im Unterallgäu",
            head: ["Vorhaben", "Richtwert", "Was den Preis bestimmt"],
            rows: [
              ["Gäste-WC", "{{f:preis-badsanierung}}", "Vorwand, Fliesenfläche, WC und Handwaschbecken"],
              ["Duschbad bis 8 m²", "{{f:preis-badsanierung}}", "Leitungserneuerung, bodengleiche Dusche, Fliesen"],
              ["Familienbad 8 bis 15 m²", "{{f:preis-badsanierung}}", "Wanne und Dusche, Doppelwaschtisch, Möbel"],
              ["Barrierefreier Umbau", "{{f:preis-barrierefreies-bad}}", "Wanne zu Dusche, Türverbreiterung, Haltesysteme"],
            ],
            note: "Richtwerte aus Axtner-Projekten. Ihren persönlichen Rahmen berechnet der [Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator); alle Kostenpositionen erklärt der Ratgeber [Badsanierung: Kosten](/ratgeber/bad/badsanierung-kosten).",
          },
        ],
      },
      {
        type: "foerderBox",
        heading: "Zuschüsse für den barrierefreien Umbau",
        text: "Eine reine Modernisierung wird nicht gefördert. Wird das Bad barrierefrei, zahlt bei anerkanntem Pflegegrad die Pflegekasse einen Zuschuss; die Arbeitskosten lassen sich zudem steuerlich absetzen.",
        programs: ["pflegekasse-40", "steuer-35a"],
        primary: { label: "Alle Förderprogramme", href: "/foerderung" },
        secondary: { label: "Barrierefreies Bad", href: "/leistungen/bad/barrierefreies-bad" },
      },
      {
        type: "textImage",
        heading: "Fliesen, Möbel und Armaturen im Original ansehen",
        subheading: "ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen",
        paragraphs: [
          "Ein Entwurf am Bildschirm ist das eine – Oberflächen, Farben und Armaturen in der Hand zu haben, das andere. In den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen sehen Sie Bäder, Fliesen und Armaturen im Original.",
          "Viele Stilrichtungen finden Sie außerdem in unserer [Badinspiration](/leistungen/bad/badinspiration-und-musterbaeder) und im virtuellen Showroom.",
        ],
        image: img("produkte", "Ausstellungsfläche mit Waschtischen und Armaturen in warmem Licht", "4:3"),
        reverse: true,
        cta: { label: "Virtueller Showroom", href: "/leistungen/planungshilfen/elements-plus" },
      },
      { type: "planningTools", heading: "Planen Sie Ihr Bad digital vor", exclude: ["heizungsanfrage-assistent"] },
      {
        type: "anfrage",
        accent: "wasser",
        heading: "Erzählen Sie uns von Ihrem Bad",
        intro: "Ein paar kurze Angaben genügen – dann melden wir uns und vereinbaren einen Termin zum Aufmaß.",
        thema: "Badsanierung",
        submit: "Beratung anfragen",
        fragen: [
          { id: "vorhaben", label: "Was haben Sie vor?", options: ["Komplettsanierung", "Teilsanierung", "Wanne zu Dusche", "Barrierefreier Umbau", "Noch offen"], required: true },
          { id: "raum", label: "Um welchen Raum geht es?", options: ["Hauptbad", "Gäste-WC", "Duschbad", "Mehrere Räume"] },
          { id: "zeitpunkt", label: "Wann soll es losgehen?", options: ["So bald wie möglich", "In 3–6 Monaten", "Später", "Ich informiere mich erst"] },
        ],
        danach: ["Wir rufen Sie an und besprechen Ihr Vorhaben.", "Wir messen bei Ihnen vor Ort auf.", "Sie erhalten ein verbindliches Angebot."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Badsanierung",
        items: [
          { question: "In welchem Gebiet sanieren Sie Bäder?", answer: "Vor Ort arbeiten wir im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren, also etwa 50 Kilometer rund um Bad Wörishofen. Den 3D-Planer und unsere Ratgeber können Sie deutschlandweit nutzen." },
          { question: "Kann ich mir Badmöbel und Armaturen vorher ansehen?", answer: "Ja, in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen sehen Sie Bäder, Fliesen und Armaturen im Original. Viele Stilrichtungen finden Sie außerdem in unserer Badinspiration und im virtuellen Showroom." },
          { question: "Was kostet die Erstberatung?", answer: "Sprechen Sie uns an – wie Beratung und Aufmaß bei Ihrem Vorhaben ablaufen, klären wir im ersten Telefonat. [PRÜFEN: Konditionen für Beratung und Aufmaß von Axtner]" },
        ],
      },
      {
        type: "cta",
        heading: "Lassen Sie uns über Ihr Bad sprechen",
        text: "Erzählen Sie uns, was Sie vorhaben. Wir kommen zu Ihnen, messen auf und erstellen ein transparentes Angebot.",
        primary: { label: "Beratung anfragen", href: "#anfrage" },
        secondary: { label: "Bad im 3D-Planer gestalten", href: "/leistungen/planungshilfen/3d-planer" },
        image: img("showroom", "Ausstellung mit Badkojen, freistehender Wanne und beleuchtetem Spiegel", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten, Ablauf und Gestaltung" },
          { label: "Badsanierung: Kosten", href: "/ratgeber/bad/badsanierung-kosten", text: "Alle Positionen im Detail" },
          { label: "Förderung Badsanierung", href: "/foerderung/foerderung-badsanierung", text: "Zuschüsse und Steuerbonus" },
          { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "Alle Programme im Überblick" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/bad/badmodernisierung",
    title: "Badmodernisierung im Allgäu: Ablauf & Kosten | Axtner",
    description:
      "Vom ersten Aufmaß bis zur Übergabe: So modernisiert Axtner Ihr Bad im Unterallgäu – mit Ablauf, Dauer, Kostenfaktoren und Förderung. Jetzt Termin vereinbaren.",
    navLabel: "Badmodernisierung",
    hero: {
      heading: "Badmodernisierung: Ihr altes Bad wird neu",
      text: "Ob Komplettsanierung oder neue Akzente: Wir begleiten Sie von der ersten Idee bis zur Übergabe – von der großen Lösung bis zu kleinen Details.",
      image: img("badmodernisierung", "Modernisiertes Bad mit großformatigen Fliesen"),
      ctas: [
        { label: "Termin vereinbaren", href: "#anfrage" },
        { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
      ],
      points: ["Komplett oder gezielt in Teilen", "Wochenplan vor Baubeginn", "Verbindliches Angebot nach dem Aufmaß", "Marken wie Geberit, GROHE und KEUCO"],
    },
    answer: {
      question: "Wie lange dauert eine Badmodernisierung?",
      text: "Eine komplette Badmodernisierung dauert meist zwei bis vier Wochen Bauzeit – mit einem Ansprechpartner für alle Gewerke. Sind Leitungen und Abdichtung in Ordnung, reicht oft eine Teilmodernisierung.",
      facts: [
        { value: "2–4 Wochen", label: "Bauzeit einer Komplettsanierung" },
        { value: "1 Ansprechpartner", label: "für Sanitär, Fliesen, Elektro, Trockenbau und Maler" },
        { value: "§ 35a EStG", label: "Arbeitskosten als Handwerkerleistung absetzbar" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Ein neues Bad in rund vier Wochen",
        paragraphs: [
          "Bei einer Badmodernisierung bauen wir Ihr Bad bis auf den Rohbau zurück, erneuern Leitungen und Abdichtung und montieren alles neu – meist in zwei bis vier Wochen Bauzeit. Sie haben dabei einen Ansprechpartner für alle Gewerke.",
          "Nicht jedes Bad braucht die große Lösung. Sind Leitungen und Abdichtung in Ordnung, reicht oft eine Teilmodernisierung: neue Dusche statt Wanne, ein neuer Waschplatz oder ein Wand-WC. Wir sagen Ihnen ehrlich, was in Ihrem Bad sinnvoll ist.",
        ],
      },
      {
        type: "textImage",
        heading: "Badsanierung aus einer Hand",
        subheading: "Wir sorgen dafür, dass alles passt",
        paragraphs: [
          "Eine Badsanierung berührt viele Gewerke: Sanitär, Fliesen, Elektro, Trockenbau und Maler. Bei uns haben Sie einen Ansprechpartner, der alle Arbeiten plant und koordiniert.",
          "So greifen die Schritte sauber ineinander, Termine werden eingehalten und Sie müssen sich um nichts kümmern.",
        ],
        image: img("badsanierung-hand", "Installateur montiert eine Armatur an einer Vorwand", "4:3"),
      },
      {
        type: "features",
        heading: "Wann sich eine Modernisierung lohnt",
        items: [
          { title: "Bad älter als 25 Jahre", text: "Leitungen, Abflüsse und Abdichtung sind dann oft am Ende ihrer Lebensdauer.", icon: "clock", image: img("ratgeber-bad-badsanierung-kosten", "Badezimmer im Rohbau mit neuen Wasserleitungen und Vorwandelementen", "4:5") },
          { title: "Wanne wird kaum genutzt", text: "Eine großzügige, bodengleiche Dusche bringt im Alltag mehr Komfort.", icon: "drop", image: img("ratgeber-bad-badewanne-oder-dusche", "Helles Bad mit freistehender Badewanne und bodengleicher Dusche", "4:5") },
          { title: "Vorausschauend wohnen", text: "Barrierearme Details kosten bei der Sanierung wenig – später viel.", icon: "home", image: img("ratgeber-bad-barrierefreies-bad-planen", "Bad mit bodengleicher Dusche, Klappsitz und Stützklappgriffen", "4:5") },
          { title: "Feuchte und Schimmel", text: "Undichte Fugen oder fehlende Lüftung lassen sich nur grundlegend beheben.", icon: "wind", image: img("ratgeber-bad-lueftung-schimmel-im-bad", "Helles Bad mit gekipptem Fenster und Glasduschwand", "4:5") },
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Teilmodernisierung",
        heading: "Nicht jedes Bad braucht die große Lösung",
        intro: "Sind Leitungen und Abdichtung in Ordnung, erneuern wir gezielt das, was Sie im Alltag stört.",
        items: [
          { title: "Dusche statt Wanne", text: "Eine bodengleiche Dusche anstelle der Wanne, die kaum genutzt wird.", image: img("ratgeber-bad-bodengleiche-dusche", "Bodengleiche Dusche mit Duschrinne und Klarglas-Abtrennung", "4:3"), href: "/ratgeber/bad/bodengleiche-dusche" },
          { title: "Neuer Waschplatz", text: "Waschtisch, Unterschrank und Spiegel – ein oder zwei Waschbecken, mit Stauraum.", image: img("ratgeber-bad-badmoebel-auswahl", "Wandhängender Waschtischunterschrank in Eiche mit beleuchtetem Spiegel", "4:3"), href: "/ratgeber/bad/badmoebel-auswahl" },
          { title: "Wand-WC mit Vorwand", text: "Ein wandhängendes WC, spülrandlos oder vorbereitet für ein Dusch-WC.", image: img("ratgeber-bad-vorwandinstallation", "Geflieste Vorwand mit wandhängendem WC und Ablage", "4:3"), href: "/ratgeber/bad/vorwandinstallation" },
          { title: "Fliesen und Oberflächen", text: "Neue Fliesen oder fugenlose Oberflächen in den Farben, die zu Ihnen passen.", image: img("ratgeber-bad-fliesen-auswahl", "Großformatige Bodenfliesen in Greige neben kleinen Wandfliesen in Sandtönen", "4:3"), href: "/ratgeber/bad/fliesen-auswahl" },
          { title: "Licht im Bad", text: "Grundlicht, Spiegellicht und Akzente – geplant zusammen mit Elektro.", image: img("ratgeber-bad-badbeleuchtung-planen", "Bad am Abend mit beleuchtetem Spiegel und indirektem Licht", "4:3"), href: "/ratgeber/bad/badbeleuchtung-planen" },
        ],
      },
      {
        type: "prose",
        heading: "Kosten der Badmodernisierung",
        tone: "stone",
        nodes: [
          {
            type: "table",
            caption: "Richtwerte Badmodernisierung inklusive aller Gewerke",
            head: ["Umfang", "Richtwert", "Typische Leistungen"],
            rows: [
              ["Teilmodernisierung", "{{f:preis-badsanierung}}", "Wanne gegen Dusche, neuer Waschplatz, Anschlüsse bleiben"],
              ["Komplettsanierung bis 8 m²", "{{f:preis-badsanierung}}", "Rückbau, neue Leitungen, Abdichtung, Fliesen, Objekte"],
              ["Komplettsanierung über 8 m²", "{{f:preis-badsanierung}}", "zusätzlich Doppelwaschtisch, Wanne und Dusche, Möbel"],
            ],
            note: "Was den Preis verändert: Versetzen von Anschlüssen, bodengleiche Dusche im Altbau, Fliesenformat und Verlegeaufwand, Sonderanfertigungen bei Möbeln und Glas.",
          },
          {
            type: "callout",
            variant: "tip",
            title: "So sparen Sie, ohne an Qualität zu verlieren",
            text: "Anschlüsse an ihrer Stelle lassen, bei Fliesen gängige Formate wählen und Wandflächen außerhalb der Dusche streichen statt fliesen. Bei Leitungen und Abdichtung sollten Sie nicht sparen.",
          },
        ],
      },
      {
        type: "band",
        text: "Wie viel kostet Ihr neues Bad? Den Preisrahmen berechnen Sie in wenigen Schritten.",
        link: { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
      },
      {
        type: "textImage",
        heading: "Fugenloses Bad",
        subheading: "Ihre individuelle Wohlfühloase",
        paragraphs: [
          "Fugenlose Wand- und Bodenbeläge wirken ruhig und großzügig. Sie sind pflegeleicht, weil sich in Fugen kein Schmutz mehr sammeln kann.",
          "Mineralische Beschichtungen, großformatige Platten oder Paneele: Welche Oberfläche zu Ihrem Bad passt, hängt von Untergrund, Nutzung und Budget ab. Mehr dazu im Ratgeber [Bad ohne Fliesen](/ratgeber/bad/bad-ohne-fliesen).",
        ],
        bullets: ["Ihr Vorteil: Design und Funktion vereint", "Ihr individuelles Bad", "Pflegeleichte, hygienische Oberflächen"],
        image: img("fugenloses-bad", "Fugenloses Bad mit mineralischer Oberfläche in Sandtönen", "4:3"),
        reverse: true,
      },
      {
        type: "photoCards",
        eyebrow: "Inspiration",
        heading: "Ideen für Ihr neues Bad",
        intro: "Welche Richtung soll es werden? Ein Blick in unsere Badwelten.",
        items: [
          { title: "Familienbad", text: "Viel Stauraum, Doppelwaschtisch und robuste Oberflächen.", image: img("inspiration-familienbad", "Familienbad mit Doppelwaschtisch und Badewanne", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
          { title: "Duschbad", text: "Kompakt und clever – perfekt für kleine Räume.", image: img("inspiration-duschbad", "Kompaktes Duschbad mit Glaswand", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
          { title: "Designbad", text: "Klare Linien, edle Materialien, starke Akzente.", image: img("inspiration-designbad", "Designbad in Anthrazit mit Messingarmaturen", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
          { title: "Wannenbad", text: "Für alle, die gerne entspannt baden.", image: img("inspiration-wannenbad", "Wannenbad mit Fensterblick", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
        ],
      },
      {
        type: "prose",
        heading: "Planung: die Grundlage für alles",
        nodes: [
          {
            type: "p",
            text: "Die meisten Probleme bei Badsanierungen entstehen in der Planung, nicht auf der Baustelle. Deshalb klären wir vor dem Angebot gemeinsam mit Ihnen, wer das Bad nutzt, welche Objekte wohin kommen und welche Anschlüsse dafür nötig sind.",
          },
          {
            type: "checklist",
            title: "Das besprechen wir beim Aufmaß",
            items: [
              "Wer nutzt das Bad heute und in 15 Jahren?",
              "Dusche, Wanne oder beides – und soll die Dusche bodengleich werden?",
              "Ein oder zwei Waschbecken, wie viel Stauraum?",
              "Wand-WC, spülrandlos, Dusch-WC oder Vorbereitung dafür?",
              "Bleiben die Anschlüsse, oder sollen Objekte versetzt werden?",
              "Fliesen, fugenlose Oberflächen, Farben und Licht",
              "Budget und Prioritäten",
            ],
          },
          {
            type: "p",
            text: "Die vollständige Liste finden Sie in der [Checkliste Badplanung](/ratgeber/bad/badplanung-checkliste). Ihren Entwurf können Sie im [3D-Planer](/leistungen/planungshilfen/3d-planer) vorbereiten und uns direkt schicken.",
          },
        ],
      },
      {
        type: "steps",
        heading: "Woche für Woche zum neuen Bad",
        intro: "So verteilen sich die Etappen bei einer typischen Komplettsanierung auf die Bauzeit. Den Zeitplan für Ihr Bad erhalten Sie vor Baubeginn.",
        items: [
          { title: "Woche 1 – Rückbau", text: "Altes Bad ausbauen, Leitungen prüfen, Untergrund vorbereiten." },
          { title: "Woche 2 – Installation", text: "Neue Leitungen, Vorwandinstallation, Abdichtung und Elektro." },
          { title: "Woche 3 – Oberflächen", text: "Fliesen oder fugenlose Oberflächen, Decke und Wände." },
          { title: "Woche 4 – Montage & Übergabe", text: "Sanitärobjekte, Möbel, Armaturen und Licht montieren, gemeinsame Abnahme." },
        ],
      },
      {
        type: "einwaende",
        heading: "Bedenken, die wir oft hören",
        items: [
          {
            einwand: "Wochenlang ohne Bad – das geht in unserem Haushalt nicht.",
            antwort: "Ohne Bad sind Sie etwa so lange wie die Bauzeit, bei einer Komplettsanierung meist zwei bis vier Wochen; die längste Pause entsteht durch Estrich und Trocknungszeiten. Klären Sie früh, ob ein zweites WC oder eine Dusche im Haus zur Verfügung steht.",
            link: { label: "Badsanierung: Ablauf und Dauer", href: "/ratgeber/bad/badsanierung-ablauf-dauer" },
          },
          {
            einwand: "Dreck und Lärm ziehen durch das ganze Haus.",
            antwort: "Beim Rückbau ist es laut und staubig, danach wird es deutlich ruhiger. Wir decken Laufwege ab, schützen angrenzende Räume und entsorgen den Bauschutt.",
          },
          {
            einwand: "Für eine neue Dusche muss doch nicht gleich das ganze Bad raus.",
            antwort: "Richtig. Sind Leitungen und Abdichtung in gutem Zustand, ersetzen wir die Wanne gezielt durch eine Dusche. Beim Aufmaß prüfen wir, ob der Ablauf dafür ausreicht und welche Fliesen ergänzt werden müssen.",
            link: { label: "Ratgeber bodengleiche Dusche", href: "/ratgeber/bad/bodengleiche-dusche" },
          },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "brands",
        heading: "Marken, die wir einbauen",
        brands: [
          { name: "Geberit", url: "https://www.geberit.de/" },
          { name: "GROHE", url: "https://www.grohe.de/de_de/" },
          { name: "KEUCO", url: "https://www.keuco.com/de_de/" },
          { name: "burgbad", url: "https://burgbad.de/de/" },
          { name: "Kaldewei", url: "https://www.kaldewei.de/" },
          { name: "VIGOUR", url: "https://www.vigour.de/" },
        ],
      },
      {
        type: "anfrage",
        accent: "wasser",
        heading: "Was soll an Ihrem Bad neu werden?",
        intro: "Drei kurze Angaben genügen – dann melden wir uns und vereinbaren einen Termin zum Aufmaß bei Ihnen.",
        thema: "Badmodernisierung",
        submit: "Aufmaß-Termin anfragen",
        fragen: [
          { id: "umfang", label: "Welcher Umfang schwebt Ihnen vor?", options: ["Komplettsanierung", "Teilmodernisierung", "Noch unsicher"], required: true },
          { id: "schwerpunkt", label: "Was soll sich vor allem ändern?", options: ["Dusche statt Wanne", "Neuer Waschplatz", "Wand-WC", "Fliesen und Oberflächen", "Licht", "Alles"] },
          { id: "alter", label: "Wie alt ist Ihr Bad ungefähr?", options: ["Unter 15 Jahre", "15 bis 25 Jahre", "Älter als 25 Jahre", "Weiß ich nicht"] },
        ],
        danach: ["Wir rufen Sie an und klären den Umfang.", "Wir messen bei Ihnen vor Ort auf.", "Sie erhalten ein verbindliches Angebot, vor Baubeginn den Zeitplan."],
      },
      {
        type: "faq",
        heading: "Häufige Fragen zur Badmodernisierung",
        items: [
          { question: "Kann ich eigene Fliesen oder Möbel mitbringen?", answer: "Sprechen Sie uns darauf an. Wichtig ist, dass Material und Maße zur Planung passen und Gewährleistung und Termine geklärt sind. Wir beraten Sie, was sich sinnvoll kombinieren lässt." },
          { question: "Wird eine Badmodernisierung gefördert?", answer: "Eine reine Modernisierung nicht. Für barrierefreie Umbauten gibt es Zuschüsse der Pflegekasse bei Pflegegrad, und die Arbeitskosten können Sie als Handwerkerleistung nach § 35a EStG steuerlich geltend machen." },
          { question: "Gibt es eine Gewährleistung?", answer: "Ja, für unsere Arbeiten gilt die gesetzliche Gewährleistung. Für viele Produkte geben die Hersteller zusätzliche Garantien, die wir Ihnen bei der Übergabe dokumentieren." },
        ],
      },
      {
        type: "cta",
        heading: "Unser Angebot für Sie",
        text: "Erzählen Sie uns von Ihrem Bad. Wir kommen zu Ihnen, messen auf und erstellen ein transparentes Angebot.",
        primary: { label: "Aufmaß-Termin anfragen", href: "#anfrage" },
        secondary: { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
        image: img("ueber-uns-werkstatt", "Hände eines Installateurs beim Verpressen eines Rohrs", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen im Ratgeber",
        items: [
          { label: "Badsanierung: Ablauf und Dauer", href: "/ratgeber/bad/badsanierung-ablauf-dauer", text: "Jeder Schritt mit Zeitbedarf" },
          { label: "Badsanierung: Kosten", href: "/ratgeber/bad/badsanierung-kosten", text: "Alle Positionen im Detail" },
          { label: "Checkliste Badplanung", href: "/ratgeber/bad/badplanung-checkliste", text: "Alle Fragen vor dem Angebot" },
          { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten und Gestaltung" },
          { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator", text: "Kostenrahmen in wenigen Schritten" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/bad/barrierefreies-bad",
    title: "Barrierefreies Bad umbauen im Unterallgäu | Axtner",
    description:
      "Bodengleiche Dusche, Haltegriffe, mehr Bewegungsfläche: Axtner baut Ihr Bad barrierefrei um – mit Beratung zu Pflegekasse und KfW. Termin im Unterallgäu.",
    navLabel: "Barrierefreies Bad",
    hero: {
      heading: "Barrierefreies Bad: Umbau vom Fachbetrieb",
      text: "Mehr Bewegungsfreiheit, mehr Sicherheit, mehr Komfort – heute und in Zukunft.",
      image: img("barrierefreies-bad", "Barrierefreies Bad mit bodengleicher Dusche und Haltegriffen"),
      ctas: [{ label: "Beratung zum Bad anfragen", href: "#anfrage" }],
      points: ["Planung nach DIN 18040-2", "Einzelmaßnahme oder Komplettumbau", "Beratung gern mit Angehörigen", "Lösungen auch für kleine Bäder"],
    },
    answer: {
      question: "Was braucht ein barrierefreies Bad, und wer gibt einen Zuschuss?",
      text: "Ein barrierefreies Bad hat keine Stufen und Schwellen, genug Bewegungsfläche und Ausstattung, die sich sicher nutzen lässt. Bei anerkanntem Pflegegrad gibt die Pflegekasse einen Zuschuss – beantragt vor Beginn der Arbeiten.",
      facts: [
        { value: "Wenige Tage", label: "für eine Einzelmaßnahme wie Wanne zu Dusche" },
        { value: "2–4 Wochen", label: "für einen Komplettumbau" },
        { value: "Vor Baubeginn", label: "Antrag bei der Pflegekasse stellen – den Kostenvoranschlag liefern wir" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Barrierefrei oder barrierearm – im Ganzen oder Schritt für Schritt",
        paragraphs: [
          "Sie möchten ein barrierefreies Bad umbauen lassen? Wir bauen Bäder im Unterallgäu barrierefrei oder barrierearm um: als Komplettumbau in zwei bis vier Wochen oder mit gezielten Einzelmaßnahmen wie dem Tausch der Wanne gegen eine bodengleiche Dusche, die oft in wenigen Tagen erledigt ist.",
          "Maßstab ist die DIN 18040-2. Für Ihr Bad muss aber nicht jede Anforderung erfüllt sein – entscheidend ist, was Sie und Ihre Angehörigen im Alltag brauchen.",
        ],
      },
      {
        type: "textImage",
        heading: "Geplant für die Menschen, die es nutzen",
        subheading: "Mehr Bewegungsfreiheit, passend geplant",
        paragraphs: [
          "Ein barrierefreies Bad richtet sich nach den Menschen, die es nutzen. Wir planen Bewegungsflächen, Höhen und Griffe so, dass Sie sich sicher und selbstständig bewegen können.",
        ],
        bullets: ["Was brauchen Sie in Ihrem Alltag?", "Bodengleiche Dusche ohne Stolperkante", "Ausreichend Platz für Rollator oder Rollstuhl"],
        image: img("barrierefrei-dusche", "Bodengleiche Dusche mit Klappsitz", "4:3"),
      },
      {
        type: "features",
        heading: "Gemeinsam an die wichtigen Details denken",
        items: [
          { title: "Dusche", text: "Bodengleich, rutschhemmend, mit Sitz und Haltegriffen.", icon: "drop", image: img("ratgeber-bad-bodengleiche-dusche", "Bodengleiche Dusche mit Duschrinne und Klarglas-Abtrennung", "4:5") },
          { title: "WC", text: "Passende Sitzhöhe, Stützklappgriffe, optional Dusch-WC.", icon: "shield", image: img("news-dusch-wc", "Wandhängendes Dusch-WC in einem hellen Bad", "4:5") },
          { title: "Waschtisch", text: "Unterfahrbar, mit Einhebel- oder Sensorarmatur.", icon: "bath", image: img("ratgeber-bad-barrierefreies-bad-planen", "Barrierefreies Bad mit unterfahrbarem Waschtisch, Klappsitz und Stützklappgriffen", "4:5") },
          { title: "Bewegungsflächen", text: "Ausreichend Platz nach DIN 18040-2 zum Wenden.", icon: "users", image: img("ratgeber-bad-masse-im-bad", "Helles Bad in Frontalansicht mit wandhängendem WC, Waschtisch und bodengleicher Dusche, ein aufgeklappter Zollstock auf dem Boden zeigt die freie Bewegungsfläche", "4:5") },
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Inspiration",
        heading: "Barrierefrei – und trotzdem schön",
        intro: "Komfort und Sicherheit ohne Kompromisse beim Design: So können barrierefreie Bäder aussehen.",
        items: [
          { title: "Warmes Holz, helle Flächen", text: "Bodengleiche Dusche und ruhige Materialien – barrierefrei, ohne nach Klinik auszusehen.", image: img("inspiration-barrierefrei", "Barrierefreies Bad in hellen Holztönen", "4:3"), href: "/leistungen/bad/badinspiration-und-musterbaeder" },
          { title: "Unsere Tipps im Magazin", text: "Worauf es beim barrierefreien Bad ankommt – aus unserem Magazin.", image: img("news-barrierefrei", "Barrierefreies Bad mit bodengleicher Dusche in Holz und Weiß", "4:3"), href: "/news/barrierefreies-bad" },
          { title: "Auch für kleine Bäder", text: "Schiebe- statt Drehtüren, wandhängende Objekte und eine kluge Anordnung schaffen Platz.", image: img("ratgeber-bad-kleines-bad-gestalten", "Kleines helles Bad mit bodengleicher Dusche hinter Glas und wandhängendem WC", "4:3"), href: "/ratgeber/bad/kleines-bad-gestalten" },
        ],
      },
      {
        type: "prose",
        heading: "Barrierefrei nach DIN 18040-2",
        tone: "stone",
        nodes: [
          {
            type: "p",
            text: "Die Norm DIN 18040-2 legt fest, was ein barrierefreies Bad in einer Wohnung ausmacht. Sie unterscheidet zwischen „barrierefrei nutzbar“ und dem höheren Standard „rollstuhlgerecht“. Für Ihr Bad muss nicht jede Anforderung erfüllt sein – entscheidend ist, was Sie im Alltag brauchen.",
          },
          {
            type: "table",
            caption: "Wichtige Anforderungen nach DIN 18040-2",
            head: ["Bereich", "Anforderung"],
            rows: [
              ["Bewegungsfläche vor Dusche, WC und Waschtisch", "{{f:din18040-flaeche}}"],
              ["Tür", "{{f:din18040-tuer}}, möglichst nach außen öffnend"],
              ["Dusche", "bodengleich, rutschhemmend, ausreichend groß für Sitz und Hilfsperson"],
              ["WC und Waschtisch", "passende Höhe; Waschtisch unterfahrbar beim rollstuhlgerechten Standard"],
              ["Wände", "tragfähig für Haltegriffe und Klappsitze, auch nachträglich"],
            ],
            note: "Zusammenfassung; maßgeblich ist der Normtext. Details im Ratgeber [Barrierefreies Bad planen](/ratgeber/bad/barrierefreies-bad-planen).",
          },
        ],
      },
      {
        type: "textImage",
        heading: "Wir schauen, was in Ihrem Bad möglich ist",
        subheading: "Beratung vor Ort",
        paragraphs: [
          "Nicht jedes Bad muss komplett umgebaut werden. Oft lassen sich mit gezielten Maßnahmen große Verbesserungen erreichen. Wir prüfen vor Ort, was möglich ist.",
          "Typische Einzelmaßnahmen sind der Austausch der Badewanne gegen eine bodengleiche Dusche, ein höheres WC, Haltegriffe und eine breitere Tür.",
        ],
        image: img("barrierefrei-beratung", "Ausmessen eines Badezimmers mit Zollstock", "4:3"),
        reverse: true,
      },
      {
        type: "band",
        text: "Wir sehen uns Ihr Bad an – gern zusammen mit Angehörigen oder Pflegedienst.",
        link: { label: "Beratung vor Ort anfragen", href: "#anfrage" },
      },
      {
        type: "prose",
        heading: "Kosten des barrierefreien Umbaus",
        nodes: [
          {
            type: "p",
            text: "Was der Umbau kostet, hängt vor allem davon ab, ob Sie eine Einzelmaßnahme oder einen Komplettumbau planen. Bei anerkanntem Pflegegrad verringert der Zuschuss der Pflegekasse Ihren Eigenanteil – den Antrag stellen Sie vor Beginn der Arbeiten.",
          },
          {
            type: "table",
            caption: "Richtwerte barrierefreier Badumbau",
            head: ["Position", "Betrag", "Was ihn bestimmt"],
            rows: [
              ["Wanne gegen bodengleiche Dusche", "{{f:preis-barrierefreies-bad}}", "Ablaufhöhe, Fliesenergänzung, Duschabtrennung"],
              ["Komplettumbau barrierefrei", "{{f:preis-barrierefreies-bad}}", "Größe, Türverbreiterung, Ausstattung"],
              ["Zuschuss der Pflegekasse", "{{f:pflege-40}}", "anerkannter Pflegegrad, Antrag vor Beginn der Arbeiten"],
            ],
            note: "Richtwerte aus Axtner-Projekten. Ihren persönlichen Rahmen berechnet der [Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator).",
          },
        ],
      },
      {
        type: "foerderBox",
        heading: "Mögliche Förderung frühzeitig klären",
        text: "Welche Fördermöglichkeiten für Ihr Bad infrage kommen, klären wir mit Ihnen, bevor die Arbeiten beginnen.",
        programs: ["pflegekasse-40", "kfw-455b", "kfw-159"],
        primary: { label: "Zuschuss barrierefreies Bad", href: "/foerderung/zuschuss-barrierefreies-bad" },
        secondary: { label: "Alle Förderprogramme", href: "/foerderung" },
      },
      {
        type: "steps",
        heading: "So läuft der Umbau ab",
        items: [
          { title: "Beratung vor Ort", text: "Wir sehen uns Ihr Bad an und besprechen, was Sie im Alltag brauchen – gern mit Angehörigen oder Pflegedienst." },
          { title: "Kostenvoranschlag", text: "Sie erhalten ein Angebot, das Sie direkt bei der Pflegekasse einreichen können." },
          { title: "Förderung abwarten", text: "Nach Antrag und möglichst nach der Bewilligung planen wir den Termin." },
          { title: "Umbau", text: "Eine Einzelmaßnahme wie Wanne zu Dusche dauert oft wenige Tage, ein Komplettumbau zwei bis vier Wochen." },
        ],
      },
      {
        type: "einwaende",
        heading: "Was gegen den Umbau zu sprechen scheint",
        items: [
          {
            einwand: "Ein barrierefreies Bad sieht nach Krankenhaus aus.",
            antwort: "Das muss es nicht. Eine bodengleiche Dusche lässt sich mit warmem Holz, hellen Flächen und ruhigen Materialien kombinieren, sodass nichts an eine Klinik erinnert.",
            link: { label: "Beispiele in der Badinspiration", href: "/leistungen/bad/badinspiration-und-musterbaeder" },
          },
          {
            einwand: "Mein Bad ist zu klein für eine bodengleiche Dusche und genug Bewegungsfläche.",
            antwort: "Auch kleine Bäder lassen sich verbessern: mit Schiebe- statt Drehtüren, wandhängenden Objekten, klappbaren Elementen und einer klugen Anordnung. Nicht jede Anforderung der DIN 18040-2 muss erfüllt sein, entscheidend ist, was Sie im Alltag brauchen.",
            link: { label: "Kleines Bad gestalten", href: "/ratgeber/bad/kleines-bad-gestalten" },
          },
          {
            einwand: "Dafür müsste das ganze Bad herausgerissen werden.",
            antwort: "Oft nicht. Der Tausch der Wanne gegen eine bodengleiche Dusche ist meist in wenigen Tagen erledigt, und auch ein höheres WC, Haltegriffe oder eine breitere Tür lassen sich einzeln umsetzen. Was in Ihrem Bad möglich ist, prüfen wir vor Ort.",
            link: { label: "Beratung vor Ort anfragen", href: "#anfrage" },
          },
        ],
      },
      { type: "prose", nodes: [{ type: "praxis", text: null }] },
      {
        type: "brands",
        heading: "Passende Marken & Hersteller",
        brands: [
          { name: "Ideal Standard", url: "https://www.idealstandard.de/" },
          { name: "VIGOUR", url: "https://www.vigour.de/" },
          { name: "GROHE", url: "https://www.grohe.de/de_de/" },
        ],
      },
      {
        type: "anfrage",
        accent: "wasser",
        heading: "Für wen soll das Bad passen?",
        intro: "Ein paar Angaben helfen uns, den Termin vor Ort gut vorzubereiten – gern auch, wenn Sie für Angehörige anfragen.",
        thema: "Barrierefreies Bad",
        submit: "Beratung vor Ort anfragen",
        fragen: [
          { id: "fuer-wen", label: "Für wen ist das Bad gedacht?", options: ["Für mich selbst", "Für Angehörige", "Für mehrere im Haushalt", "Vorsorglich für später"], required: true },
          { id: "pflegegrad", label: "Ist ein Pflegegrad anerkannt?", options: ["Ja", "Nein", "Weiß ich nicht"] },
          { id: "massnahme", label: "Was steht im Vordergrund?", options: ["Wanne gegen bodengleiche Dusche", "Komplettumbau", "WC und Haltegriffe", "Breitere Tür", "Noch offen"] },
        ],
        danach: [
          "Wir rufen Sie an und besprechen, was Sie im Alltag brauchen.",
          "Wir sehen uns Ihr Bad vor Ort an – gern mit Angehörigen oder Pflegedienst.",
          "Sie erhalten den Kostenvoranschlag für den Antrag bei der Pflegekasse, den Sie vor Beginn der Arbeiten stellen.",
        ],
      },
      {
        type: "faq",
        heading: "Gut zu wissen rund ums barrierefreie Bad",
        items: [
          {
            question: "Welche Ausstattung gehört in ein barrierefreies Bad?",
            answer:
              "Typisch sind eine bodengleiche Dusche, ein unterfahrbarer Waschtisch, Haltegriffe, ein WC in passender Höhe und genügend Bewegungsfläche. Was Sie konkret brauchen, besprechen wir gemeinsam.",
          },
          {
            question: "Ist jede bodengleiche Dusche barrierefrei?",
            answer:
              "Nein. Neben der fehlenden Schwelle kommt es auf ausreichend Fläche, einen rutschhemmenden Boden, Sitz- und Haltemöglichkeiten sowie leicht bedienbare Armaturen an.",
          },
          {
            question: "Welche Fördermöglichkeiten gibt es?",
            answer:
              "Bei anerkanntem Pflegegrad zahlt die Pflegekasse {{f:pflege-40}}. Die KfW bietet einen Kredit für altersgerechtes Umbauen; der KfW-Zuschuss 455-B ist für 2026 ausgeschöpft. Arbeitskosten lassen sich zudem steuerlich absetzen.",
          },
          {
            question: "Muss ich auf die Bewilligung der Pflegekasse warten?",
            answer:
              "Der Antrag muss vor Beginn der Arbeiten gestellt werden. Wir empfehlen, die Bewilligung abzuwarten, damit sicher ist, dass der Zuschuss gezahlt wird. Den Kostenvoranschlag dafür erhalten Sie von uns.",
          },
        ],
      },
      {
        type: "cta",
        heading: "Wir kommen zu Ihnen",
        text: "Wir sehen uns Ihr Bad an, besprechen, was Sie im Alltag brauchen, und liefern den Kostenvoranschlag für die Pflegekasse.",
        primary: { label: "Beratung zum Bad anfragen", href: "#anfrage" },
        secondary: { label: "Zuschuss barrierefreies Bad", href: "/foerderung/zuschuss-barrierefreies-bad" },
        image: img("ratgeber-bad-badplanung-checkliste", "Grundrissskizze eines Badezimmers mit Zollstock und Fliesenmustern", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen",
        items: [
          { label: "Barrierefreies Bad planen", href: "/ratgeber/bad/barrierefreies-bad-planen", text: "Maße und Details nach DIN 18040-2" },
          { label: "Zuschuss barrierefreies Bad", href: "/foerderung/zuschuss-barrierefreies-bad", text: "Pflegekasse, KfW und Steuer" },
          { label: "Bodengleiche Dusche", href: "/ratgeber/bad/bodengleiche-dusche", text: "Technik, Gefälle und Abläufe" },
          { label: "Barrierefreies Bad: unsere Tipps", href: "/news/barrierefreies-bad", text: "Beitrag aus unserem Magazin" },
          { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "Alle Programme im Überblick" },
        ],
      },
    ],
  },
  {
    slug: "leistungen/bad/badinspiration-und-musterbaeder",
    title: "Badinspiration & Musterbäder: Ideen für Ihr Bad | Axtner",
    description:
      "Badideen nach Stil – modern, Landhaus, Japandi oder Spa: Lassen Sie sich inspirieren, besuchen Sie die Musterbäder und öffnen Sie jeden Stil im 3D-Planer.",
    navLabel: "Badinspiration & Musterbäder",
    hero: {
      heading: "Badinspiration und Musterbäder",
      text: "Badimpressionen – wenn Räume zur Wohlfühloase werden. Entdecken Sie Musterbäder für jede Größe, jeden Stil und jedes Budget.",
      image: img("badinspiration", "Designbad mit freistehender Badewanne in warmem Licht"),
      ctas: [
        { label: "Inspiration besprechen", href: "#anfrage" },
        { label: "Im 3D-Planer ausprobieren", href: "/leistungen/planungshilfen/3d-planer" },
      ],
      points: ["Musterbäder in Kaufbeuren und Memmingen", "Fliesen und Armaturen im Original", "Persönliche Beratung mit Termin"],
    },
    answer: {
      question: "Wo finde ich Ideen für mein neues Bad?",
      text: "Ideen finden Sie in unseren Badwelten und Stilrichtungen: Sie zeigen, wie unterschiedlich Bäder je nach Größe, Nutzung und Stil aussehen können. Im 3D-Planer probieren Sie Ihre Richtung dann im eigenen Grundriss aus.",
      facts: [
        { value: "7 Badwelten", label: "vom Familienbad bis zum Wannenbad" },
        { value: "6 Stilrichtungen", label: "mit Materialien, Farben und wozu sie passen" },
        { value: "3D-Planer", label: "Ihren Stil im eigenen Grundriss ausprobieren" },
      ],
    },
    blocks: [
      {
        type: "intro",
        heading: "Badimpressionen – Wenn Räume zur Wohlfühloase werden",
        paragraphs: [
          "Warmes Holz, ruhiger Stein, viel Licht oder ein kräftiger Akzent: Auf dieser Seite finden Sie sieben Badwelten vom Familienbad bis zum Wannenbad, vier Stilrichtungen im Bild und sechs Badstile im Überblick – jeweils mit Materialien, Farben und dem, wozu sie passen.",
          "Musterbäder im Original sehen Sie in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen. Vereinbaren Sie am besten vorher einen Termin, damit wir Sie persönlich beraten können.",
        ],
      },
      {
        type: "gallery",
        heading: "Von welchem Bad träumen Sie?",
        intro: "Scrollen Sie durch unsere Badwelten.",
        items: [
          { title: "Familienbad", text: "Viel Stauraum, Doppelwaschtisch und robuste Oberflächen.", image: img("inspiration-familienbad", "Familienbad mit Doppelwaschtisch und Badewanne", "4:5") },
          { title: "Designbad", text: "Klare Linien, edle Materialien, starke Akzente.", image: img("inspiration-designbad", "Designbad in Anthrazit mit Messingarmaturen", "4:5") },
          { title: "Loftbad", text: "Offen, großzügig, mit industriellem Charakter.", image: img("inspiration-loftbad", "Loftbad mit Sichtbeton und großem Fenster", "4:5") },
          { title: "Luxusbad", text: "Wellness zu Hause mit Regendusche und freistehender Wanne.", image: img("inspiration-luxusbad", "Luxusbad mit Naturstein und freistehender Wanne", "4:5") },
          { title: "Duschbad", text: "Kompakt und clever – perfekt für kleine Räume.", image: img("inspiration-duschbad", "Kompaktes Duschbad mit Glaswand", "4:5") },
          { title: "Barrierefreies Bad", text: "Komfort und Sicherheit ohne Kompromisse beim Design.", image: img("inspiration-barrierefrei", "Barrierefreies Bad in hellen Holztönen", "4:5") },
          { title: "Wannenbad", text: "Für alle, die gerne entspannt baden.", image: img("inspiration-wannenbad", "Wannenbad mit Fensterblick", "4:5") },
        ],
      },
      {
        type: "photoCards",
        eyebrow: "Stilrichtungen",
        heading: "Vier Richtungen, vier Stimmungen",
        intro: "Dieselbe Raumgröße, ganz verschiedene Bäder: Materialien und Farben bestimmen, wie ein Bad wirkt.",
        items: [
          { title: "Modern", text: "Große Fliesenformate, Weiß, Grau und Schwarz, matte Armaturen.", image: img("stil-modern", "Modernes Bad mit großformatigen grauen Fliesen und schwarzen Armaturen", "4:3"), href: "/badinspiration/modern" },
          { title: "Natürlich", text: "Eichenholz, Naturstein und Pflanzen – warm und ruhig.", image: img("stil-natuerlich", "Bad mit Eichenholz-Waschtisch, Natursteinfliesen und Pflanzen", "4:3") },
          { title: "Klassisch", text: "Freistehende Wanne, helle Wandpaneele, zeitlose Formen.", image: img("stil-klassisch", "Klassisches Bad mit freistehender Wanne und hellen Wandpaneelen", "4:3") },
          { title: "Mutig", text: "Grüne Wandfliesen, Terrazzo und Messing – mit starkem Akzent.", image: img("stil-abwechslungsreich", "Bad mit grünen Wandfliesen, Terrazzo-Boden und Messingarmaturen", "4:3") },
        ],
      },
      {
        type: "prose",
        heading: "Badstile im Überblick",
        intro: "Sechs Stilrichtungen, die wir häufig planen – und worauf es bei jeder ankommt.",
        nodes: [
          {
            type: "table",
            caption: "Badstile und ihre typischen Merkmale",
            head: ["Stil", "Materialien und Farben", "Passt gut zu"],
            rows: [
              ["[Modern](/badinspiration/modern)", "große Fliesenformate, Weiß, Grau, Schwarz, matte Armaturen", "klaren Grundrissen, Neubau und Sanierung"],
              ["[Landhaus](/badinspiration/landhaus)", "Holz, Naturstein, warme Weißtöne, Retro-Armaturen", "Altbau, Bauernhaus, ländlicher Umgebung"],
              ["[Japandi](/badinspiration/japandi)", "helles Holz, Naturtöne, wenige ruhige Formen", "Menschen, die Ruhe und Ordnung suchen"],
              ["[Spa und Wellness](/badinspiration/spa-wellness)", "Stein, dunkle Töne, Regendusche, indirektes Licht", "großen Bädern, Dachgeschoss mit Platz"],
              ["Skandinavisch", "Weiß, helles Holz, Pastell, viel Licht", "kleinen Bädern, die größer wirken sollen"],
              ["Industrial", "Beton- und Metalloptik, Schwarz, Glas mit Rahmen", "Loft, offene Grundrisse, Umbauten"],
            ],
          },
          {
            type: "p",
            text: "Wie Sie ein kleines Bad mit dem passenden Stil größer wirken lassen, erklärt der Ratgeber [Kleines Bad gestalten](/ratgeber/bad/kleines-bad-gestalten). Aktuelle Entwicklungen bei Farben und Formen finden Sie unter [Badtrends](/ratgeber/bad/badtrends).",
          },
        ],
      },
      {
        type: "textImage",
        heading: "Welche Farben und Materialien wünschen Sie sich in Ihrem Bad?",
        subheading: "Materialien im 3D-Planer und in der Ausstellung",
        paragraphs: [
          "Warme Holztöne, ruhige Steinoptik oder ein kräftiger Akzent: Im 3D-Planer und in der Ausstellung probieren Sie Materialien direkt aus.",
          "Fliesen, Möbel und Armaturen sollten aufeinander abgestimmt sein. Wählen Sie zuerst die größte Fläche – meist die Bodenfliese – und richten Sie Möbel und Wandflächen danach aus.",
        ],
        image: img("materialien", "Fliesen- und Holzmuster auf einem Tisch", "4:3"),
        cta: { label: "Im 3D-Planer ausprobieren", href: "/leistungen/planungshilfen/3d-planer" },
      },
      {
        type: "photoCards",
        eyebrow: "Details",
        heading: "Die Details, die ein Bad prägen",
        intro: "Oft sind es Waschplatz, Licht und Oberflächen, die aus einem Bad Ihr Bad machen.",
        items: [
          { title: "Fugenlose Oberflächen", text: "Ruhige, großzügige Flächen ohne Fugen – pflegeleicht an Wand und Boden.", image: img("ratgeber-bad-bad-ohne-fliesen", "Fugenloses Bad mit warmgrauer Spachteloberfläche, Holzwaschtisch und bodengleicher Dusche", "4:3"), href: "/ratgeber/bad/bad-ohne-fliesen" },
          { title: "Der Waschplatz", text: "Möbel, Waschtisch und Spiegel als Einheit.", image: img("ratgeber-bad-badmoebel-auswahl", "Wandhängender Waschtischunterschrank in Eiche mit beleuchtetem Spiegel", "4:3"), href: "/ratgeber/bad/badmoebel-auswahl" },
          { title: "Armaturen als Akzent", text: "Mattschwarz, Messing oder Chrom: Kleine Teile mit großer Wirkung.", image: img("news-schwarze-armaturen", "Mattschwarze Waschtischarmatur vor heller Wand", "4:3") },
          { title: "Licht", text: "Spiegellicht, indirektes Licht und warmes Grundlicht.", image: img("ratgeber-bad-badbeleuchtung-planen", "Bad am Abend mit beleuchtetem Spiegel und indirektem Licht", "4:3"), href: "/ratgeber/bad/badbeleuchtung-planen" },
          { title: "Wärme im Bad", text: "Ein Handtuchheizkörper, der zum Bad passt.", image: img("ratgeber-bad-badheizkoerper", "Anthrazitfarbener Handtuchheizkörper neben einem Waschtisch aus Eiche", "4:3"), href: "/ratgeber/bad/badheizkoerper" },
        ],
      },
      {
        type: "band",
        text: "Musterbäder im Original sehen? In den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen beraten wir Sie persönlich – am besten mit Termin.",
        link: { label: "Termin anfragen", href: "#anfrage" },
      },
      {
        type: "steps",
        heading: "Von der Idee zu Ihrem Bad",
        intro: "So wird aus einem Bild im Kopf ein Bad, das zu Ihrem Grundriss passt.",
        items: [
          { title: "Inspiration sammeln", text: "Sammeln Sie Bilder von Bädern, die Ihnen gefallen, und achten Sie auf Gemeinsamkeiten bei Farben und Materialien." },
          { title: "Im 3D-Planer ausprobieren", text: "Wählen Sie beim automatischen Einrichten einen Stil – der Planer stellt passende Objekte und Materialien in Ihren Grundriss." },
          { title: "Im Original ansehen", text: "In den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen sehen Sie Fliesen, Möbel und Armaturen im Original." },
          { title: "Aufmaß und Angebot", text: "Wir messen bei Ihnen auf und erstellen ein verbindliches Angebot." },
        ],
      },
      {
        type: "einwaende",
        heading: "Schöne Bilder, aber passt das zu mir?",
        items: [
          {
            einwand: "Musterbäder sind schön, aber mein Bad hat einen ganz anderen Grundriss.",
            antwort: "Im 3D-Planer wählen Sie beim automatischen Einrichten einen Stil, und der Planer stellt passende Objekte und Materialien in Ihren eigenen Grundriss. Danach passen Sie alles nach Ihren Wünschen an.",
            link: { label: "Stil im 3D-Planer ausprobieren", href: "/leistungen/planungshilfen/3d-planer" },
          },
          {
            einwand: "Ein Designbad sprengt unser Budget.",
            antwort: "Was ein Bad kostet, hängt vor allem von Ausstattung und Umfang ab. Einen Kostenrahmen erhalten Sie mit dem Bad-Budgetkalkulator, ein verbindliches Angebot nach dem Aufmaß bei Ihnen.",
            link: { label: "Preisrahmen berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
          },
        ],
      },
      {
        type: "anfrage",
        accent: "wasser",
        heading: "Welches Bad schwebt Ihnen vor?",
        intro: "Erzählen Sie uns kurz, was Sie anspricht – dann besprechen wir Ihre Ideen und den nächsten Schritt.",
        thema: "Badinspiration",
        submit: "Inspiration besprechen",
        fragen: [
          { id: "stil", label: "Welcher Stil spricht Sie an?", options: ["Modern", "Landhaus", "Japandi", "Spa und Wellness", "Skandinavisch", "Industrial", "Noch offen"], required: true },
          { id: "groesse", label: "Wie groß ist Ihr Bad ungefähr?", options: ["Bis 8 m²", "8 bis 15 m²", "Über 15 m²", "Weiß ich nicht"] },
          { id: "planer", label: "Haben Sie den 3D-Planer schon genutzt?", options: ["Ja, mein Entwurf ist fertig", "Noch nicht", "Ich hätte gern Hilfe dabei"] },
        ],
        danach: [
          "Wir rufen Sie an und besprechen Ihre Ideen.",
          "Auf Wunsch sehen Sie Bäder und Materialien in der ELEMENTS-Ausstellung im Original.",
          "Nach dem Aufmaß erhalten Sie ein verbindliches Angebot.",
        ],
      },
      {
        type: "faq",
        heading: "Fragen zur Badgestaltung",
        items: [
          { question: "Wo kann ich mir Musterbäder ansehen?", answer: "In den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen sehen Sie Bäder, Fliesen, Möbel und Armaturen im Original. Vereinbaren Sie am besten vorher einen Termin, damit wir Sie persönlich beraten können." },
          { question: "Welche Farben lassen ein kleines Bad größer wirken?", answer: "Helle, matte Töne an Wand und Boden, große Fliesenformate mit wenigen Fugen und durchgehende Bodenbeläge bis in die Dusche. Eine Glasabtrennung statt Vorhang und wandhängende Möbel verstärken den Effekt." },
          { question: "Wie finde ich meinen Badstil?", answer: "Sammeln Sie Bilder von Bädern, die Ihnen gefallen, und achten Sie auf Gemeinsamkeiten bei Farben und Materialien. Im 3D-Planer können Sie verschiedene Stile in Ihrem eigenen Grundriss vergleichen." },
        ],
      },
      {
        type: "productList",
        heading: "Produkte unserer Partner",
        intro: "Eine Auswahl an Badmöbeln, Waschtischen und Waschtischarmaturen, die wir für Sie planen und montieren. Die Links führen zu den Seiten der Hersteller.",
        items: [
          { title: "KLUDI Icos Waschtischunterschrank weiß", url: "https://kludi.com/de-de/bathroom/waschbereich/bathroom-furnitures" },
          { title: "KEUCO Edition Art 11 Badmöbel sandfarben", url: "https://www.keuco.com/de_de/produkte/serien/edition-11-art/" },
          { title: "KEUCO Edition Art 11 Badmöbel smoke", url: "https://www.keuco.com/de_de/produkte/serien/edition-11-art/" },
          { title: "KALDEWEI Miena Waschtischschale rund weiß", url: "https://www.kaldewei.de/produkte/waschtische/detail/product/miena-waschtisch-schale-1/" },
          { title: "burgbad Badmöbel Sinea 3.0 Eiche", url: "https://burgbad.de/de/badmoebel/serien/sinea-30/" },
          { title: "burgbad Badmöbel Sinea 3.0 salbeigrau", url: "https://burgbad.de/de/badmoebel/serien/sinea-30/" },
          { title: "burgbad Badmöbel Moto farbig", url: "https://burgbad.de/de/badmoebel/serien/moto/" },
          { title: "burgbad Badmöbel Moto weiß", url: "https://burgbad.de/de/badmoebel/serien/moto/" },
          { title: "burgbad Badmöbel Moto Holz", url: "https://burgbad.de/de/badmoebel/serien/moto/" },
          { title: "burgbad Badmöbel Fiumo 2.0", url: "https://burgbad.de/de/badmoebel/serien/fiumo-20/" },
          { title: "KEUCO Plan blue Waschtischarmatur", url: "https://www.keuco.com/de_de/katalog/products/53916010201-config/#53916370201" },
          { title: "GESSI Emporio Waschtischarmatur", url: "https://www.gessi.com/en/emporio/via-meravigli" },
          { title: "GESSI Habito Waschtischarmatur", url: "https://www.gessi.com/de/bad/habito" },
          { title: "KEUCO Ipos Waschtischarmatur", url: "https://www.keuco.com/de_de/produkte/serien/ipos/" },
          { title: "GESSI Emporio Waschtischarmatur schwarz", url: "https://www.gessi.com/de/" },
          { title: "GESSI Ventaglio Waschtischarmatur", url: "https://www.gessi.com/de/bad/ventaglio" },
          { title: "GESSI Inverso Waschtischarmatur", url: "https://www.gessi.com/de/bad/inverso" },
        ],
      },
      {
        type: "cta",
        heading: "Ihr Musterbad, Ihr Budget",
        text: "Sie wissen schon, welches Bad Sie anspricht? Berechnen Sie den Preisrahmen oder sprechen Sie direkt mit uns.",
        primary: { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
        secondary: { label: "Inspiration besprechen", href: "#anfrage" },
        image: img("bad-budget", "Helles, modernes Bad mit bodengleicher Dusche und Holzwaschtisch", "4:3"),
      },
      {
        type: "related",
        heading: "Weiterlesen",
        items: [
          { label: "Badsanierung: der große Ratgeber", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf" },
          { label: "Kleines Bad gestalten", href: "/ratgeber/bad/kleines-bad-gestalten", text: "Ideen für wenig Fläche" },
          { label: "Virtueller Showroom", href: "/leistungen/planungshilfen/elements-plus", text: "Stile und Marken entdecken" },
          { label: "3D-Planer", href: "/leistungen/planungshilfen/3d-planer", text: "Ihren Stil im eigenen Grundriss" },
        ],
      },
    ],
  },
];
