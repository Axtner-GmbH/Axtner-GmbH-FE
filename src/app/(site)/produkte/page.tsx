import { Suspense } from "react";
import { getProducts } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { kategorienMit } from "@/content/catalog-kategorien";
import { mische, toCards } from "@/lib/produkte/katalog";
import { itemListLd } from "@/lib/produkte/ld";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { AnfrageAblauf } from "@/components/products/AnfrageAblauf";
import { KategorieRegal } from "@/components/products/KategorieRegal";
import { ProductBrowser, ProductBrowserStatisch } from "@/components/products/ProductBrowser";

export const metadata = pageMetadata({
  title: "Produkte für Bad & Heizung vom Fachbetrieb | Axtner",
  description: "Waschtische, Duschen, WCs, Armaturen und Heizkörper im Überblick. Produkte merken, gemeinsam anfragen und ein Angebot mit Montage erhalten.",
  path: "/produkte",
});

export default async function ProduktePage() {
  const listed = await getProducts();
  const kategorien = kategorienMit(listed);
  // one product of each category in turn, and within a category one of each type: the first screen shows the range
  const karten = toCards(listed);
  const products = mische(
    [...new Set([...kategorien.map((k) => k.category), ...karten.map((p) => p.category)])].flatMap((c) =>
      mische(
        karten.filter((p) => p.category === c),
        (p) => p.productType ?? "",
        kategorien.find((k) => k.category === c)?.typen,
      ),
    ),
    (p) => p.category,
  );
  const marken = new Set(products.map((p) => p.brand)).size;
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Produkte", href: "/produkte" },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd("Produktkategorien", kategorien.map((k) => ({ name: k.name, href: `/produkte/${k.slug}` })))]} />
      <section className="border-b border-fuge bg-kalk pb-10 pt-10 md:pb-14">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.1fr_1fr]">
            <h1 data-hero-settle className="text-display font-bold">
              Produkte für Bad und Heizung
            </h1>
            <p className="measure text-lg text-schiefer">
              {products.length} Produkte von {marken} Marken, die wir liefern und einbauen. Merken Sie sich, was Ihnen gefällt, und senden Sie uns die Liste: Sie erhalten ein Angebot, das zu Ihrem Raum passt.
            </p>
          </div>
          <div className="mt-9">
            <KategorieRegal kategorien={kategorien} products={products} />
          </div>
        </div>
      </section>
      <section aria-labelledby="alle-produkte" className="section-y">
        <div className="container-x">
          <h2 id="alle-produkte" className="mb-8 text-h2 font-bold">
            Alle Produkte durchsuchen
          </h2>
          {/* useSearchParams needs a Suspense boundary: the static page shows the same view without filters. */}
          <Suspense fallback={<ProductBrowserStatisch products={products} />}>
            <ProductBrowser products={products} />
          </Suspense>
        </div>
      </section>
      <div className="border-t border-fuge bg-kalk">
        <AnfrageAblauf id="ablauf" className="container-x py-14" />
      </div>
    </>
  );
}
