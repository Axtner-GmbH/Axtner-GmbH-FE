import { getRechnerParams, RECHNER_STAND } from "@/lib/data/rechner";
import { IDS } from "@/lib/rechner/ids";
import { pageMetadata } from "@/lib/seo";
import { img } from "@/content/images";
import { RechnerPage } from "@/components/rechner/RechnerPage";
import { HeizlastRechner } from "@/components/rechner/HeizlastRechner";

const TITLE = "Heizlast-Rechner: Heizleistung grob schätzen | Axtner";
const DESCRIPTION =
  "Schätzen Sie die Heizlast Ihres Hauses aus Wohnfläche und Dämmstandard oder aus dem bisherigen Verbrauch – als Orientierung für Ihre neue Heizung.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner/heizlast-schaetzung", image: img("rechner-heizlast", "").src });

export default function HeizlastSchaetzungPage() {
  const params = getRechnerParams(IDS.heizlastSchaetzung);
  return (
    <RechnerPage
      slug="heizlast-schaetzung"
      description={DESCRIPTION}
      eyebrow="Heizlast schätzen"
      heroText="Wie viel Heizleistung braucht Ihr Haus ungefähr? Zwei schnelle Wege zur Orientierung – keine Auslegung."
      intro={[
        "Die Heizlast ist die Leistung, die Ihre Heizung am kältesten Tag des Jahres liefern muss. **Grob schätzen** lässt sie sich auf zwei Wegen: aus der Wohnfläche mal einem Kontrollwert in Watt je Quadratmeter oder aus Ihrem bisherigen Verbrauch geteilt durch die jährlichen Volllaststunden.",
        "**Wichtig:** Das Ergebnis ersetzt keine raumweise Heizlastberechnung nach DIN EN 12831. Die brauchen Sie, um eine Wärmepumpe richtig auszulegen, Heizkörper zu prüfen und Förderung zu beantragen. Mehr dazu im [Ratgeber Wärmepumpe](/ratgeber/waermepumpe).",
      ]}
      methode={[
        "Weg 1 multipliziert die beheizte Wohnfläche mit einer Spanne spezifischer Heizleistungen für den gewählten Gebäudestandard. Die Werte sind Kontrollwerte aus einer Fachpublikation des Schweizer Bundesamts für Energie; für Passivhäuser gilt der Höchstwert von 10 W/m².",
        "Weg 2 rechnet aus Ihrem Verbrauch die Wärme, die Ihr Haus im Jahr tatsächlich gebraucht hat, und teilt sie durch die jährlichen Volllaststunden eines Wärmeerzeugers. Liegen beide Wege weit auseinander, lohnt sich ein genauer Blick – oft ist der Verbrauch die bessere Grundlage, weil er das echte Haus und Ihr Heizverhalten abbildet.",
      ]}
      formeln={[
        "Weg 1: Heizlast (kW) = Wohnfläche (m²) × spezifische Heizlast (W/m²) ÷ 1000",
        "Weg 2: Wärme (kWh/a) = Verbrauch (kWh, Brennwert) × Jahresnutzungsgrad alt",
        "Weg 2: Heizlast (kW) = Wärme (kWh/a) ÷ Volllaststunden (h/a)",
      ]}
      annahmen={IDS.heizlastSchaetzung}
      grenzen={[
        "Der Rechner ersetzt keine Heizlastberechnung nach DIN EN 12831. Für die Auslegung einer Wärmepumpe und für die Förderung ist sie Pflicht.",
        "Die Kontrollwerte beziehen sich auf die Energiebezugsfläche (beheizte Bruttogeschossfläche) und Schweizer Klimaverhältnisse; die Volllaststunden gelten für Standorte bis 800 m Höhe. Deutsche Quellen ergänzen wir.",
        "Leerstand, sehr sparsames oder großzügiges Heizen, Kaminöfen und Warmwasser verzerren den Verbrauch.",
        "Eine zu groß ausgelegte Wärmepumpe taktet häufig und arbeitet ineffizient. Planen Sie deshalb nie allein mit einer Schätzung.",
      ]}
      faq={[
        {
          question: "Was ist der Unterschied zwischen Heizlast und Wärmebedarf?",
          answer:
            "Die Heizlast ist eine Leistung in Kilowatt: so viel Wärme muss die Heizung am kältesten Tag gleichzeitig liefern. Der Wärmebedarf ist eine Energiemenge in Kilowattstunden pro Jahr. Den Wärmebedarf sehen Sie über Ihren Verbrauch, die Heizlast muss berechnet werden.",
        },
        {
          question: "Warum reicht eine Schätzung nicht für die Wärmepumpe?",
          answer:
            "Weil die Wärmepumpe genau zu Ihrem Haus passen muss. Ist sie zu groß, taktet sie und verbraucht mehr Strom; ist sie zu klein, springt häufig der Heizstab an. Die raumweise Berechnung nach DIN EN 12831 zeigt außerdem, ob Ihre Heizkörper die nötige Leistung bei niedriger Vorlauftemperatur schaffen.",
        },
        {
          question: "Welcher Weg ist genauer?",
          answer:
            "Bei einem bewohnten Bestandsgebäude meist der Verbrauch, weil er das echte Haus abbildet. Die Flächenmethode ist hilfreich, wenn kein verlässlicher Verbrauch vorliegt. Liegen beide weit auseinander, sprechen Sie uns an.",
        },
        {
          question: "Wer berechnet die Heizlast nach DIN EN 12831?",
          answer:
            "Ihr Fachbetrieb oder ein Energieberater. Wir erstellen die Heizlastberechnung im Rahmen der Planung Ihrer neuen Heizung. Starten Sie mit dem [Heizungsanfrage-Assistenten](/leistungen/planungshilfen/heizungsanfrage-assistent).",
        },
      ]}
      related={[
        { label: "Heizlast berechnen: Methode und Richtwerte", href: "/ratgeber/heizung/heizlast-berechnen" },
        { label: "Wärmepumpe im Altbau", href: "/ratgeber/waermepumpe/altbau" },
        { label: "Ratgeber Wärmepumpe", href: "/ratgeber/waermepumpe", text: "Kosten, Technik und Eignung im Bestand." },
        { label: "Heizungsanfrage-Assistent", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", text: "In drei Schritten zur passenden Heizungsanfrage." },
        { label: "Wärmepumpen-Kostenrechner", href: "/rechner/waermepumpe-kosten", text: "Stromkosten pro Jahr und Anschaffung nach Förderung." },
        { label: "Heizungsmodernisierung", href: "/leistungen/heizung/heizungsmodernisierung", text: "Mit Heizlastberechnung, Förderantrag und festem Zeitplan." },
      ]}
      cta={{
        type: "cta",
        heading: "Heizlast genau berechnen lassen",
        text: "Wir berechnen die Heizlast raumweise nach DIN EN 12831 und planen Ihre neue Heizung passend – im Unterallgäu und Umgebung.",
        primary: { label: "Heizungsanfrage-Assistent starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
      }}
    >
      <HeizlastRechner params={params} stand={RECHNER_STAND} />
    </RechnerPage>
  );
}
