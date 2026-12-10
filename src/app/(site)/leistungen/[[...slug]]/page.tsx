import { ServicePageView, servicePageMetadata } from "@/components/blocks/ServicePageView";
import { getAllPageSlugs } from "@/lib/data";

/** /leistungen and all service pages below it (Bad, Heizung, Haustechnik, Lüftung). */
export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return slugs
    .filter((s) => s === "leistungen" || (s.startsWith("leistungen/") && !s.startsWith("leistungen/planungshilfen")))
    .map((s) => ({ slug: s === "leistungen" ? [] : s.split("/").slice(1) }));
}

function toSlug(parts?: string[]) {
  return ["leistungen", ...(parts ?? [])].join("/");
}

export async function generateMetadata({ params }: PageProps<"/leistungen/[[...slug]]">) {
  const { slug } = await params;
  return servicePageMetadata(toSlug(slug));
}

export default async function LeistungenPage({ params }: PageProps<"/leistungen/[[...slug]]">) {
  const { slug } = await params;
  return <ServicePageView slug={toSlug(slug)} />;
}
