/** Home section 11: Wartung & Service. Generic, no prices, intervals or legal claims. */
export const wartungContent = {
  title: "Einmal durchs Jahr, einmal gründlich nachgesehen",
  lead: "Eine Heizung arbeitet viele Monate im Hintergrund. Bei der Wartung sehen wir nach, ob alles sauber, dicht und richtig eingestellt ist, bevor aus einer Kleinigkeit ein Ausfall wird.",
  why: {
    heading: "Warum sich das lohnt",
    items: [
      "Eine sauber eingestellte Anlage braucht in der Regel weniger Energie.",
      "Verschleiß fällt auf, bevor die Heizung an einem kalten Tag stehen bleibt.",
      "Sie wissen nach dem Termin, in welchem Zustand Ihre Anlage ist.",
    ],
  },
  included: {
    heading: "Was typischerweise dazugehört",
    items: [
      "Sichtprüfung der Anlage und der Sicherheitseinrichtungen",
      "Reinigen der Teile, die im Betrieb verschmutzen",
      "Prüfen von Anlagendruck und Einstellungen",
      "Ein Protokoll mit Hinweisen, was als Nächstes ansteht",
    ],
    note: "Der genaue Umfang richtet sich nach Ihrem Heizsystem und den Vorgaben des Herstellers.",
  },
  cta: { label: "Wartung anfragen", href: "/leistungen/heizung/wartung-und-service" },
  months: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
};

export type WartungContent = typeof wartungContent;
