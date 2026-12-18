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
        "Die Heizungsförderung der KfW (Programm 458) setzt sich aus einer **Grundförderung** von {{f:beg-heizung-grund}} und Boni zusammen: dem **Klimageschwindigkeitsbonus** von {{f:beg-heizung-klimabonus}} und dem **Einkommensbonus** von {{f:beg-heizung-einkommensbonus}}. Zusammen sind in der Regel höchstens {{f:beg-heizung-max-quote}} möglich, bei einem zu versteuernden Haushaltseinkommen bis 30.000 € (mit Kind unter 18 Jahren bis 40.000 €) bis zu {{f:beg-heizung-max-quote-niedrig}}. Gerechnet wird auf förderfähige Kosten von bis zu {{f:beg-heizung-kosten-max}} für die erste Wohneinheit.",
        "Geben Sie unten Ihre Kosten und Ihre Situation ein. Der Rechner zeigt sofort, welche Bausteine greifen und wie hoch der Zuschuss ungefähr ausfällt. Was dahintersteht, erklärt unser Ratgeber [Heizungsförderung](/foerderung/heizungsfoerderung).",
        "**Wenn Sie erst später beantragen:** Ab dem 01.02.2027 sinken der Klimageschwindigkeitsbonus auf {{f:beg-heizung-klimabonus-2027}} und die förderfähigen Kosten für die erste Wohneinheit auf {{f:beg-heizung-kosten-2027}}. Für Wärmepumpen sinkt außerdem im Laufe des 1. Quartals 2027 die Grundförderung auf {{f:beg-wp-grund-2027}}; Geräte mit Ursprung in der EU erhalten dann zusätzlich {{f:beg-wp-eu-bonus-2027}}. Der genaue Starttag dafür steht noch nicht fest. Es zählt der Tag, an dem Sie den Antrag stellen.",
      ]}
      methode={[
        "Der Rechner addiert die Fördersätze, für die Sie nach Ihren Angaben in Frage kommen, und begrenzt die Summe auf den Höchstfördersatz. Diesen Satz wendet er auf Ihre Kosten an – höchstens bis zur Obergrenze der förderfähigen Kosten. Sie steigt mit der Zahl der Wohnungen: {{f:beg-heizung-kosten-max}} für die erste, je {{f:beg-heizung-kosten-we2}} für die zweite bis sechste und je {{f:beg-heizung-kosten-we7}} ab der siebten.",
        "Den Klimageschwindigkeitsbonus rechnet er nur ein, wenn Sie das Haus selbst bewohnen und eine Öl-, Kohle-, Gasetagen- oder Nachtspeicherheizung ersetzen – oder eine Gas- oder Biomasseheizung, die mindestens das hinterlegte Mindestalter erreicht hat. Den Einkommensbonus gibt es ebenfalls nur für selbst nutzende Eigentümer. Lebt ein Kind unter 18 Jahren mit Kindergeldanspruch im Haushalt, liegen die Einkommensgrenzen um 10.000 € höher.",
        "In einem Haus mit mehreren Wohnungen gilt die Grundförderung für das ganze Haus, die Boni gelten nur für die Wohnung, die Sie selbst bewohnen. Dafür verteilt der Rechner die Kosten wie die KfW gleichmäßig auf alle Wohnungen.",
      ]}
      formeln={[
        "förderfähige Kosten = min(Ihre Kosten; Kostenobergrenze des Hauses)",
        "Bonussatz = min(Klimabonus + Einkommensbonus; Höchstfördersatz − Grundförderung)",
        "Zuschuss = förderfähige Kosten × Grundförderung + (förderfähige Kosten ÷ Wohnungen) × Bonussatz",
        "Eigenanteil = Ihre Kosten − Zuschuss",
      ]}
      annahmen={IDS.heizungsfoerderung}
      grenzen={[
        "Die Fördersätze haben den Stand 12/2026 und ändern sich. Lesen Sie vor dem Antrag die aktuellen Bedingungen auf der Produktseite der KfW.",
        "Der Rechner gilt für private Eigentümer eines ganzen Hauses. Eigentumswohnungen, bei denen der Miteigentumsanteil zählt, und Häuser im Eigentum von Unternehmen bildet er nicht ab.",
        "Einen Effizienzbonus für Wärmepumpen enthält die geltende Richtlinie nicht mehr (Stand 12/2026). Einen möglichen Zuschlag für Biomasseheizungen rechnet der Rechner nicht ein.",
        "Ob Ihre Heizung und Ihre Kosten förderfähig sind, prüft die KfW im Antrag. Der Antrag muss vor Beginn der Arbeiten gestellt werden; einen Liefer- oder Leistungsvertrag mit auflösender oder aufschiebender Bedingung brauchen Sie dafür bereits.",
      ]}
      faq={[
        {
          question: "Wie hoch ist die Heizungsförderung aktuell?",
          answer:
            "Die Grundförderung beträgt {{f:beg-heizung-grund}} der förderfähigen Kosten. Dazu kommen je nach Situation der Klimageschwindigkeitsbonus ({{f:beg-heizung-klimabonus}}) und der Einkommensbonus ({{f:beg-heizung-einkommensbonus}}). Insgesamt sind in der Regel höchstens {{f:beg-heizung-max-quote}} möglich, bei einem zu versteuernden Haushaltseinkommen bis 30.000 € (mit Kind unter 18 Jahren bis 40.000 €) bis zu {{f:beg-heizung-max-quote-niedrig}}.",
        },
        {
          question: "Wer bekommt den Klimageschwindigkeitsbonus?",
          answer:
            "Nur Eigentümer, die ihr Haus selbst bewohnen und eine noch funktionierende Öl-, Kohle-, Gasetagen- oder Nachtspeicherheizung ersetzen – oder eine Gas- oder Biomasseheizung, die seit mindestens 20 Jahren in Betrieb ist. Bei einem Antrag ab dem 01.02.2027 beträgt der Bonus noch {{f:beg-heizung-klimabonus-2027}} und sinkt dann alle sechs Monate um 4 Prozentpunkte; ab dem 01.08.2028 entfällt er.",
        },
        {
          question: "Welche Kosten sind förderfähig?",
          answer:
            "Neben dem Wärmeerzeuger zählen in der Regel Montage, Inbetriebnahme, Demontage und Entsorgung der alten Anlage sowie notwendige Umfeldmaßnahmen wie neue Heizkörper oder ein hydraulischer Abgleich. Angerechnet werden bis zu {{f:beg-heizung-kosten-max}} für die erste Wohneinheit, bei einem Antrag ab dem 01.02.2027 noch {{f:beg-heizung-kosten-2027}}.",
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
