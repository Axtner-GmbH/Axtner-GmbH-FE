import type { Metadata } from "next";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata: Metadata = { title: "Seite nicht gefunden | Axtner GmbH", robots: { index: false } };

/** Global 404 (also the target of proxy.ts for unknown slugs) – with the full site chrome, real 404 status. */
export default function GlobalNotFound() {
  return (
    <SiteShell>
      <NotFoundContent />
    </SiteShell>
  );
}
