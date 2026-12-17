import type { ReactNode } from "react";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { Pruefen } from "@/components/content/RichText";
import { LegalPage } from "@/components/legal/LegalPage";
import { Accordion } from "@/components/ui/Accordion";
import { ConsentSettingsButton } from "@/components/consent/ConsentSettingsButton";
import { CONSENT_VERSION } from "@/lib/consent/constants";

export const metadata = pageMetadata({ ...pageMeta.datenschutz, path: "/datenschutz", noindex: true });

/** Date of this version of the policy. Update it with every change of the text. */
const STAND = "Dezember 2026";

/*
 * Datenschutzerklärung (Art. 13/14 DSGVO, § 25 TDDDG) written for what this website really does:
 * own consent manager, no third-party tracking, self-hosted fonts/scripts, Google Maps and our own heatmap statistics (src/components/analytics → Frappe app oekovolt_heatmap) only after consent,
 * all forms stored in our Frappe backend, AI image in the 3D planner via the Gemini API.
 * Keep it in step with the code: src/lib/consent/store.ts (categories, cookie), the localStorage keys listed in section 5,
 * src/app/api/planner/render/route.ts (Gemini) and src/components/layout/MapEmbed.tsx (Google Maps).
 * Items marked [PRÜFEN] need an answer from Axtner (or its data protection adviser) before launch.
 */
