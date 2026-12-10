/**
 * Copy for the homepage section "Heizwetter heute" (live temperature and day-ahead electricity price).
 * Texts with "{name}" are templates; the values are filled in from the live data.
 * Nothing here is a measured value: all numbers on the page come from the two sources named below.
 */
export type HeizwetterContent = {
  heading: string;
  intro: string;
  temperature: {
    heading: string;
    /** {zeit} {station} {km} */
    captionStation: string;
    /** {zeit} */
    captionNoStation: string;
    /** {zeit}: shown when only the hourly value is available */
    captionHourly: string;
    /** {min} {minH} {max} {maxH} {min2} {max2} */
    range: string;
    curveNote: string;
    unavailable: string;
    unavailableLink: { label: string; href: string };
    labels: {
      toggleLabel: string;
      today: string;
      tomorrow: string;
      nowMarker: string;
      axisHour: string;
      unit: string;
      /** {tag} */
      scrubLabel: string;
      scrubHint: string;
      /** {h} */
      scrubHour: string;
      /** {tag} {h} {v} */
      scrubSentence: string;
      /** {tag} */
      chartTitle: string;
    };
  };
  price: {
    heading: string;
    sub: string;
    /** {von} {bis} */
    nowCaption: string;
    /** {von} {bis} {v} */
    cheapest: string;
    note: string;
    unavailable: string;
    unavailableLink: { label: string; href: string };
    labels: {
      unit: string;
      axisHour: string;
      cheapMarker: string;
      scrubLabel: string;
      scrubHint: string;
      /** {von} {bis} */
      scrubHour: string;
      /** {von} {bis} {v} */
      scrubSentence: string;
      chartTitle: string;
    };
  };
  meaning: {
    heading: string;
    /** Marks the sentence as a rule of thumb, not a calculation for the visitor's house */
    richtwertLabel: string;
    text: string;
    /** Public source the sentence is based on. `stand` = date of the source and of our check. */
    source: { label: string; name: string; title: string; href: string; stand: string };
    /** Open point, rendered as a visible [PRÜFEN] marker until it is settled */
    pruefen?: string;
    cta: { label: string; href: string };
  };
  /** {zeit} */
  stale: string;
  sources: {
    heading: string;
    /** {zeit} */
    stand: string;
    licence: { label: string; href: string };
    externalHint: string;
    /** Attribution wording as the DWD asks for it ("Quelle: Deutscher Wetterdienst") */
    weather: { text: string; href: string; note: string };
    /** Attribution wording as SMARD asks for it ("Bundesnetzagentur | SMARD.de") */
    price: { prefix: string; text: string; href: string; note: string };
  };
  table: {
    summary: string;
    /** {tag} */
    caption: string;
    hour: string;
    /** {h} */
    hourCell: string;
    tempToday: string;
    tempTomorrow: string;
    priceToday: string;
    empty: string;
  };
};

