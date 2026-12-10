import { getRechnerParams, RECHNER_STAND } from "@/lib/data/rechner";
import { IDS } from "@/lib/rechner/ids";
import { pageMetadata } from "@/lib/seo";
import { img } from "@/content/images";
import { RechnerPage } from "@/components/rechner/RechnerPage";
import { FliesenbedarfRechner } from "@/components/rechner/FliesenbedarfRechner";

const TITLE = "Fliesenbedarf berechnen: Rechner mit Verschnitt | Axtner";
const DESCRIPTION =
  "Wie viele Fliesen brauchen Sie? Raummaße und Format eingeben und Fliesenbedarf inklusive Verschnitt, Kleber und Fugenmasse berechnen – kostenlos.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/rechner/fliesenbedarf", image: img("rechner-fliesen", "").src });

export default function FliesenbedarfPage() {
  const params = getRechnerParams(IDS.fliesenbedarf);
  return (
    <RechnerPage
      slug="fliesenbedarf"
      description={DESCRIPTION}
      eyebrow="Rechner für das Bad"
      heroText="Raummaße, Türen und Fenster, Fliesenformat: So viele Fliesen und Pakete brauchen Sie für Boden und Wände."
      intro={[
        "Ihren Fliesenbedarf berechnen Sie aus der **zu fliesenden Fläche plus Verschnitt, geteilt durch die Fläche einer Fliese**. Für einen Boden von 3 × 2 m mit Fliesen 30 × 60 cm und 10 % Verschnitt sind das 6,6 m² ÷ 0,18 m² = 36,7 – also 37 Fliesen.",
        "Der Rechner zieht Türen und Fenster von den Wandflächen ab und rechnet auf Wunsch Pakete, Fliesenkleber und Fugenmasse aus. Tipps zu Format und Rutschhemmung finden Sie im [Ratgeber Bad](/ratgeber/bad).",
      ]}
      methode={[
        "Die Bodenfläche ist Länge mal Breite. Die Wandfläche ist der Raumumfang mal der Fliesenhöhe – abzüglich der Türen und Fenster, soweit sie in der gefliesten Höhe liegen. Auf die Summe kommt der Verschnitt.",
        "Die Zahl der Fliesen runden wir immer auf. Fugen ziehen wir nicht ab; dadurch ergeben sich eher ein paar Fliesen mehr. Kleber und Fugenmasse rechnen wir mit den Verbrauchswerten aus den Datenblättern Ihrer Produkte, weil sie je nach Zahnung, Fliesenformat und Fugenbreite stark schwanken.",
      ]}
      formeln={[
        "Boden = Länge × Breite",
        "Wände = 2 × (Länge + Breite) × Fliesenhöhe − Öffnungen",
        "Fläche mit Verschnitt = (Boden + Wände) × (1 + Verschnitt ÷ 100)",
        "Fliesen = aufrunden(Fläche mit Verschnitt ÷ (Fliesenlänge × Fliesenbreite))",
        "Pakete = aufrunden(Fliesen ÷ Fliesen pro Paket)",
        "Kleber bzw. Fugenmasse = Fläche × Verbrauch laut Datenblatt (kg/m²)",
      ]}
      annahmen={IDS.fliesenbedarf}
      grenzen={[
        "Der Verschnitt ist ein Orientierungswert für gerade Verlegung. Diagonale Verlegung, Fischgrät, viele Ecken, Nischen oder Großformate brauchen mehr.",
        "Vorsprünge, Vorwände, Duschtassen und Badewannen bildet der Rechner nicht ab: Ziehen Sie solche Flächen bei Bedarf über eine Öffnung ab oder rechnen Sie sie als eigene Fläche.",
        "Sockelfliesen, Bordüren und Dekore zählen Sie gesondert.",
        "Bestellen Sie alle Fliesen aus einer Produktionscharge und heben Sie einige für spätere Reparaturen auf.",
      ]}
      faq={[
        {
          question: "Wie viel Verschnitt sollte ich bei Fliesen einplanen?",
          answer:
            "Für gerade Verlegung in einfachen Räumen ist ein Zuschlag von rund 10 % ein üblicher Orientierungswert [PRÜFEN: Orientierungswert ohne Quelle, Axtner-Erfahrungswert bestätigen]. Bei diagonaler Verlegung, vielen Ecken oder großen Formaten planen Sie mehr ein. Wir nennen Ihnen den passenden Wert gern für Ihr Bad.",
        },
        {
          question: "Werden Türen und Fenster abgezogen?",
          answer:
            "Ja, wenn Sie sie eintragen. Der Rechner zieht nur den Teil ab, der in der gefliesten Höhe liegt. Bei einem Fliesenspiegel von 1,20 m zählt bei einer Tür also nur 1,20 m Höhe.",
        },
        {
          question: "Wie viel Fliesenkleber brauche ich?",
          answer:
            "Das steht im Datenblatt Ihres Klebers, angegeben in Kilogramm pro Quadratmeter für eine bestimmte Zahnung. Tragen Sie diesen Wert ein, dann rechnet der Rechner die Menge für Ihre Fläche aus.",
        },
        {
          question: "Kann ich mein Bad auch gleich planen?",
          answer:
            "Ja. Im [3D-Planer](/leistungen/planungshilfen/3d-planer) richten Sie Ihr Bad ein und sehen Fliesen und Materialien im Raum. Die Kosten schätzt unser [Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator).",
        },
      ]}
      related={[
        { label: "Badfliesen auswählen", href: "/ratgeber/bad/fliesen-auswahl", text: "Format, Material und Rutschhemmung." },
        { label: "Ratgeber Bad", href: "/ratgeber/bad", text: "Planung, Kosten und Ablauf einer Badsanierung." },
        { label: "3D-Planer", href: "/leistungen/planungshilfen/3d-planer", text: "Bad in 3D planen, einrichten und anfragen." },
        { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator", text: "Unverbindlichen Preisrahmen für Ihr neues Bad berechnen." },
        { label: "Badmodernisierung", href: "/leistungen/bad/badmodernisierung", text: "Ihr neues Bad vom Fachbetrieb." },
      ]}
      cta={{
        type: "cta",
        heading: "Ihr neues Bad in 3D planen",
        text: "Raum anlegen, Fliesen und Möbel wählen und die Planung direkt an uns senden – kostenlos und ohne Anmeldung.",
        primary: { label: "3D-Planer öffnen", href: "/leistungen/planungshilfen/3d-planer" },
        secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
      }}
    >
      <FliesenbedarfRechner params={params} stand={RECHNER_STAND} />
    </RechnerPage>
  );
}