export default async function DatenschutzPage() {
  const s = await getSettings();
  const l = s.legal;
  const address = (
    <>
      {s.companyName}
      <br />
      {s.street && (
        <>
          {s.street}
          <br />
        </>
      )}
      {s.zip} {s.city}
      <br />
      Telefon: <a href={s.phoneHref}>{s.phone}</a>
      <br />
      E-Mail: <a href={`mailto:${s.email}`}>{s.email}</a>
    </>
  );

  const sections: { title: string; content: ReactNode }[] = [
    {
      title: "1 Verantwortlicher",
      content: (
        <>
          <p>Verantwortlich für die Datenverarbeitung auf dieser Website im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:</p>
          <p>{address}</p>
          <p>Vertreten durch den Geschäftsführer {s.owner}.</p>
          {l.dataProtectionOfficer ? (
            <p>
              Unseren Datenschutzbeauftragten erreichen Sie unter: {l.dataProtectionOfficer}
            </p>
          ) : (
            <p>
              Für Fragen zum Datenschutz erreichen Sie uns unter der oben genannten Anschrift oder per E-Mail. {" "}
              <Pruefen note="Ist ein Datenschutzbeauftragter benannt? Pflicht nach § 38 BDSG ab in der Regel 20 Personen, die ständig automatisiert personenbezogene Daten verarbeiten. Falls ja, in den Website-Einstellungen eintragen." />
            </p>
          )}
        </>
      ),
    },
    {
      title: "2 Allgemeines zur Datenverarbeitung",
      content: (
        <>
          <p>
            Wir verarbeiten personenbezogene Daten nur, soweit das für eine funktionierende Website, für die Bearbeitung Ihrer Anfragen und für
            unsere Leistungen nötig ist. Wir verkaufen keine Daten, setzen keine Tracking- oder Werbedienste ein und erstellen keine Profile.
            Eine automatisierte Entscheidungsfindung einschließlich Profiling nach Art. 22 DSGVO findet nicht statt.
          </p>
          <h3>Rechtsgrundlagen</h3>
          <ul>
            <li>Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG: Ihre Einwilligung, zum Beispiel für Google Maps oder die Ladezeitmessung.</li>
            <li>Art. 6 Abs. 1 lit. b DSGVO: Erfüllung eines Vertrags oder vorvertragliche Maßnahmen, zum Beispiel die Antwort auf Ihre Anfrage oder ein Angebot.</li>
            <li>Art. 6 Abs. 1 lit. c DSGVO: rechtliche Pflichten, zum Beispiel handels- und steuerrechtliche Aufbewahrungsfristen.</li>
            <li>Art. 6 Abs. 1 lit. f DSGVO: unsere berechtigten Interessen, zum Beispiel ein sicherer und stabiler Betrieb der Website und Schutz vor Missbrauch.</li>
            <li>§ 25 Abs. 2 Nr. 2 TDDDG: Speichern von Informationen auf Ihrem Gerät, das für einen von Ihnen gewünschten Dienst unbedingt erforderlich ist.</li>
          </ul>
          <h3>Empfänger</h3>
          <p>
            Ihre Daten sehen nur die Mitarbeitenden, die sie für ihre Aufgabe brauchen. Technische Dienstleister (Hosting, E-Mail) verarbeiten
            Daten in unserem Auftrag auf Grundlage eines Vertrags nach Art. 28 DSGVO. Andere Empfänger nennen wir in den folgenden Abschnitten.
          </p>
          <h3>Speicherdauer</h3>
          <p>
            Wir löschen personenbezogene Daten, sobald der Zweck entfällt und keine gesetzliche Aufbewahrungspflicht (insbesondere nach
            Handelsgesetzbuch und Abgabenordnung) mehr besteht. Konkrete Fristen nennen wir in den einzelnen Abschnitten.
          </p>
          <h3>Pflicht zur Bereitstellung</h3>
          <p>
            Sie sind nicht verpflichtet, uns Daten zu geben. Ohne die als Pflichtfeld markierten Angaben können wir eine Anfrage aber nicht
            bearbeiten.
          </p>
        </>
      ),
    },
    {
      title: "3 Ihre Rechte",
      content: (
        <>
          <p>Sie haben gegenüber uns jederzeit das Recht auf:</p>
          <ul>
            <li>Auskunft über die zu Ihrer Person gespeicherten Daten (Art. 15 DSGVO),</li>
            <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
            <li>Löschung (Art. 17 DSGVO) und Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
            <li>Datenübertragbarkeit (Art. 20 DSGVO),</li>
            <li>Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).</li>
          </ul>
          <p>
            <strong>Widerspruchsrecht (Art. 21 DSGVO):</strong> Wenn wir Daten auf Grundlage unserer berechtigten Interessen (Art. 6 Abs. 1 lit. f
            DSGVO) verarbeiten, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen. Wir verarbeiten
            die Daten dann nicht mehr, es sei denn, wir weisen zwingende schutzwürdige Gründe nach oder die Verarbeitung dient der Geltendmachung,
            Ausübung oder Verteidigung von Rechtsansprüchen.
          </p>
          <p>Für alle Anliegen genügt eine formlose Nachricht an {s.email} oder per Post an die oben genannte Anschrift.</p>
          <p>
            <strong>Beschwerderecht:</strong> Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO). Für uns zuständig
            ist das Bayerische Landesamt für Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach,{" "}
            <a href="https://www.lda.bayern.de" target="_blank" rel="noopener noreferrer">
              www.lda.bayern.de
            </a>
            .
          </p>
        </>
      ),
    },
    {
      title: "4 Hosting und Server-Logfiles",
      content: (
        <>
          {l.hostingProvider ? (
            <p>Diese Website wird betrieben bei: {l.hostingProvider}. Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO).</p>
          ) : (
            <Pruefen note="Hosting-Anbieter der Website und des Anfrage-Servers (Frappe) mit Name, Anschrift und Serverstandort eintragen; Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO abschließen. Bei Servern außerhalb der EU/des EWR zusätzlich die Garantie für die Übermittlung nennen." />
          )}
          <p>Bei jedem Aufruf einer Seite verarbeitet der Server automatisch:</p>
          <ul>
            <li>IP-Adresse des anfragenden Geräts,</li>
            <li>Datum und Uhrzeit des Zugriffs,</li>
            <li>aufgerufene Adresse (URL) und übertragene Datenmenge,</li>
            <li>Statuscode der Antwort,</li>
            <li>verweisende Seite (Referrer), Browser und Betriebssystem.</li>
          </ul>
          <p>
            Wir brauchen diese Daten, um die Website auszuliefern, Fehler zu finden und Angriffe abzuwehren (Art. 6 Abs. 1 lit. f DSGVO). Wir
            führen sie nicht mit anderen Daten zusammen. Logfiles löschen wir, sobald sie dafür nicht mehr gebraucht werden.{" "}
            <Pruefen note="feste Löschfrist der Logfiles in Tagen, z. B. 14" />
          </p>
          <p>
            Die Verbindung ist per TLS verschlüsselt (erkennbar an „https://“). Schriften, Skripte, 3D-Modelle und Bilder liefern wir von unserem
            eigenen Server aus; beim normalen Besuch werden keine Daten an Content-Delivery-Netzwerke oder Schriftanbieter übertragen. Wetter- und
            Strompreisdaten auf der Startseite ruft unser Server selbst ab (Deutscher Wetterdienst über Bright Sky, SMARD der
            Bundesnetzagentur); dabei werden keine Daten über Sie weitergegeben.
          </p>
        </>
      ),
    },
    {
      title: "5 Cookies, lokale Speicherung und Einwilligungen",
      content: (
        <>
          <p>
            Wir setzen ein einziges Cookie: <strong>„axtner_consent“</strong>. Es speichert Ihre Auswahl in den Datenschutz-Einstellungen
            (welche Kategorien Sie erlaubt haben, Zeitpunkt, Version {CONSENT_VERSION}) für 180 Tage. Ohne dieses Cookie müssten wir Sie bei
            jedem Seitenaufruf erneut fragen. Rechtsgrundlage: § 25 Abs. 2 Nr. 2 TDDDG und Art. 6 Abs. 1 lit. c DSGVO (Nachweis der Einwilligung).
          </p>
          <p>Ihre Auswahl können Sie jederzeit über „Cookie-Einstellungen“ unten auf jeder Seite oder hier ändern und widerrufen: <ConsentSettingsButton /></p>
          <h3>Kategorien</h3>
          <ul>
            <li>
              <strong>Notwendig:</strong> das Cookie „axtner_consent“. Immer aktiv.
            </li>
            <li>
              <strong>Funktional:</strong> Google Maps (Abschnitt 10). Erst nach Ihrer Zustimmung.
            </li>
            <li>
              <strong>Statistik:</strong> Heatmap, Lesetiefe und Messung der Ladezeiten auf unserem eigenen Server (Abschnitt 11). Erst nach Ihrer Zustimmung.
            </li>
            <li>
              <strong>Marketing:</strong> derzeit nicht im Einsatz. Wir laden keine Werbe- oder Tracking-Dienste.
            </li>
          </ul>
          <h3>Lokaler Speicher Ihres Browsers (localStorage)</h3>
          <p>
            Einige Werkzeuge speichern Ihren Arbeitsstand in Ihrem eigenen Browser, damit Sie später weitermachen können. Wir können diese
            Einträge nicht einsehen. Daten daraus erhalten wir erst, wenn Sie selbst etwas absenden: eine Planung, die Sie speichern oder
            anfragen (Abschnitt 9), oder die Merkliste mit dem Kontaktformular. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG, weil Sie diese
            Funktion selbst nutzen.
          </p>
          <ul>
            <li>„axtner-planner-last“ und „axtner-plan-…“: Ihre Planungen im 3D-Planer, einschließlich eigener Bilder, die Sie darin verwenden,</li>
            <li>
              „axtner-merkliste“: die Produkte auf Ihrer Merkliste (Name, Marke, Artikelnummer, Ausführung und Bildadresse), bis Sie die Liste leeren oder mit
              dem Kontaktformular absenden,
            </li>
            <li>„axtner_checkliste:…“: abgehakte Punkte in Checklisten unserer Ratgeber,</li>
            <li>„axtner:qualitaet“: Ihre Wahl „reduzierte Darstellung“ für Animationen und 3D, wenn Sie sie treffen.</li>
          </ul>
          <p>Sie können diese Einträge jederzeit über die Einstellungen Ihres Browsers löschen („Websitedaten löschen“).</p>
        </>
      ),
    },
    {
      title: "6 Kontaktformulare und Anfragen",
      content: (
        <>
          <p>
            Wenn Sie uns über ein Formular, per E-Mail oder telefonisch kontaktieren, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten.
            Das gilt für das Kontaktformular, die Wartungs- und Serviceanfrage, die Anfrageformulare auf unseren Leistungsseiten, die
            Kurzanfrage auf der Startseite, die Anfrage zur Samsung-Klimaanlage und den Klima-Planer.
          </p>
          <p>
            Wir verarbeiten die Angaben, die Sie eintragen: Name, E-Mail-Adresse, je nach Formular Telefonnummer, Anschrift, Postleitzahl,
            Betreff, Ihre Nachricht und Ihre Antworten auf die Fragen des Formulars. Zusätzlich speichern wir die Seite, von der Sie die Anfrage
            gesendet haben, Kampagnen-Parameter aus der Adresse (z. B. „utm_source“), falls vorhanden, sowie Zeitpunkt und Wortlaut Ihrer
            Bestätigung der Datenschutzhinweise.
          </p>
          <p>
            Mit der Postleitzahl prüfen wir, ob Ihr Ort in unserem Einsatzgebiet liegt. Liegt er außerhalb, speichern wir die Anfrage trotzdem und
            zeigen Ihnen Möglichkeiten, die auch aus der Ferne funktionieren.
          </p>
          <p>
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn Ihre Anfrage auf einen Auftrag zielt, sonst Art. 6 Abs. 1 lit. f DSGVO (unser
            Interesse, Anfragen zu beantworten). Mit dem Häkchen im Formular bestätigen Sie außerdem, dass wir Ihre Angaben für Rückfragen
            speichern dürfen (Art. 6 Abs. 1 lit. a DSGVO). Ein Widerruf dieser Einwilligung lässt die Bearbeitung einer laufenden Anfrage oder
            eines Auftrags unberührt.
          </p>
          <p>
            Die Anfragen werden in unserem eigenen Kundensystem (Frappe) gespeichert und nicht an Dritte weitergegeben. Zum Schutz vor Spam nutzen
            wir ein unsichtbares Feld, das nur automatische Programme ausfüllen, und zählen kurzzeitig, wie viele Anfragen von einer IP-Adresse
            kommen. Diese Zählung liegt nur im Arbeitsspeicher unseres Webservers und wird nach einer Stunde verworfen (Art. 6 Abs. 1 lit. f
            DSGVO, Schutz vor Missbrauch).
          </p>
          {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
            <p>
              Zusätzlich prüft Cloudflare Turnstile (Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA), ob ein Formular von einem
              Menschen gesendet wird. Dafür lädt Ihr Browser beim Anzeigen des Formulars ein Skript von Cloudflare, das technische Merkmale Ihres
              Browsers und Ihre IP-Adresse an Cloudflare überträgt; meist ohne dass Sie etwas tun müssen. Es werden keine Cookies zu Werbezwecken
              gesetzt. Eine Übermittlung in die USA ist möglich; Cloudflare ist unter dem EU-US Data Privacy Framework zertifiziert.
              Rechtsgrundlage ist unser berechtigtes Interesse, unsere Formulare vor automatisiertem Missbrauch zu schützen (Art. 6 Abs. 1 lit. f
              DSGVO, § 25 Abs. 2 Nr. 2 TDDDG).
            </p>
          )}
          <p>
            Speicherdauer: Führt Ihre Anfrage nicht zu einem Auftrag, löschen wir die Daten, sobald wir sie für die Bearbeitung
            nicht mehr brauchen. Bei einem Auftrag gelten die gesetzlichen Aufbewahrungsfristen. <Pruefen note="feste Löschfrist für Anfragen, z. B. 24 Monate" />
          </p>
        </>
      ),
    },
    {
      title: "7 Bewerbungen",
      content: (
        <>
          <p>
            Wenn Sie sich über unser Bewerbungsformular bewerben, verarbeiten wir Ihre Angaben (gewünschte Stelle, Ausbildung, Berufserfahrung,
            möglicher Starttermin, Name, E-Mail-Adresse, Telefonnummer, Postleitzahl) für das Bewerbungsverfahren. Rechtsgrundlage ist Art. 6
            Abs. 1 lit. b DSGVO (Anbahnung eines Beschäftigungsverhältnisses), ergänzend § 26 BDSG.
          </p>
          <p>
            Zugriff haben nur die Personen, die über die Einstellung entscheiden. Kommt ein Arbeitsverhältnis zustande, übernehmen wir die Daten
            in die Personalakte. Andernfalls löschen wir sie sechs Monate nach Abschluss des Verfahrens, damit wir uns gegen mögliche Ansprüche
            nach dem Allgemeinen Gleichbehandlungsgesetz verteidigen können (Art. 6 Abs. 1 lit. f DSGVO). Möchten Sie länger für andere Stellen
            berücksichtigt werden, fragen wir Sie vorher um Ihre Einwilligung.
          </p>
        </>
      ),
    },
    {
      title: "8 Heizungsanfrage-Assistent, Bad-Budgetkalkulator und Rechner",
      content: (
        <>
          <p>
            Der Heizungsanfrage-Assistent und der Bad-Budgetkalkulator fragen Sie zuerst nach Ihrem Vorhaben (zum Beispiel Gebäudetyp,
            Badgröße, Budget, Zeitraum). Den geschätzten Preisrahmen berechnet unsere Website ohne Kontaktdaten. Erst wenn Sie im letzten
            Schritt Ihre Kontaktdaten eintragen und absenden, speichern wir Ihre Antworten zusammen mit der Anfrage wie in Abschnitt 6
            beschrieben. Bricht man vorher ab, wird nichts gespeichert.
          </p>
          <p>
            Unsere Rechner (zum Beispiel Wärmepumpen-Kosten, Fliesenbedarf, Heizlast) rechnen vollständig in Ihrem Browser. Ihre Eingaben werden
            nicht an uns übertragen.
          </p>
        </>
      ),
    },
    {
      title: "9 3D-Planer",
      content: (
        <>
          <p>
            Den 3D-Planer können Sie ohne Anmeldung nutzen. Solange Sie planen, bleibt Ihre Planung in Ihrem Browser (Abschnitt 5). Das gilt auch
            für eigene Bilder, die Sie an die Wand hängen, und für die PDF-Planungsmappe: Beides wird auf Ihrem Gerät verarbeitet.
          </p>
          <p>
            Wenn Sie auf „Speichern“ klicken, übertragen wir die Planung an unseren Server und speichern sie dort: Grundriss, Einrichtung,
            Materialien, den von Ihnen vergebenen Namen und Ihre eigenen Bilder in verkleinerter Form. Sie erhalten einen sechsstelligen Code. Mit
            diesem Code kann jede Person, die ihn kennt, die Planung mit den Bildern laden; geben Sie ihn deshalb nur weiter, wenn Sie das möchten.
            Kontaktdaten fragen wir beim Speichern nicht ab. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.
            Möchten Sie eine gespeicherte Planung löschen lassen, nennen Sie uns den Code. <Pruefen note="feste Löschfrist für Planungen ohne Anfrage, z. B. 12 Monate" />
          </p>
          <p>
            Senden Sie die Planung im Schritt „Kontakt“ an uns, speichern wir sie ebenfalls mit Code und Ihren eigenen Bildern. Dazu erhalten wir
            Ihre Kontaktdaten, eine Zusammenfassung der Planung (Räume, Flächen, Produkte, offene Punkte) und die Preisschätzung. Wir verarbeiten
            diese Daten wie in Abschnitt 6 beschrieben, um Ihnen ein Angebot zu erstellen.
          </p>
          <p>
            Zum Schutz vor Missbrauch zählen wir auch beim Speichern einer Planung und bei der KI-Visualisierung, wie viele Aufrufe von einer
            IP-Adresse kommen. Diese Zählung liegt nur im Arbeitsspeicher unseres Webservers.
          </p>
          <h3>KI-Visualisierung mit Google Gemini</h3>
          <p>
            Auf Wunsch können Sie aus der 3D-Ansicht ein fotorealistisches Bild erzeugen lassen. Nur wenn Sie dafür auf den Knopf klicken,
            sendet unser Server das aktuelle 3D-Bild Ihres Raums, die Namen der gewählten Boden- und Wandmaterialien, die Raumart und die
            Lichtstimmung an die Gemini API von Google. Eigene Bilder an den Wänden werden vorher ausgeblendet. Ihre IP-Adresse und Ihre
            Kontaktdaten werden nicht an Google übertragen. Anbieter ist Google.{" "}
            <Pruefen note="Vertragspartner laut Gemini-API-Vertrag, für Nutzer im EWR in der Regel Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland" /> Eine
            Verarbeitung in den USA ist möglich; Google LLC ist unter dem EU-US Data Privacy Framework zertifiziert, außerdem gelten die
            Standardvertragsklauseln der EU-Kommission. <Pruefen note="kostenpflichtigen Tarif (keine Nutzung der Daten zum Training) und Auftragsverarbeitungsbedingungen von Google bestätigen, dann hier nennen" />
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (die von Ihnen angeforderte Funktion). Das Ergebnis ist als KI-Visualisierung
            gekennzeichnet.
          </p>
        </>
      ),
    },
    {
      title: "10 Google Maps",
      content: (
        <>
          <p>
            Für Anfahrtskarten nutzen wir Google Maps, einen Dienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.
            Die Karte wird erst geladen, wenn Sie der Kategorie „Funktional“ zugestimmt oder auf „Google Maps aktivieren“ geklickt haben. Bis
            dahin sehen Sie einen Platzhalter, und es werden keine Daten an Google übertragen.
          </p>
          <p>
            Nach dem Laden erhält Google unter anderem Ihre IP-Adresse, Informationen zu Ihrem Browser und die aufgerufene Seite; Google kann
            Cookies setzen. Dabei kann es zu einer Übermittlung an Google LLC in den USA kommen. Google LLC ist unter dem EU-US Data Privacy
            Framework zertifiziert. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG), die Sie jederzeit
            in den Datenschutz-Einstellungen widerrufen können. Mehr dazu in der{" "}
            <a href="https://policies.google.com/privacy?hl=de" target="_blank" rel="noopener noreferrer">
              Datenschutzerklärung von Google
            </a>
            .
          </p>
          <p>Links mit der Beschriftung „In Google Maps öffnen“ führen Sie direkt zu Google; erst mit dem Klick verlassen Sie unsere Website.</p>
        </>
      ),
    },
    {
      title: "11 Heatmap, Lesetiefe und Ladezeiten",
      content: (
        <>
          <p>
            Nur wenn Sie der Kategorie „Statistik“ zugestimmt haben, erfasst Ihr Browser, wie eine Seite genutzt wird, und sendet die Angaben
            beim Verlassen der Seite an unseren eigenen Server (Website und Backend der Axtner GmbH, keine Dritten). Wir sehen daran, welche
            Inhalte gelesen werden, wo Besucher abbrechen, wo Formulare unklar sind und welche Seiten zu langsam laden.
          </p>
          <p>Erfasst werden je Seitenaufruf:</p>
          <ul>
            <li>die aufgerufene Seite (ohne Parameter), die Geräteklasse (Smartphone, Tablet, Computer) und die Art des Zugangs (z. B. Suchmaschine, Verweis, Kampagne, direkt), abgeleitet aus der vorherigen Website und Kampagnenparametern im Link,</li>
            <li>wohin Sie klicken: das angeklickte Element (Beschriftung, Ziel eines Links), die Stelle im Element und Klicks ohne Wirkung oder mehrfach an derselben Stelle,</li>
            <li>wie weit Sie scrollen, wie lange Sie auf der Seite aktiv sind und wie lange Sie in welchem Abschnitt lesen, die Höhe der Seite und des Browserfensters,</li>
            <li>bei Formularen nur, ob Sie es begonnen, ein Feld ausgefüllt, einen Fehlerhinweis erhalten, es abgeschickt oder verlassen haben, mit dem Namen des Feldes, niemals Ihre Eingaben,</li>
            <li>wie Sie die Seite verlassen haben (Link innerhalb der Website, externer Link, Telefon- oder E-Mail-Link, Schließen),</li>
            <li>Ladezeiten (Core Web Vitals) der Seite.</li>
          </ul>
          <p>
            Ihr Browser vergibt dafür keine Kennung, und es werden keine Cookies gesetzt und nichts in Ihrem Browser gespeichert. Unser Server
            gibt weder Ihre IP-Adresse noch die Browserkennung weiter: Im Backend werden die Angaben nur zu Zählern je Seite, Gerät und Tag bzw.
            Monat addiert (z. B. „35 Klicks auf diese Schaltfläche“). Einzelne Besuche lassen sich daraus nicht nachvollziehen, es entstehen
            keine Profile. Die Zähler löschen wir nach 14 Monaten. Die Ladezeiten werden nur geprüft und nicht dauerhaft gespeichert.
            Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie jederzeit in den
            Datenschutz-Einstellungen widerrufen.
          </p>
        </>
      ),
    },
    {
      title: "12 Social Media und externe Links",
      content: (
        <p>
          Auf unser Instagram-Profil verweisen wir mit einem einfachen Link, nicht mit einem eingebetteten Plug-in. Erst wenn Sie auf den Link
          klicken, werden Sie zu Instagram (Meta Platforms Ireland Limited) weitergeleitet; dort gilt die Datenschutzerklärung von Meta. Das
          Gleiche gilt für Links zu Herstellern, Förderstellen und Behörden.
        </p>
      ),
    },
    {
      title: "13 Änderungen dieser Datenschutzerklärung",
      content: (
        <p>
          Wir passen diese Datenschutzerklärung an, wenn sich unsere Website oder die Rechtslage ändert. Es gilt die jeweils hier veröffentlichte
          Fassung. Stand: {STAND}.
        </p>
      ),
    },
  ];

  return (
    <LegalPage title="Datenschutzerklärung" path="/datenschutz">
      <p>
        Hier erfahren Sie, welche personenbezogenen Daten wir beim Besuch dieser Website verarbeiten, wofür und welche Rechte Sie haben. Ihre
        Datenschutz-Einstellungen können Sie jederzeit ändern: <ConsentSettingsButton />
      </p>
      <p>
        Stand: {STAND}. Angaben zum Unternehmen finden Sie im <Link href="/impressum">Impressum</Link>.
      </p>
      <div className="not-prose mt-10">
        <Accordion
          defaultOpen={null}
          items={sections.map(({ title, content }) => ({ title, content: <div className="prose-axtner">{content}</div> }))}
        />
      </div>
    </LegalPage>
  );
}
