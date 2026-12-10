import { getPlannerCatalog, getSettings } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { Planner } from "@/components/planner/Planner";

export const metadata = pageMetadata({ ...pageMeta.planer, path: "/leistungen/planungshilfen/3d-planer" });

/**
 * 3D Planer. The start screen is server-rendered (never blank); editor and 3D view load on the client.
 * Catalogue comes from the data layer (placeholder products until the GC import runs).
 */
export default async function PlanerPage() {
  const [catalog, settings] = await Promise.all([getPlannerCatalog(), getSettings()]);
  return <Planner catalog={catalog} phone={settings.phone} />;
}
