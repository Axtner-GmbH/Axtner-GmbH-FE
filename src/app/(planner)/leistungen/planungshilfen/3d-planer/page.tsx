import { getPlannerCatalog, getSettings } from "@/lib/data";
import { breadcrumbLd, faqLd, pageMetadata, webAppLd } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { planerCrumbs, planerFaq } from "@/content/planer";
import { JsonLd } from "@/components/seo/JsonLd";
import { Planner } from "@/components/planner/Planner";

const PATH = "/leistungen/planungshilfen/3d-planer";
export const metadata = pageMetadata({ ...pageMeta.planer, path: PATH });

/**
 * 3D Planer. The start screen with its questions is server-rendered (never blank); editor and 3D view load on the client.
 * The catalogue comes from the data layer.
 */
export default async function PlanerPage() {
  const [catalog, settings] = await Promise.all([getPlannerCatalog(), getSettings()]);
  return (
    <>
      <JsonLd data={[breadcrumbLd(planerCrumbs), webAppLd({ name: "3D-Badplaner", description: pageMeta.planer.description, path: PATH, category: "DesignApplication" }, settings), faqLd(planerFaq)]} />
      <Planner
        catalog={catalog}
        phone={settings.phone}
        info={
          <section aria-labelledby="planer-fragen" className="mt-14 max-w-3xl">
            <h2 id="planer-fragen" className="text-h3 font-bold">
              Häufige Fragen zum 3D-Badplaner
            </h2>
            <dl className="mt-5 divide-y divide-fuge border-y border-fuge">
              {planerFaq.map((f) => (
                <div key={f.question} className="py-4">
                  <dt className="font-bold">{f.question}</dt>
                  <dd className="mt-1 text-ink-700">{f.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        }
      />
    </>
  );
}
