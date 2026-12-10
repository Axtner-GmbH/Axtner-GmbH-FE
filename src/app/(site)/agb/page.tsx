import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { LegalPage, Pending } from "@/components/legal/LegalPage";

export const metadata = pageMetadata({ ...pageMeta.agb, path: "/agb", noindex: true });

/**
 * /agb is kept as a URL but removed from the footer until terms exist (audit finding 1).
 * When Axtner supplies terms (later from Frappe), add the link back in src/content/settings.ts (legalNav).
 */
export default function AgbPage() {
  return (
    <LegalPage title="AGB" path="/agb">
      <Pending>Die Allgemeinen Geschäftsbedingungen werden derzeit überarbeitet. Bei Fragen erreichen Sie uns jederzeit telefonisch oder per E-Mail.</Pending>
    </LegalPage>
  );
}
