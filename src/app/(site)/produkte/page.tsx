import { Suspense } from "react";
import { getProductFacets, getProducts } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { PageHero } from "@/components/blocks/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductBrowser } from "@/components/products/ProductBrowser";
import { ProductCard } from "@/components/products/ProductCard";
import { img } from "@/content/images";

export const metadata = pageMetadata({ ...pageMeta.produkte, path: "/produkte" });

export default async function ProduktePage() {
  const [products, facets] = await Promise.all([getProducts(), getProductFacets()]);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Produkte", href: "/produkte" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHero heading="Produkte für Bad, Heizung und Wohnen" text="Filtern Sie nach Raum, Stil, Marke und Preis – und übernehmen Sie Ihre Auswahl direkt in den 3D Planer." image={img("produkte", "Ausstellungsfläche mit Waschtischen und Armaturen in warmem Licht")} breadcrumbs={crumbs} compact />
      <section className="section-y">
        <div className="container-x">
          <p className="mb-10 max-w-3xl rounded-card border border-dashed border-schiefer/50 p-5 text-sm text-schiefer">
            Hinweis: Der Katalog zeigt derzeit neutrale Beispielprodukte. Das echte Sortiment wird aus dem Großhandels-Export übernommen.
          </p>
          {/* useSearchParams needs a Suspense boundary: the static shell shows the full list. */}
          <Suspense
            fallback={
              <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:ml-[calc(280px+2.5rem)]">
                {products.map((p) => (
                  <li key={p.slug}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            }
          >
            <ProductBrowser products={products} facets={facets} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
