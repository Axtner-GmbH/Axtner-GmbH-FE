import { getProducts } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { kategorienMit } from "@/content/catalog-kategorien";
import { toCards } from "@/lib/produkte/katalog";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { AnfrageAblauf } from "@/components/products/AnfrageAblauf";
import { KategorieRegal } from "@/components/products/KategorieRegal";
import { Merkliste } from "@/components/products/Merkliste";

export const metadata = pageMetadata({
  title: "Ihre Merkliste | Axtner GmbH",
  description: "Gemerkte Produkte ansehen und gemeinsam anfragen.",
  path: "/produkte/merkliste",
  noindex: true,
});

export default async function MerklistePage() {
  const products = await getProducts();
  return (
    <>
      <section className="pb-16 pt-10">
        <div className="container-x">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Produkte", href: "/produkte" },
              { name: "Merkliste", href: "/produkte/merkliste" },
            ]}
          />
          <h1 className="mt-8 text-display font-bold">Ihre Merkliste</h1>
          <Merkliste leer={<KategorieRegal kategorien={kategorienMit(products)} products={toCards(products)} />} />
        </div>
      </section>
      <div className="border-t border-fuge bg-kalk">
        <AnfrageAblauf id="ablauf" className="container-x py-14" />
      </div>
    </>
  );
}
