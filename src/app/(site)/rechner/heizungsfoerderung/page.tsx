import { getRechnerParams, RECHNER_STAND } from "@/lib/data/rechner";
import { IDS } from "@/lib/rechner/ids";
import { pageMetadata } from "@/lib/seo";
import { img } from "@/content/images";
import { RechnerPage } from "@/components/rechner/RechnerPage";
import { HeizungsfoerderungRechner } from "@/components/rechner/HeizungsfoerderungRechner";

const TITLE = "Heizungsförderung berechnen: Zuschuss-Rechner | Axtner";
const DESCRIPTION =
  "Wie hoch ist Ihr Zuschuss für die neue Heizung? Grundförderung und Boni auswählen und den Förderbetrag sofort berechnen – unverbindlich, Stand 12/2026.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner/heizungsfoerderung", image: img("foerderung-heizung", "").src });

export default function HeizungsfoerderungPage() {
  const params = getRechnerParams(IDS.heizungsfoerderung);
  return (
    <RechnerPage
      slug="heizungsfoerderung"
      description={DESCRIPTION}
      eyebrow="Förderung berechnen"
      heroText="Grundförderung, Klimageschwindigkeitsbonus und Einkommensbonus: Schätzen Sie Ihren Zuschuss für die neue Heizung in einer Minute."
      intro={[
        "Die Heizungsförderung der KfW (Programm 458) setzt sich aus einer **Grundförderung von {{f:beg-heizung-grund}}** und Boni zusammen: dem **Klimageschwindigkeitsbonus von {{f:beg-heizung-klimabonus}}** und dem **Einkommensbonus von {{f:beg-heizung-einkommensbonus}}**. Zusammen sind höchstens {{f:beg-heizung-max-quote}} möglich, gerechnet auf förderfähige Kosten von bis zu {{f:beg-heizung-kosten-max}} für die erste Wohneinheit.",
        "Geben Sie unten Ihre Kosten und Ihre Situation ein. Der Rechner zeigt sofort, welche Bausteine greifen und wie hoch der Zuschuss ungefähr ausfällt. Was dahintersteht, erklärt unser [Ratgeber Förderung](/foerderung).",
      ]}
      methode={[
        "Der Rechner addiert die Fördersätze, für die Sie nach Ihren Angaben in Frage kommen, und begrenzt die Summe auf den Höchstfördersatz. Diesen Satz wendet er auf Ihre Kosten an – höchstens bis zur Obergrenze der förderfähigen Kosten.",
        "Den Klimageschwindigkeitsbonus rechnet er nur ein, wenn Sie das Haus selbst bewohnen und eine Öl-, Kohle-, Gasetagen- oder Nachtspeicherheizung ersetzen – oder eine Gas- oder Biomasseheizung, die mindestens das hinterlegte Mindestalter erreicht hat. Den Einkommensbonus gibt es ebenfalls nur für selbst nutzende Eigentümer.",
      ]}
      formeln={[
        "Fördersatz = min(Grundförderung + Klimabonus + Einkommensbonus; Höchstfördersatz)",
        "förderfähige Kosten = min(Ihre Kosten; Kostenobergrenze)",
        "Zuschuss = förderfähige Kosten × Fördersatz",
        "Eigenanteil = Ihre Kosten − Zuschuss",
      ]}
      annahmen={IDS.heizungsfoerderung}
      grenzen={[
        "Die Fördersätze stammen aus der KfW-Produktseite und Fachportalen und sind noch nicht abschließend gegen die neu gefasste Förderrichtlinie geprüft (Stand 12/2026).",
        "Weitere Wohneinheiten, Mehrfamilienhäuser, Wohnungseigentümergemeinschaften und Unternehmen bildet der Rechner nicht ab.",
        "Ein möglicher Effizienzbonus für Wärmepumpen und Zuschläge für Biomasseheizungen sind nicht eingerechnet, solange ihre Höhe nach der Reform nicht belegt ist.",
        "Ob Ihre Heizung und Ihre Kosten förderfähig sind, prüft die KfW im Antrag. Der Antrag muss vor Beginn der Arbeiten gestellt werden; einen Liefer- oder Leistungsvertrag mit aufschiebender Bedingung brauchen Sie dafür bereits.",
      ]}
      faq={[
        {
          question: "Wie hoch ist die Heizungsförderung aktuell?",
          answer:
            "Die Grundförderung beträgt {{f:beg-heizung-grund}} der förderfähigen Kosten. Dazu kommen je nach Situation der Klimageschwindigkeitsbonus ({{f:beg-heizung-klimabonus}}) und der Einkommensbonus ({{f:beg-heizung-einkommensbonus}}). Insgesamt sind höchstens {{f:beg-heizung-max-quote}} möglich.",
        },
        {
          question: "Wer bekommt den Klimageschwindigkeitsbonus?",
          answer:
            "Nur Eigentümer, die ihr Haus selbst bewohnen und eine alte fossile Heizung ersetzen – etwa eine Öl-, Kohle-, Gasetagen- oder Nachtspeicherheizung oder eine ältere Gas- oder Biomasseheizung. Laut Fachportalen sinkt der Bonus nach dem 31.01.2027 schrittweise.",
        },
        {
          question: "Welche Kosten sind förderfähig?",
          answer:
            "Neben dem Wärmeerzeuger zählen in der Regel Montage, Inbetriebnahme, Demontage und Entsorgung der alten Anlage sowie notwendige Umfeldmaßnahmen wie neue Heizkörper oder ein hydraulischer Abgleich. Gefördert wird bis zu {{f:beg-heizung-kosten-max}} für die erste Wohneinheit.",
        },
        {
          question: "Ist das Ergebnis verbindlich?",
          answer:
            "Nein. Der Rechner liefert eine unverbindliche Schätzung mit Stand 12/2026. Verbindlich ist allein die Förderzusage der KfW. Wir prüfen Ihren Fall gern und erstellen die Bestätigung zum Antrag – mehr dazu unter [Förderung Heizung](/leistungen/heizung/foerderung-heizung).",
        },
      ]}
      related={[
        { label: "Förderung für Heizung und Bad", href: "/foerderung", text: "Alle Programme, Voraussetzungen und der richtige Zeitpunkt für den Antrag." },
        { label: "Heizungsförderung erklärt", href: "/foerderung/heizungsfoerderung", text: "Zuschüsse, Boni und Antragsablauf im Detail." },
        { label: "Förderantrag mit Axtner", href: "/leistungen/heizung/foerderung-heizung", text: "Wir erstellen die Bestätigung zum Antrag und begleiten Sie bis zur Auszahlung." },
        { label: "Wärmepumpen-Kostenrechner", href: "/rechner/waermepumpe-kosten", text: "Stromkosten pro Jahr und Anschaffung nach Förderung." },
        { label: "Ratgeber Wärmepumpe", href: "/ratgeber/waermepumpe", text: "Kosten, Technik und Eignung im Bestand." },
        { label: "Wärmepumpe: Kosten im Überblick", href: "/ratgeber/waermepumpe/kosten" },
      ]}
      cta={{
        type: "cta",
        heading: "Förderung sichern, bevor Sie beauftragen",
        text: `Der Antrag muss vor dem Start gestellt sein. Beschreiben Sie uns Ihr Haus und Ihre Heizung – wir melden uns mit einer ersten Einschätzung (Stand der Werte: ${RECHNER_STAND}).`,
        primary: { label: "Heizungsanfrage-Assistent starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
      }}
    >
      <HeizungsfoerderungRechner params={params} stand={RECHNER_STAND} />
    </RechnerPage>
  );
}
