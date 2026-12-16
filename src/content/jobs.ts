import type { JobOpening } from "@/lib/data/types";

/*
 * Job openings – titles and slugs from the audit (the 7 root-level URLs and /jobs/kaufmnnischermitarbeitermwd are kept).
 * Texts are draft copy (VERIFY with Axtner). datePosted is a placeholder.
 */
const benefits = [
  "Unbefristete Festanstellung in einem traditionsreichen Familienbetrieb",
  "Moderne Werkzeuge, Dienstfahrzeug und Arbeitskleidung",
  "Weiterbildungen bei Herstellern und Fachverbänden",
  "Kollegiales Team und kurze Entscheidungswege",
  "Faire Bezahlung und geregelte Arbeitszeiten",
];

const base = { employmentType: "FULL_TIME" as const, datePosted: "2026-11-01", benefits };

export const jobs: JobOpening[] = [
  {
    ...base,
    slug: "anlagenmechaniker-shk-mwd",
    title: "Anlagenmechaniker SHK (m/w/d)",
    description: "Anlagenmechaniker SHK (m/w/d) in Bad Wörishofen gesucht: Montage von Heizung, Sanitär und Bad in einem Familienbetrieb mit Tradition. Jetzt schnell bewerben.",
    intro: "Sie installieren Heizungs- und Sanitäranlagen mit Sorgfalt und haben Spaß an Abwechslung? Dann verstärken Sie unser Team.",
    tasks: ["Montage von Heizungs-, Sanitär- und Lüftungsanlagen", "Badmodernisierungen von A bis Z", "Inbetriebnahme und Einweisung von Kunden"],
    profile: ["Abgeschlossene Ausbildung als Anlagenmechaniker SHK", "Selbstständige, saubere Arbeitsweise", "Führerschein Klasse B"],
  },
  {
    ...base,
    slug: "kundendienst-shk-mwd",
    title: "Kundendienst SHK (m/w/d)",
    description: "Kundendienstmonteur SHK (m/w/d) in Bad Wörishofen: Wartung, Störungsbehebung und Service an Heizungsanlagen. Abwechslungsreich und fair bezahlt – jetzt bewerben.",
    intro: "Sie finden jeden Fehler und erklären Kunden gern, was Sie tun? Im Kundendienst sind Sie unser Gesicht beim Kunden.",
    tasks: ["Wartung und Inspektion von Heizungsanlagen", "Fehlersuche und Störungsbeseitigung", "Beratung der Kunden vor Ort"],
    profile: ["Ausbildung im SHK-Handwerk", "Erfahrung mit Öl-, Gas- oder Wärmepumpentechnik von Vorteil", "Freundliches Auftreten"],
  },
  {
    ...base,
    slug: "monteur-shk-mwd",
    title: "Monteur SHK (m/w/d)",
    description: "Monteur SHK (m/w/d) in Bad Wörishofen gesucht: Installation von Sanitär- und Heizungstechnik in Neubau und Sanierung. Gutes Team, faire Bezahlung – jetzt bewerben.",
    intro: "Sie packen gern an und arbeiten gern im Team? In der Montage sind Sie auf unseren Baustellen in der Region unterwegs.",
    tasks: ["Installation von Sanitär- und Heizungstechnik", "Arbeiten im Neubau und bei Sanierungen", "Unterstützung bei Badmodernisierungen"],
    profile: ["Handwerkliche Ausbildung oder Erfahrung im SHK-Bereich", "Zuverlässigkeit und Teamgeist", "Führerschein Klasse B"],
  },
  {
    ...base,
    slug: "jobs/kaufmnnischermitarbeitermwd",
    title: "Kaufmännischer Mitarbeiter (m/w/d)",
    description: "Kaufmännischer Mitarbeiter (m/w/d) in Bad Wörishofen: Auftragsabwicklung, Terminplanung und Kundenkontakt in einem SHK-Familienbetrieb. Jetzt bewerben.",
    intro: "Sie behalten den Überblick und organisieren gern? Im Büro halten Sie unseren Technikern den Rücken frei.",
    tasks: ["Auftragsabwicklung und Rechnungsstellung", "Terminplanung für Monteure und Kundendienst", "Telefon- und E-Mail-Kontakt mit Kunden"],
    profile: ["Kaufmännische Ausbildung", "Sicherer Umgang mit MS Office", "Organisationstalent und Freundlichkeit"],
  },
  {
    ...base,
    slug: "oel-und-gasfeuerungsmonteur-mwd",
    title: "Öl- und Gasfeuerungsmonteur (m/w/d)",
    description: "Öl- und Gasfeuerungsmonteur (m/w/d) in Bad Wörishofen: Inbetriebnahme, Wartung und Service von Brennern und Kesseln. Unbefristet und fair bezahlt – jetzt bewerben.",
    intro: "Brenner und Kessel sind Ihr Fachgebiet? Dann bringen Sie Ihr Wissen in unser Serviceteam ein.",
    tasks: ["Inbetriebnahme und Wartung von Öl- und Gasbrennern", "Abgasmessungen und Einstellarbeiten", "Störungsbeseitigung beim Kunden"],
    profile: ["Ausbildung im SHK- oder Feuerungsbereich", "Erfahrung mit Brennertechnik", "Eigenverantwortliches Arbeiten"],
  },
  {
    ...base,
    slug: "monteur-heizungstechnik-mwd",
    title: "Monteur Heizungstechnik (m/w/d)",
    description: "Monteur Heizungstechnik (m/w/d) in Bad Wörishofen: Montage von Wärmepumpen, Hybrid- und Gasheizungen. Moderne Technik und ein starkes Team – jetzt bewerben.",
    intro: "Wärmepumpe, Hybrid oder Pellets – Sie wollen die Wärmewende mit anpacken? Dann sind Sie bei uns richtig.",
    tasks: ["Montage moderner Heizsysteme", "Hydraulischer Abgleich und Inbetriebnahme", "Austausch alter Heizungsanlagen"],
    profile: ["Ausbildung im Bereich Heizungstechnik", "Interesse an erneuerbaren Energien", "Führerschein Klasse B"],
  },
  {
    ...base,
    slug: "anlagenmechaniker-heizungstechnik-mwd",
    title: "Anlagenmechaniker Heizungstechnik (m/w/d)",
    description: "Anlagenmechaniker Heizungstechnik (m/w/d) in Bad Wörishofen gesucht: Planung und Montage moderner Heizsysteme im Familienbetrieb. Jetzt schnell bewerben.",
    intro: "Sie sind Profi für Heizungstechnik und wollen Verantwortung übernehmen? Wir freuen uns auf Sie.",
    tasks: ["Montage und Inbetriebnahme von Heizungsanlagen", "Einbindung von Solarthermie und Photovoltaik", "Kundenberatung auf der Baustelle"],
    profile: ["Abgeschlossene Ausbildung als Anlagenmechaniker", "Erfahrung mit Wärmepumpen von Vorteil", "Teamfähigkeit"],
  },
  {
    ...base,
    slug: "anlagenmechaniker-sanitaertechnik-mwd",
    title: "Anlagenmechaniker Sanitärtechnik (m/w/d)",
    description: "Anlagenmechaniker Sanitärtechnik (m/w/d) in Bad Wörishofen: Badsanierungen und Trinkwasserinstallationen mit Qualitätsanspruch. Jetzt bewerben bei Axtner GmbH.",
    intro: "Schöne Bäder und saubere Installationen sind Ihre Leidenschaft? Dann bauen Sie mit uns Bäder zum Wohlfühlen.",
    tasks: ["Badsanierungen und Vorwandinstallationen", "Trinkwasser- und Abwasserinstallation", "Montage von Sanitärobjekten und Armaturen"],
    profile: ["Abgeschlossene Ausbildung als Anlagenmechaniker SHK", "Sinn für Ordnung und Qualität", "Führerschein Klasse B"],
  },
];
