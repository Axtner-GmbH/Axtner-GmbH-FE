import { getRechnerParams, RECHNER_STAND } from "@/lib/data/rechner";
import { IDS } from "@/lib/rechner/ids";
import { pageMetadata } from "@/lib/seo";
import { img } from "@/content/images";
import { RechnerPage } from "@/components/rechner/RechnerPage";
import { HeizkostenvergleichRechner } from "@/components/rechner/HeizkostenvergleichRechner";

const TITLE = "Heizkostenvergleich: Wärmepumpe, Gas, Pellets | Axtner";
const DESCRIPTION =
  "Vergleichen Sie die jährlichen Heizkosten von Wärmepumpe, Gas, Öl und Pellets für Ihr Haus – mit Ihren eigenen Energiepreisen und dem CO₂-Preis.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner/heizkostenvergleich", image: img("rechner-heizkosten", "").src });

export default function HeizkostenvergleichPage() {
  const params = getRechnerParams(IDS.heizkostenvergleich);
  return (
    <RechnerPage
      slug="heizkostenvergleich"
      description={DESCRIPTION}
      eyebrow="Heizkosten vergleichen"
      heroText="Wärmepumpe, Gas, Öl oder Pellets: Was kostet die Wärme für Ihr Haus pro Jahr – mit Ihren eigenen Preisen gerechnet?"
      intro={[
        "Welche Heizung im Betrieb am günstigsten ist, hängt vor allem von **Ihren Energiepreisen** und dem **Wirkungsgrad** des Systems ab. Der Rechner teilt den Wärmebedarf Ihres Hauses durch die Effizienz jedes Systems und multipliziert die benötigte Energiemenge mit Ihrem Preis.",
        "Wir füllen bewusst keine Durchschnittspreise vor: Tragen Sie die Preise aus Ihren Rechnungen oder aktuellen Angeboten ein. Wirkungsgrade und CO₂-Faktoren sind mit Quelle hinterlegt und lassen sich anpassen. Welche Alternative zur Gasheizung technisch passt, erklärt der [Ratgeber Heizung](/ratgeber/heizung).",
      ]}
      methode={[
        "Grundlage ist die Wärme, die Ihr Haus pro Jahr braucht. Für jedes System berechnet der Rechner daraus die nötige Energiemenge: bei der Wärmepumpe über die Jahresarbeitszahl, bei Gas, Öl und Pellets über den Jahresnutzungsgrad. Alle Nutzungsgrade beziehen sich auf den Brennwert – so wie die Kilowattstunden auf Ihrer Gasabrechnung.",
        "Der CO₂-Preis ist in Gas- und Ölpreisen bereits enthalten. Der Rechner zeigt deshalb nur, welcher Anteil Ihrer Kosten darauf entfällt. Wenn Sie einen höheren CO₂-Preis als Szenario eingeben, addiert er die Differenz zu Gas und Öl.",
      ]}
      formeln={[
        "Wärmepumpe: Kosten = Wärmebedarf ÷ JAZ × Strompreis",
        "Gas: Kosten = Wärmebedarf ÷ Nutzungsgrad × Gaspreis (ct/kWh)",
        "Öl: Liter = Wärmebedarf ÷ Nutzungsgrad ÷ Brennwert (kWh/l); Kosten = Liter × Preis (€/100 l) ÷ 100",
        "Pellets: kg = Wärmebedarf ÷ Nutzungsgrad ÷ Brennwert (kWh/kg); Kosten = kg × Preis (€/t) ÷ 1000",
        "CO₂ (t) = Brennstoff (kWh, Brennwert) × Umrechnung Brennwert→Heizwert × CO₂-Faktor ÷ 1000",
        "Szenario-Aufschlag = CO₂ (t) × (CO₂-Preis Szenario − CO₂-Preis heute)",
      ]}
      annahmen={IDS.heizkostenvergleich}
      grenzen={[
        "Verglichen werden nur die Energiekosten. Anschaffung, Förderung, Grundpreise, Wartung, Schornsteinfeger und Rücklagen fehlen.",
        "Die Nutzungsgrade sind vorsichtige Startwerte aus einer Schweizer Fachpublikation (unteres Ende der Spanne). Moderne, gut eingestellte Anlagen können besser abschneiden.",
        "Künftige Preisentwicklungen kennt niemand. Der CO₂-Szenariowert ist ein Gedankenspiel, keine Prognose.",
        "Ob eine Wärmepumpe in Ihrem Haus effizient arbeitet, hängt von Vorlauftemperatur und Heizflächen ab. Das prüfen wir vor Ort.",
      ]}
      faq={[
        {
          question: "Welche Heizung hat die niedrigsten Betriebskosten?",
          answer:
            "Das hängt von Ihren Preisen ab. Eine Wärmepumpe ist im Betrieb günstiger als eine Gasheizung, wenn der Strompreis kleiner ist als der Gaspreis multipliziert mit dem Verhältnis von Jahresarbeitszahl zu Nutzungsgrad. Der Rechner zeigt das mit Ihren Zahlen.",
        },
        {
          question: "Wo finde ich meine Energiepreise?",
          answer:
            "Den Arbeitspreis für Strom und Gas finden Sie auf Ihrer Jahresabrechnung in Cent pro Kilowattstunde. Für Heizöl und Pellets nehmen Sie den Preis Ihrer letzten Lieferung oder ein aktuelles Angebot.",
        },
        {
          question: "Ist der CO₂-Preis schon in meinem Gaspreis enthalten?",
          answer:
            "Ja. Versorger geben den nationalen CO₂-Preis über den Energiepreis weiter. Der Rechner weist den Anteil nur aus und addiert lediglich die Differenz, wenn Sie einen höheren Szenariopreis eingeben. Für 2026 und 2027 gilt ein Preiskorridor von 55 bis 65 € je Tonne.",
        },
        {
          question: "Warum fehlen Anschaffung und Förderung?",
          answer:
            "Weil sie stark vom Haus abhängen. Den Zuschuss schätzt unser [Heizungsförderung-Rechner](/rechner/heizungsfoerderung), die Kosten einer Wärmepumpe unser [Wärmepumpen-Kostenrechner](/rechner/waermepumpe-kosten).",
        },
      ]}
      related={[
        { label: "Alternativen zur Gasheizung", href: "/ratgeber/heizung/gasheizung-alternativen" },
        { label: "Stromverbrauch einer Wärmepumpe", href: "/ratgeber/waermepumpe/stromverbrauch-stromtarif" },
        { label: "Ratgeber Wärmepumpe", href: "/ratgeber/waermepumpe", text: "Kosten, Technik und Eignung im Bestand." },
        { label: "Ratgeber Heizung", href: "/ratgeber/heizung", text: "Heizungstausch, Heizsysteme und Effizienz." },
        { label: "Heizungsmodernisierung", href: "/leistungen/heizung/heizungsmodernisierung", text: "Ihre neue Heizung vom Fachbetrieb im Unterallgäu." },
        { label: "Förderung für Heizung und Bad", href: "/foerderung" },
      ]}
      cta={{
        type: "cta",
        heading: "Welche Heizung passt zu Ihrem Haus?",
        text: "Wir prüfen Heizflächen, Vorlauftemperatur und Platz vor Ort und rechnen die Varianten mit Ihnen durch.",
        primary: { label: "Heizungsanfrage-Assistent starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
        secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
      }}
    >
      <HeizkostenvergleichRechner params={params} stand={RECHNER_STAND} />
    </RechnerPage>
  );
}
