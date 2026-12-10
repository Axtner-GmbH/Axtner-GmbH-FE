import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/blocks/PageHero";
import { PlanningTools } from "@/components/blocks/PlanningTools";
import { JsonLd } from "@/components/seo/JsonLd";
import { KlimaPlaner } from "@/components/klima/KlimaPlaner";

const PATH = "/leistungen/planungshilfen/klima-planer";

export const metadata = pageMetadata({
  title: "Klima-Planer: Wie viele Klimageräte brauche ich? | Axtner",
  description: "Raumgröße eingeben, Raum in 3D ansehen und einen Richtwert für Kühllast und Anzahl der Klimageräte erhalten. Danach direkt ein Angebot anfragen.",
  path: PATH,
});

export default function KlimaPlanerPage() {
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Planungshilfen", href: "/leistungen/planungshilfen" },
    { name: "Klima-Planer", href: PATH },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero heading="Klima-Planer: Wie viele Klimageräte braucht Ihr Raum?" text="Geben Sie die Maße Ihrer Räume ein. Sie sehen den Raum in 3D, erhalten einen Richtwert für die Kühllast und die Zahl der Innengeräte und können daraus direkt ein Angebot anfragen." breadcrumbs={crumbs} compact />
      <section className="section-y">
        <div className="container-x">
          <KlimaPlaner />
        </div>
      </section>
      <PlanningTools heading="Hier finden Sie weitere Planungshilfen:" exclude={["klima-planer"]} />
    </>
  );
}
