import Link from "next/link";
import { Suspense } from "react";
import type { Kategorie } from "@/content/catalog-kategorien";
import type { Product } from "@/lib/data/types";
import { breadcrumbLd } from "@/lib/seo";
import { isPublishedPath } from "@/lib/routes";
import { mische, toCards } from "@/lib/produkte/katalog";
import { itemListLd } from "@/lib/produkte/ld";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { AnfrageAblauf } from "./AnfrageAblauf";
import { KategorieLeiste } from "./KategorieRegal";
import { ProductBrowser, ProductBrowserStatisch } from "./ProductBrowser";

/** Category page /produkte/<kategorie>: short orientation, the products, then what to settle before choosing. */
export function KategorieSeite({ kategorie: k, kategorien, alle }: { kategorie: Kategorie; kategorien: Kategorie[]; alle: Product[] }) {
  const products = mische(
    toCards(alle).filter((p) => p.category === k.category),
    (p) => p.productType ?? "",
    k.typen,
  );
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Produkte", href: "/produkte" },
    { name: k.name, href: `/produkte/${k.slug}` },
  ];
  const links = [...k.ratgeber, k.leistung].filter((l) => isPublishedPath(l.href));
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(k.h1, products.map((p) => ({ name: p.name, href: `/produkte/${p.slug}` })))]} />
      <section className="border-b border-fuge bg-kalk pb-6 pt-10">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.1fr_1fr]">
            <h1 data-hero-settle className="text-display font-bold">
              {k.h1}
            </h1>
            <p className="measure text-lg text-schiefer">{k.intro}</p>
          </div>
          <div className="mt-8">
            <KategorieLeiste kategorien={kategorien} aktuell={k.slug} />
          </div>
        </div>
      </section>
      <section aria-labelledby="produkte" className="section-y">
        <div className="container-x">
          <h2 id="produkte" className="sr-only">
            {k.name} im Überblick
          </h2>
          <Suspense fallback={<ProductBrowserStatisch products={products} alleVerlinken />}>
            <ProductBrowser products={products} alleVerlinken />
          </Suspense>
        </div>
      </section>
      <section aria-label="Hilfe bei der Auswahl" className="border-t border-fuge bg-kalk py-14 md:py-20">
        <div className="container-x">
          {k.auswahl.length > 0 && (
            <>
              <h2 className="text-h2 font-bold">Was Sie vor der Auswahl klären sollten</h2>
              <dl className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-3">
                {k.auswahl.map((a) => (
                  <div key={a.title}>
                    <dt className="text-lg font-bold">{a.title}</dt>
                    <dd className="mt-2 text-schiefer">{a.text}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {links.length > 0 && (
            <ul className="mt-8 flex flex-col gap-x-8 gap-y-1 md:flex-row md:flex-wrap" aria-label="Mehr dazu">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <AnfrageAblauf id="ablauf" className="container-x py-14" />
    </>
  );
}