export const heizwetter: HeizwetterContent = {
  heading: "Heizwetter heute in Bad Wörishofen",
  intro:
    "Wie kalt ist es draußen, und was kostet Strom heute an der Börse? Beide Werte kommen aus amtlichen Quellen. Bei jeder Zahl steht, von wann sie ist.",
  temperature: {
    heading: "Außentemperatur",
    captionStation: "Gemessen um {zeit} Uhr an der DWD-Station {station}, rund {km} km von Bad Wörishofen entfernt.",
    captionNoStation: "Gemessen um {zeit} Uhr an der nächstgelegenen DWD-Station.",
    captionHourly: "Stundenwert für {zeit} Uhr. Ein aktueller Messwert liegt gerade nicht vor.",
    range: "Heute zwischen {min} °C um {minH} Uhr und {max} °C um {maxH} Uhr, morgen zwischen {min2} °C und {max2} °C.",
    curveNote: "Die Kurve zeigt bis jetzt Messwerte der umliegenden DWD-Stationen, danach die Vorhersage.",
    unavailable: "Die Wetterdaten sind gerade nicht erreichbar. Aktuelle Werte finden Sie direkt beim Deutschen Wetterdienst.",
    unavailableLink: { label: "Wetter beim Deutschen Wetterdienst ansehen", href: "https://www.dwd.de/" },
    labels: {
      toggleLabel: "Tag für die Temperaturkurve wählen",
      today: "Heute",
      tomorrow: "Morgen",
      nowMarker: "Jetzt",
      axisHour: "Uhr",
      unit: "°C",
      scrubLabel: "Temperatur nach Uhrzeit ablesen, {tag}",
      scrubHint: "Fahren Sie über die Kurve oder nutzen Sie die Pfeiltasten, um einzelne Stunden abzulesen.",
      scrubHour: "{h} Uhr:",
      scrubSentence: "{tag}, {h} Uhr: {v} °C",
      chartTitle: "Verlauf der Außentemperatur in Bad Wörishofen, {tag}, 0 bis 24 Uhr",
    },
  },
  price: {
    heading: "Strompreis an der Börse",
    sub: "Day-Ahead-Preis für Deutschland und Luxemburg, je Stunde.",
    nowCaption: "Großhandelspreis für die Stunde von {von} bis {bis} Uhr.",
    cheapest: "Am günstigsten sind heute die drei Stunden von {von} bis {bis} Uhr: im Mittel {v} ct/kWh.",
    note: "Das ist der Preis im Großhandel, nicht Ihr Strompreis zu Hause. Dort kommen Netzentgelte, Steuern und Abgaben dazu.",
    unavailable: "Die Strompreise sind gerade nicht erreichbar. Den aktuellen Verlauf finden Sie direkt bei SMARD, der Strommarkt-Plattform der Bundesnetzagentur.",
    unavailableLink: { label: "Strompreise bei SMARD ansehen", href: "https://www.smard.de/" },
    labels: {
      unit: "ct/kWh",
      axisHour: "Uhr",
      cheapMarker: "günstigste drei Stunden",
      scrubLabel: "Strompreis nach Stunde ablesen, heute",
      scrubHint: "Fahren Sie über die Kurve oder nutzen Sie die Pfeiltasten, um einzelne Stunden abzulesen.",
      scrubHour: "{von} bis {bis} Uhr:",
      scrubSentence: "{von} bis {bis} Uhr: {v} ct/kWh",
      chartTitle: "Day-Ahead-Strompreis heute je Stunde, Deutschland und Luxemburg",
    },
  },
  meaning: {
    heading: "Was das für eine Wärmepumpe heißt",
    richtwertLabel: "Richtwert",
    text: "Eine Wärmepumpe arbeitet umso sparsamer, je kleiner der Temperaturunterschied zwischen ihrer Wärmequelle und dem Heizsystem ist. Bei einer Luft-Wärmepumpe ist die Wärmequelle die Außenluft. An kalten Tagen braucht sie deshalb mehr Strom für die gleiche Wärme als an milden.",
    source: {
      label: "Grundlage",
      name: "Umweltbundesamt",
      title: "Umweltfreundliches Heizen dank effizienter Wärmepumpe",
      href: "https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/umweltfreundliches-heizen-dank-effizienter",
      stand: "Stand der Quelle: 04.11.2026, abgerufen am 08.12.2026",
    },
    pruefen:
      "Zahl zur Effizienz bei der heutigen Temperatur (z. B. Arbeitszahl) fehlt bewusst: nur mit belegter Formel oder Herstellerangabe ergänzen",
    cta: { label: "Zur Heizung", href: "/leistungen/heizung" },
  },
  stale: "Die Quelle antwortet gerade nicht. Sie sehen den letzten Stand von {zeit} Uhr.",
  sources: {
    heading: "Quellen und Lizenzen",
    stand: "Stand: {zeit} Uhr",
    licence: { label: "CC BY 4.0", href: "https://creativecommons.org/licenses/by/4.0/deed.de" },
    externalHint: "(externer Link)",
    weather: {
      text: "Quelle: Deutscher Wetterdienst",
      href: "https://www.dwd.de/",
      note: "Abgerufen über Bright Sky, Stundenwerte als Kurve dargestellt.",
    },
    price: {
      prefix: "Quelle:",
      text: "Bundesnetzagentur | SMARD.de",
      href: "https://www.smard.de/",
      note: "Umgerechnet von Euro je Megawattstunde in Cent je Kilowattstunde.",
    },
  },
  table: {
    summary: "Als Tabelle anzeigen",
    caption: "Stundenwerte für {tag}. Die Temperatur gilt zur vollen Stunde, der Strompreis für die Stunde ab dieser Uhrzeit.",
    hour: "Uhrzeit",
    hourCell: "{h} Uhr",
    tempToday: "Temperatur heute (°C)",
    tempTomorrow: "Temperatur morgen (°C)",
    priceToday: "Strompreis heute (ct/kWh)",
    empty: "kein Wert",
  },
};
