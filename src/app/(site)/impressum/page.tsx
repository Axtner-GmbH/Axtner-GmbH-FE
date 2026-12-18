import Link from "next/link";
import { getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { Pruefen } from "@/components/content/RichText";
import { LegalPage } from "@/components/legal/LegalPage";
import productPhotos from "@/content/product-photos.json";

export const metadata = pageMetadata({ ...pageMeta.impressum, path: "/impressum", noindex: true });

/** Manufacturers whose product photos are shown in the catalogue (Bildnachweis). */
const photoBrands = [...new Set((productPhotos as { brand: string }[]).map((p) => p.brand))].sort((a, b) => a.localeCompare(b, "de"));

/*
 * Impressum according to § 5 DDG (Digitale-Dienste-Gesetz, replaced § 5 TMG in May 2024), § 18 Abs. 2 MStV and § 36 VSBG.
 * Company data comes from settings (Frappe "Axtner Website Settings", section "Impressum und Datenschutz").
 * No link to the EU online dispute resolution platform: the platform was shut down on 20.07.2025 (Regulation (EU) 2024/3228).
 */
export default async function ImpressumPage() {
  const s = await getSettings();
  const l = s.legal;
  return (
    <LegalPage title="Impressum" path="/impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        <strong>{s.companyName}</strong>
        <br />
        {s.street && (
          <>
            {s.street}
            <br />
          </>
        )}
        {s.zip} {s.city}
        <br />
        Deutschland
      </p>
      <p>
        Vertreten durch den Geschäftsführer: {s.owner}
      </p>

      <h2>Kontakt</h2>
      <p>
        Telefon: <a href={s.phoneHref}>{s.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${s.email}`}>{s.email}</a>
      </p>

      <h2>Registereintrag</h2>
      <p>
        Eintragung im Handelsregister
        <br />
        Registergericht: {l.registerCourt}
        <br />
        Registernummer: {l.registerNumber}
      </p>

      <h2>Umsatzsteuer-Identifikationsnummer</h2>
      <p>USt-IdNr. gemäß § 27a Umsatzsteuergesetz: {l.vatId}</p>

      <h2>Handwerkskammer und berufsrechtliche Angaben</h2>
      <p>
        Zuständige Kammer und Aufsichtsbehörde:
        <br />
        {l.chamber.name}
        <br />
        {l.chamber.address}
        <br />
        Telefon: {l.chamber.phone}
        <br />
        E-Mail: <a href={`mailto:${l.chamber.email}`}>{l.chamber.email}</a>
        <br />
        Website:{" "}
        <a href={l.chamber.url} target="_blank" rel="noopener noreferrer">
          {l.chamber.url.replace(/^https?:\/\//, "")}
        </a>
      </p>
      <p>
        Eingetragen in der Handwerksrolle der {l.chamber.name}. Gesetzliche Berufsbezeichnung: Installateur und Heizungsbauer,
        verliehen in der Bundesrepublik Deutschland. <Pruefen note="genaue Eintragung in der Handwerksrolle, ggf. weitere Gewerke" />
      </p>
      <p>
        Berufsrechtliche Regelung: Gesetz zur Ordnung des Handwerks (Handwerksordnung), abrufbar unter{" "}
        <a href="https://www.gesetze-im-internet.de/hwo/" target="_blank" rel="noopener noreferrer">
          gesetze-im-internet.de/hwo
        </a>
        .
      </p>
      <p>Arbeiten anderer Gewerke, zum Beispiel Elektro- oder Fliesenarbeiten, führen von uns beauftragte Meisterbetriebe aus.</p>

      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>{l.contentResponsible}</p>

      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
      </p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Wir erstellen die Inhalte dieser Website mit Sorgfalt. Kostenangaben, Förderbedingungen und rechtliche Hinweise in unseren Ratgebern,
        Förderseiten und Rechnern sind Richtwerte mit dem jeweils angegebenen Stand. Sie ersetzen keine Rechts-, Steuer- oder
        Förderberatung und kein verbindliches Angebot. Verbindlich sind nur unsere schriftlichen Angebote.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Unsere Website enthält Links zu Websites Dritter, zum Beispiel von Herstellern, Behörden und Förderstellen. Auf deren Inhalte haben wir
        keinen Einfluss; verantwortlich ist der jeweilige Anbieter. Wir haben die verlinkten Seiten beim Setzen des Links geprüft. Wenn uns
        Rechtsverletzungen bekannt werden, entfernen wir den Link umgehend.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Texte, Grafiken, 3D-Modelle und Bilder dieser Website sind urheberrechtlich geschützt. Vervielfältigung, Bearbeitung und Verbreitung
        außerhalb der Grenzen des Urheberrechts brauchen die schriftliche Zustimmung des jeweiligen Rechteinhabers. Inhalte Dritter sind als
        solche gekennzeichnet.
      </p>

      <h2>Bildnachweis</h2>
      <p>
        Produktfotos in unserem Produktkatalog: Die Rechte liegen bei den Herstellern {photoBrands.join(", ")}.{" "}
        <Pruefen note="Nutzungsrechte für alle Produktfotos schriftlich bestätigen lassen" />
      </p>
      <p>
        Soweit nicht anders angegeben, sind Raum- und Stimmungsbilder auf dieser Website mit künstlicher Intelligenz erstellte
        Visualisierungen und keine Fotos realer Projekte.
        Bilder, die Sie im 3D-Planer erzeugen, sind ebenfalls KI-Visualisierungen und als solche gekennzeichnet.
      </p>

      <h2>Datenschutz</h2>
      <p>
        Wie wir mit Ihren Daten umgehen, lesen Sie in unserer <Link href="/datenschutz">Datenschutzerklärung</Link>.
      </p>
    </LegalPage>
  );
}
