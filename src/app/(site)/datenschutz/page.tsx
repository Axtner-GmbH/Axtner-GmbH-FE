import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { LegalPage, Pending } from "@/components/legal/LegalPage";
import { Accordion } from "@/components/ui/Accordion";
import { ConsentSettingsButton } from "@/components/consent/ConsentSettingsButton";

export const metadata = pageMetadata({ ...pageMeta.datenschutz, path: "/datenschutz", noindex: true });

/*
 * 14-section accordion like the old page. The legal text is taken over from the existing policy in the
 * content migration and must be updated for the new setup (own consent manager, no Adobe/PostHog/unpkg, Frappe hosting).
 */
const sections = [
  "1 Verantwortlicher",
  "2 Allgemeines zur Datenverarbeitung",
  "3 Ihre Rechte",
  "4 Hosting und Server-Logfiles",
  "5 Cookies und Einwilligungsverwaltung",
  "6 Kontaktformular und Anfragen",
  "7 Bewerbungen",
  "8 Heizungsanfrage-Assistent und Bad-Budgetkalkulator",
  "9 3D Planer",
  "10 Google Maps",
  "11 Messung der Ladezeiten (Web Vitals)",
  "12 Social Media",
  "13 Änderungen dieser Datenschutzerklärung",
  "14 Konfiguratoren Bad und Heizung",
];

export default function DatenschutzPage() {
  return (
    <LegalPage title="Datenschutzerklärung" path="/datenschutz">
      <p>
        Sie können Ihre Datenschutz-Einstellungen jederzeit ändern: <ConsentSettingsButton />
      </p>
      <div className="not-prose mt-10">
        <Accordion
          defaultOpen={null}
          items={sections.map((title) => ({
            title,
            content: <Pending>Text wird aus der bestehenden Datenschutzerklärung übernommen und an die neue Website angepasst.</Pending>,
          }))}
        />
      </div>
    </LegalPage>
  );
}
