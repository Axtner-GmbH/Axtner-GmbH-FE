import { getNews } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { JsonLd } from "@/components/seo/JsonLd";
import { NewsFilter } from "@/components/news/NewsFilter";
import { SektionHero } from "@/components/ueber-uns/SektionHero";
import { img } from "@/content/images";

export const metadata = pageMetadata({ ...pageMeta.aktuelles, path: "/ueber-uns/aktuelles" });

export default async function AktuellesPage() {
  const { items } = await getNews(1, 100);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Über uns", href: "/ueber-uns" },
    { name: "Aktuelles", href: "/ueber-uns/aktuelles" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <SektionHero
        id="aktuelles"
        crumbs={crumbs}
        h1="Aktuelles"
        lines={["Aktuelles.", "Neues aus Bad und Heizung."]}
        text="Produktneuheiten, Trends und Inspiration rund um Bad, Heizung und Küche."
        image={img("aktuelles", "Detailaufnahme einer modernen Armatur mit Wasserstrahl")}
        ctas={[
          { label: "Zu den Beiträgen", href: "#beitraege" },
          { label: "Zu den Ratgebern", href: "/ratgeber" },
        ]}
      />
      <section id="beitraege" aria-labelledby="beitraege-titel" className="section-y scroll-mt-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="beitraege-titel" className="text-h2 font-bold">
              Neuigkeiten, Trends und Inspiration
            </h2>
            <p className="text-ink-700">{items.length} Beiträge</p>
          </div>
          <div className="mt-8">
            <NewsFilter items={items} />
          </div>
        </div>
      </section>
    </>
  );
}
