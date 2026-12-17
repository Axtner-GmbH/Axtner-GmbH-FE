import { notFound } from "next/navigation";
import { getProduct, getProducts } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { kategorienMit, kategorieVonSlug } from "@/content/catalog-kategorien";
import { farbeVon } from "@/lib/produkte/katalog";
import { isIndexable } from "@/lib/produkte/oeffentlich";
import { ladeZiele } from "@/components/content/ziele";
import { KategorieSeite } from "@/components/products/KategorieSeite";
import { PlanerObjekt } from "@/components/products/PlanerObjekt";
import { ProduktSeite } from "@/components/products/ProduktSeite";

/**
 * /produkte/<kategorie> and /produkte/<produkt> share this address. Category slugs are reserved (catalog-kategorien.ts),
 * so a product can never take one over.
 */
export async function generateStaticParams() {
  const products = await getProducts();
  return [...kategorienMit(products), ...products].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/produkte/[slug]">) {
  const { slug } = await params;
  const k = kategorieVonSlug(slug);
  if (k) return pageMetadata({ title: k.title, description: k.description, path: `/produkte/${k.slug}` });
  const p = await getProduct(slug);
  if (!p || p.hidden) return {};
  if (p.placeholder)
    return pageMetadata({ title: `${p.name} im 3D-Planer | Axtner`, description: "Beispielobjekt für die Einrichtung im 3D-Planer.", path: `/produkte/${p.slug}`, noindex: true });
  const farbe = farbeVon(p);
  return pageMetadata({
    title: `${p.name} | Axtner Bad Wörishofen`,
    description: `${p.name}${farbe ? `, ${farbe}` : ""}: Angaben zum Produkt, Beratung und Angebot mit Montage vom Fachbetrieb Axtner in Bad Wörishofen.`,
    path: `/produkte/${p.slug}`,
    noindex: !isIndexable(p),
  });
}

export default async function ProductPage({ params }: PageProps<"/produkte/[slug]">) {
  const { slug } = await params;
  const [alle] = await Promise.all([getProducts(), ladeZiele()]);
  const k = kategorieVonSlug(slug);
  if (k) {
    const kategorien = kategorienMit(alle);
    if (!kategorien.includes(k)) notFound();
    return <KategorieSeite kategorie={k} kategorien={kategorien} alle={alle} />;
  }
  const p = await getProduct(slug);
  if (!p || p.hidden) notFound();
  return p.placeholder ? <PlanerObjekt product={p} /> : <ProduktSeite product={p} alle={alle} />;
}
