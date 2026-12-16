import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/data";
import { breadcrumbLd, pageMetadata, productLd } from "@/lib/seo";
import { roomLabels, styleLabels } from "@/content/catalog";
import { missingPhotos } from "@/content/catalog-photos";
import { formatPrice } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { ProductCard } from "@/components/products/ProductCard";

/** Indexed once there is real product data (description + article number) or real dimensions from a manufacturer model. */
function isIndexable(p: {
  placeholder: boolean;
  approxDimensions?: boolean;
  hasProductData?: boolean;
}) {
  return !p.placeholder && (Boolean(p.hasProductData) || !p.approxDimensions);
}

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/produkte/[slug]">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  return pageMetadata({
    title: `${p.name} | Axtner GmbH, Heizung & Bad in Bad Wörishofen`,
    description: `${p.name} (${p.categoryLabel}) – ${p.description}`.slice(
      0,
      158,
    ),
    path: `/produkte/${p.slug}`,
    // indexable once real product data (exact dimensions, price) comes from the GC import
    noindex: !isIndexable(p),
  });
}

export default async function ProductPage({
  params,
}: PageProps<"/produkte/[slug]">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const sameCategory = (await getProducts({ category: p.category })).filter(
    (r) => r.slug !== p.slug,
  );
  // same product type first ("Aufsatzschalen" next to "Aufsatzschalen"), then the rest of the category
  const related = [
    ...sameCategory.filter((r) => r.productType === p.productType),
    ...sameCategory.filter((r) => r.productType !== p.productType),
  ].slice(0, 3);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Produkte", href: "/produkte" },
    { name: p.name, href: `/produkte/${p.slug}` },
  ];
  const specs = [
    ["Kategorie", p.categoryLabel],
    ...(p.productType ? [["Produktart", p.productType]] : []),
    ["Hersteller", p.brand],
    ...(p.variants[0] && p.variants[0].id !== "standard"
      ? [["Farbe / Oberfläche", p.variants[0].label]]
      : []),
    ...(p.sku ? [["Artikelnummer", p.sku]] : []),
    ...(p.manufacturerNumber
      ? [["Herstellernummer", p.manufacturerNumber]]
      : []),
    ...(p.manufacturerDims
      ? [["Maße laut Hersteller", p.manufacturerDims]]
      : []),
    [
      p.approxDimensions
        ? "Maße im Planer (Richtwerte)"
        : "Maße im Planer (B × T × H)",
      `${p.width} × ${p.depth} × ${p.height} mm`,
    ],
    ["Räume", p.roomTypes.map((r) => roomLabels[r]).join(", ")],
    ["Stile", p.styles.map((s) => styleLabels[s]).join(", ")],
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), productLd(p)]} />
      <section className="pb-24 pt-28">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <div className="mt-10 grid gap-12 lg:grid-cols-2">
            <ProductDetailClient product={p} missingPhotos={process.env.NODE_ENV === "development" ? missingPhotos(p.slug) : []} />
            <div>
              <p className="label text-schiefer">{p.categoryLabel}</p>
              <h1 className="mt-3 text-display font-bold text-balance">
                {p.name}
              </h1>
              <p className="figure mt-4 text-2xl">
                {formatPrice(p.price, "ab ")}
              </p>
              <p className="measure mt-6 text-lg text-schiefer">
                {p.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton
                  href={`/leistungen/planungshilfen/3d-planer?produkt=${p.slug}`}
                >
                  Im Planer verwenden
                </LinkButton>
                <LinkButton
                  href={`/kontakt?betreff=${encodeURIComponent(`Angebot: ${p.name}${p.sku ? ` (${p.sku})` : ""}`)}`}
                  variant="outline"
                  arrow={false}
                >
                  Angebot anfragen
                </LinkButton>
              </div>
              <dl className="mt-12 divide-y divide-fuge border-y border-fuge">
                {specs.map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-sm"
                  >
                    <dt className="label text-schiefer">{k}</dt>
                    <dd className="text-ink tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              {p.features && p.features.length > 0 && (
                <section className="mt-12" aria-labelledby="produktdetails">
                  <h2 id="produktdetails" className="text-h3 font-bold">
                    Produktdetails
                  </h2>
                  <ul className="measure mt-4 list-disc space-y-2 pl-5 text-schiefer marker:text-fuge">
                    {p.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </section>
              )}
              {p.approxDimensions && (
                <p className="mt-6 text-sm text-schiefer">
                  Im 3D-Planer verwenden wir für dieses Produkt Richtmaße.
                  Genaue Maße, Ausführungen und Preis erhalten Sie mit Ihrem
                  Angebot.
                </p>
              )}
              {p.placeholder && (
                <p className="mt-6 text-sm text-schiefer">
                  Beispielprodukt: Daten und 3D-Modell sind Platzhalter, bis das
                  Sortiment importiert ist.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="section-y bg-kalk">
          <div className="container-x">
            <h2 className="text-h2 font-bold">Ähnliche Produkte</h2>
            <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <ProductCard product={r} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
