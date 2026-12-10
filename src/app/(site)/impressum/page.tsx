import Link from "next/link";
import { getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { LegalPage, Pending } from "@/components/legal/LegalPage";

export const metadata = pageMetadata({ ...pageMeta.impressum, path: "/impressum", noindex: true });

/* Section headings from the audit. Legal text is taken over 1:1 from the existing site in the content migration. */
export default async function ImpressumPage() {
  const s = await getSettings();
  return (
    <LegalPage title="Impressum" path="/impressum">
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
        Telefon: <a href={s.phoneHref}>{s.phone}</a>
        <br />
        E-Mail: <a href={`mailto:${s.email}`}>{s.email}</a>
      </p>
      <p>Geschäftsführer: {s.owner}</p>
      <Pending>Registergericht, Registernummer, USt-IdNr. und Angaben zur Handwerkskammer (HWK Schwaben) werden aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Alternative Streitbeilegung</h2>
      <Pending>Text wird aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Haftungsausschluss</h2>
      <Pending>Text wird aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Haftungsausschluss für externe Inhalte und Links</h2>
      <Pending>Text wird aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Urheberschutz</h2>
      <Pending>Text wird aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Allgemeines</h2>
      <Pending>Text wird aus dem bestehenden Impressum übernommen.</Pending>
      <h2>Datenschutz</h2>
      <p>
        Informationen zum Datenschutz finden Sie in unserer <Link href="/datenschutz">Datenschutzerklärung</Link>.
      </p>
      <h2>Bildquellen</h2>
      <Pending>Bildnachweise werden nach der Bildmigration ergänzt.</Pending>
    </LegalPage>
  );
}
