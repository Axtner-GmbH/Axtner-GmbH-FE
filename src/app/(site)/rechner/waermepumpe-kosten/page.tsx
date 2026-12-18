import { getRechnerParams, RECHNER_STAND } from "@/lib/data/rechner";
import { IDS } from "@/lib/rechner/ids";
import { pageMetadata } from "@/lib/seo";
import { img } from "@/content/images";
import { RechnerPage } from "@/components/rechner/RechnerPage";
import { WaermepumpeKostenRechner } from "@/components/rechner/WaermepumpeKostenRechner";

const TITLE = "Wärmepumpe Kostenrechner: Preis & Betrieb | Axtner";
const DESCRIPTION =
  "Berechnen Sie Betriebskosten und Anschaffung nach Förderung einer Wärmepumpe für Ihr Haus – mit Ihrem Strompreis, Ihrem Angebot und offen gelegten Annahmen.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner/waermepumpe-kosten", image: img("rechner-waermepumpe", "").src });

export default function WaermepumpeKostenPage() {
  const params = getRechnerParams(IDS.waermepumpeKosten);
  return (
    <RechnerPage
      slug="waermepumpe-kosten"
      description={DESCRIPTION}
      eyebrow="Wärmepumpe kalkulieren"
      heroText="Was kostet der Betrieb einer Wärmepumpe in Ihrem Haus – und was bleibt vom Angebotspreis nach der Förderung?"
      intro={[
        "Die laufenden Kosten einer Wärmepumpe ergeben sich aus drei Zahlen: **Wärmebedarf Ihres Hauses ÷ Jahresarbeitszahl × Strompreis**. Luft-Wasser-Wärmepumpen in Bestandsgebäuden erreichen im Feldtest des Fraunhofer ISE im Mittel eine Jahresarbeitszahl von 3,3 – aus 1 kWh Strom werden also rund 3,3 kWh Wärme.",
        "Ihren Wärmebedarf leitet der Rechner aus Ihrem bisherigen Gas- oder Ölverbrauch ab. Den Strompreis tragen Sie selbst ein, denn Tarife unterscheiden sich stark. Einen pauschalen Anschaffungspreis setzen wir bewusst nicht an: Wenn Sie ein Angebot haben, rechnet der Rechner die Förderung direkt ab. Hintergründe im [Ratgeber Wärmepumpe](/ratgeber/waermepumpe).",
      ]}
      methode={[
        "Aus Ihrem bisherigen Verbrauch (kWh Gas laut Abrechnung oder Liter Heizöl) und dem Jahresnutzungsgrad Ihrer alten Heizung ergibt sich die Wärme, die Ihr Haus pro Jahr tatsächlich braucht. Diese Wärme muss künftig die Wärmepumpe liefern.",
        "Die Jahresarbeitszahl (JAZ) gibt an, wie viel Wärme die Wärmepumpe im Jahresmittel aus einer Kilowattstunde Strom erzeugt. Als Startwert nutzen wir den Mittelwert aus dem Fraunhofer-Feldtest und zeigen zusätzlich die Spanne der gemessenen Anlagen. Wenn Sie ein Angebot eingeben, schätzt der Rechner den Zuschuss mit derselben Logik wie unser [Heizungsförderung-Rechner](/rechner/heizungsfoerderung).",
      ]}
      formeln={[
        "Wärmebedarf (kWh/a) = Verbrauch (kWh, Brennwert) × Jahresnutzungsgrad alt",
        "Heizöl: Verbrauch (kWh) = Liter × Brennwert Heizöl (kWh/l)",
        "Strombedarf (kWh/a) = Wärmebedarf ÷ JAZ",
        "Stromkosten (€/a) = Strombedarf × Strompreis (ct/kWh) ÷ 100",
        "Eigenanteil = Angebotspreis − Zuschuss (siehe Heizungsförderung-Rechner)",
      ]}
      annahmen={IDS.waermepumpeKosten}
      grenzen={[
        "Die tatsächliche Jahresarbeitszahl hängt von Vorlauftemperatur, Heizflächen, Warmwasseranteil und Einstellung ab. Im Feldtest lagen einzelne Anlagen deutlich darunter oder darüber.",
        "Grundgebühren, Zählerkosten, Wartung und die Kosten einer zweiten Zählerstelle sind nicht enthalten.",
        "Der Rechner nennt keinen Anschaffungspreis: Der hängt von Haus, Wärmequelle, Heizflächen und Umfeldmaßnahmen ab und lässt sich seriös nur nach einem Termin vor Ort beziffern.",
        "Die Förderung ändert sich 2027: Ab dem 01.02.2027 sinken Klimageschwindigkeitsbonus und förderfähige Kosten, im Laufe des 1. Quartals 2027 auch die Grundförderung für Wärmepumpen ohne Ursprung in der EU auf {{f:beg-wp-grund-2027}}. Ein genauer Starttag dafür steht noch nicht fest.",
        "Für die Auslegung der Wärmepumpe brauchen Sie eine raumweise Heizlastberechnung nach DIN EN 12831. Eine erste Orientierung gibt unser [Heizlast-Rechner](/rechner/heizlast-schaetzung).",
      ]}
      faq={[
        {
          question: "Wie viel Strom verbraucht eine Wärmepumpe im Jahr?",
          answer:
            "Teilen Sie den Wärmebedarf Ihres Hauses durch die Jahresarbeitszahl. Ein Haus mit 20.000 kWh Wärmebedarf braucht bei einer JAZ von 3,3 rund 6.060 kWh Strom pro Jahr. Den genauen Wärmebedarf leitet der Rechner aus Ihrem bisherigen Verbrauch ab.",
        },
        {
          question: "Welche Jahresarbeitszahl ist realistisch?",
          answer:
            "Im Feldtest des Fraunhofer ISE erreichten Luft-Wasser-Wärmepumpen in Bestandsgebäuden im Mittel 3,3, die Spanne reichte von 2,4 bis 4,0. Erdwärmepumpen lagen zwischen 3,6 und 5,2. Niedrige Vorlauftemperaturen und gut geplante Heizflächen verbessern den Wert.",
        },
        {
          question: "Warum zeigt der Rechner keinen Anschaffungspreis?",
          answer:
            "Weil wir keine Pauschalpreise veröffentlichen, die für Ihr Haus nicht stimmen. Tragen Sie den Preis aus Ihrem Angebot ein, dann zeigt der Rechner die geschätzte Förderung und Ihren Eigenanteil. Ein Angebot erhalten Sie über unseren [Heizungsanfrage-Assistenten](/leistungen/planungshilfen/heizungsanfrage-assistent).",
        },
        {
          question: "Lohnt sich ein Wärmepumpentarif?",
          answer:
            "Ein eigener Tarif mit zweitem Zähler hat meist einen niedrigeren Arbeitspreis, aber zusätzliche Grund- und Zählerkosten. Rechnen Sie beide Varianten mit dem jeweiligen Arbeitspreis durch und vergleichen Sie die Differenz mit den Zusatzkosten.",
        },
      ]}
      related={[
        { label: "Ratgeber Wärmepumpe", href: "/ratgeber/waermepumpe", text: "Funktion, Eignung im Altbau und Kosten erklärt." },
        { label: "Was kostet eine Wärmepumpe?", href: "/ratgeber/waermepumpe/kosten" },
        { label: "Heizungsförderung-Rechner", href: "/rechner/heizungsfoerderung", text: "Zuschuss nach Grundförderung und Boni schätzen." },
        { label: "Heizkostenvergleich", href: "/rechner/heizkostenvergleich", text: "Wärmepumpe, Gas, Öl und Pellets mit Ihren Preisen vergleichen." },
        { label: "Wärmepumpe vom Fachbetrieb", href: "/leistungen/heizung/waermepumpe", text: "Planung, Einbau und Förderantrag im Unterallgäu." },
        { label: "Förderung für Heizung und Bad", href: "/foerderung" },
      ]}
      cta={{
        type: "cta",
        heading: "Ihr Angebot für eine Wärmepumpe",
        text: "Beantworten Sie ein paar Fragen zu Haus und Heizung. Wir melden uns mit einer ersten Einschätzung und einem Terminvorschlag.",
        primary: { label: "Heizungsanfrage-Assistent starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
      }}
    >
      <WaermepumpeKostenRechner params={params} stand={RECHNER_STAND} />
    </RechnerPage>
  );
}
