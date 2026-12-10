/**
 * Home section 18: FAQ.
 * `answer` is shown on the page. `pruefen` marks a fact Axtner still has to confirm (shown as a visible marker, never in JSON-LD).
 * `ldAnswer` is the plain text for FAQPage JSON-LD; items without it are left out of the structured data.
 */
export type HomeFaqItem = {
  id: string;
  question: string;
  answer: string[];
  pruefen?: string;
  link?: { label: string; href: string };
  ldAnswer?: string;
};

export const faqContent: { title: string; intro: string; items: HomeFaqItem[] } = {
  title: "Was viele vor dem ersten Anruf wissen möchten",
  intro: "Kurze, ehrliche Antworten. Wo es auf Ihr Haus ankommt, sagen wir das dazu.",
  items: [
    {
      id: "bad-kosten",
      question: "Was kostet ein neues Bad?",
      answer: [
        "Das hängt vor allem von der Raumgröße, der Ausstattung und dem Zustand der Leitungen ab. Einen ersten Rahmen zeigt Ihnen unser Bad-Budgetkalkulator.",
        "Einen verbindlichen Preis nennen wir Ihnen, wenn wir Ihr Bad gesehen haben.",
      ],
      link: { label: "Zum Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
      ldAnswer:
        "Das hängt vor allem von der Raumgröße, der Ausstattung und dem Zustand der Leitungen ab. Einen ersten Rahmen zeigt der Bad-Budgetkalkulator auf unserer Website. Einen verbindlichen Preis nennen wir, wenn wir das Bad gesehen haben.",
    },
    {
      id: "bad-dauer",
      question: "Wie lange dauert eine Badsanierung?",
      answer: [
        "Die Dauer richtet sich nach dem Umfang: Bleiben die Leitungen, wo sie sind, geht es schneller, als wenn der Grundriss sich ändert. Dazu kommen Trocknungszeiten und die Lieferzeit der ausgewählten Produkte.",
        "Mit dem Angebot erhalten Sie einen Zeitplan für Ihr Bad.",
      ],
      pruefen: "typische Dauer einer Badsanierung bei Axtner; Zeitplan im Angebot bestätigen",
      link: { label: "Ratgeber: Ablauf und Dauer einer Badsanierung", href: "/ratgeber/bad/badsanierung-ablauf-dauer" },
      ldAnswer:
        "Die Dauer richtet sich nach dem Umfang: Bleiben die Leitungen, wo sie sind, geht es schneller, als wenn der Grundriss sich ändert. Dazu kommen Trocknungszeiten und die Lieferzeit der ausgewählten Produkte.",
    },
    {
      id: "bad-planen",
      question: "Kann ich mein Bad vorher selbst planen?",
      answer: [
        "Ja. Mit unserem 3D-Planer zeichnen Sie Ihren Raum, stellen Dusche, Wanne, Waschtisch und WC hinein und sehen das Ergebnis in 3D. Ihren Entwurf können Sie uns als Grundlage für das Gespräch schicken.",
      ],
      link: { label: "Zum 3D-Planer", href: "/leistungen/planungshilfen/3d-planer" },
      ldAnswer:
        "Ja. Mit unserem 3D-Planer zeichnen Sie Ihren Raum, stellen Dusche, Wanne, Waschtisch und WC hinein und sehen das Ergebnis in 3D. Den Entwurf können Sie uns als Grundlage für das Gespräch schicken.",
    },
    {
      id: "heizung-wahl",
      question: "Welche Heizung passt zu meinem Haus?",
      answer: [
        "Das entscheidet sich an Ihrem Gebäude: wie gut es gedämmt ist, welche Heizkörper oder Flächenheizungen vorhanden sind und wie viel Platz es gibt. Eine pauschale Antwort wäre nicht seriös.",
        "Mit dem Heizungsanfrage-Assistenten geben Sie uns die wichtigsten Angaben vorab. Danach sehen wir uns die Anlage bei Ihnen an.",
      ],
      link: { label: "Zum Heizungsanfrage-Assistenten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
      ldAnswer:
        "Das entscheidet sich am Gebäude: wie gut es gedämmt ist, welche Heizkörper oder Flächenheizungen vorhanden sind und wie viel Platz es gibt. Mit dem Heizungsanfrage-Assistenten auf unserer Website geben Sie uns die wichtigsten Angaben vorab, danach sehen wir uns die Anlage vor Ort an.",
    },
    {
      id: "heizung-foerderung",
      question: "Gibt es Förderung für eine neue Heizung?",
      answer: [
        "Für den Heizungstausch gibt es staatliche Förderprogramme. Bedingungen und Höhe ändern sich immer wieder, deshalb nennen wir hier keine Zahlen.",
        "Den aktuellen Stand und was Sie vor dem Auftrag beachten müssen, finden Sie auf unserer Seite zur Heizungsförderung.",
      ],
      link: { label: "Förderung für die Heizung", href: "/leistungen/heizung/foerderung-heizung" },
      ldAnswer:
        "Für den Heizungstausch gibt es staatliche Förderprogramme. Bedingungen und Höhe ändern sich immer wieder. Den aktuellen Stand und was vor dem Auftrag zu beachten ist, zeigt unsere Seite zur Heizungsförderung.",
    },
    {
      id: "heizung-wartung",
      question: "Muss meine Heizung regelmäßig gewartet werden?",
      answer: [
        "Eine regelmäßige Wartung hält die Anlage sauber und richtig eingestellt und zeigt Verschleiß, bevor er zum Ausfall führt. In welchem Abstand sie sinnvoll ist, hängt vom Heizsystem und den Vorgaben des Herstellers ab.",
      ],
      pruefen: "empfohlener Wartungsabstand und Wartungsvertrag bei Axtner",
      link: { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
      ldAnswer:
        "Eine regelmäßige Wartung hält die Anlage sauber und richtig eingestellt und zeigt Verschleiß, bevor er zum Ausfall führt. In welchem Abstand sie sinnvoll ist, hängt vom Heizsystem und den Vorgaben des Herstellers ab.",
    },
    {
      id: "einzugsgebiet",
      question: "In welchen Orten ist Axtner tätig?",
      answer: [
        "Unser Betrieb sitzt in Bad Wörishofen. Ob wir auch zu Ihnen kommen, klären wir am schnellsten in einem kurzen Anruf oder über das Kontaktformular.",
      ],
      pruefen: "Einzugsgebiet (Orte oder Umkreis) von Axtner bestätigen",
      link: { label: "Kontakt aufnehmen", href: "/kontakt" },
      // No ldAnswer: the service area is not confirmed, so this item stays out of the structured data.
    },
    {
      id: "heizung-stoerung",
      question: "Meine Heizung ist ausgefallen. Was kann ich tun?",
      answer: [
        "Prüfen Sie zuerst, ob die Anlage eingeschaltet ist, ob das Display eine Fehlermeldung zeigt und ob der Anlagendruck stimmt. Notieren Sie einen angezeigten Fehlercode.",
        "Hilft das nicht, melden Sie sich bei uns. Je genauer Sie Hersteller, Baujahr und Fehler beschreiben, desto besser können wir uns vorbereiten.",
      ],
      pruefen: "Erreichbarkeit im Störfall, Notdienst außerhalb der Öffnungszeiten",
      link: { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
      ldAnswer:
        "Prüfen Sie zuerst, ob die Anlage eingeschaltet ist, ob das Display eine Fehlermeldung zeigt und ob der Anlagendruck stimmt. Notieren Sie einen angezeigten Fehlercode. Hilft das nicht, melden Sie sich bei uns und nennen Sie Hersteller, Baujahr und Fehler.",
    },
  ],
};
