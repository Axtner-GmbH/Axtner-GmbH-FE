import Link from "next/link";
import { getSettings } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { pageMeta, partners } from "@/content/pages/misc";
import { styleLabels } from "@/content/catalog";
import { img } from "@/content/images";
import type { ImageRef, Style } from "@/lib/data/types";
import { PlanningTools } from "@/components/blocks/PlanningTools";
import { JsonLd } from "@/components/seo/JsonLd";
import { Img } from "@/components/ui/Img";
import { LinkButton } from "@/components/ui/Button";
import { Blocks } from "@/components/blocks/Blocks";
import { showroomBlocks, showroomFaq } from "@/content/pages/planungshilfen";

export const metadata = pageMetadata({ ...pageMeta.elementsPlus, path: "/leistungen/planungshilfen/elements-plus" });

/*
 * Own virtual showroom. It replaces the embedded ELEMENTS Plus app: nothing is taken from
 * elements-show.de / ELEMENTS Plus (brief hard rule). Styles link into our own catalogue.
 * Layout: dark curved hero (homepage language), the four styles as a staggered gallery,
 * the bathroom brands we install, the real showrooms, then the other tools.
 */
const styles: { id: Style; text: string; image: ImageRef }[] = [
  { id: "modern", text: "Klare Linien, große Fliesen, matte Oberflächen.", image: img("stil-modern", "Modernes Bad mit großformatigen grauen Fliesen und schwarzen Armaturen", "4:5") },
  { id: "natuerlich", text: "Holz, Stein und warme Erdtöne.", image: img("stil-natuerlich", "Bad mit Eichenholz-Waschtisch, Natursteinfliesen und Pflanzen", "4:5") },
  { id: "abwechslungsreich", text: "Farben, Muster und mutige Kombinationen.", image: img("stil-abwechslungsreich", "Bad mit grünen Wandfliesen, Terrazzo-Boden und Messingarmaturen", "4:5") },
  { id: "klassisch", text: "Zeitlose Formen und feine Details.", image: img("stil-klassisch", "Klassisches Bad mit freistehender Wanne und hellen Wandpaneelen", "4:5") },
];

/** the bathroom and drinking-water brands among our partners (the heating brands belong elsewhere) */
const BAD_MARKEN = ["Geberit", "GROHE", "Ideal Standard", "SCHELL", "VIGOUR", "Viega", "Grünbeck", "KEMPER"];

export default async function VirtualShowroomPage() {
  const s = await getSettings();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Planungshilfen", href: "/leistungen/planungshilfen" },
    { name: "Virtueller Showroom", href: "/leistungen/planungshilfen/elements-plus" },
  ];
  const marken = BAD_MARKEN.map((n) => partners.find((p) => p.name === n)).filter((p): p is (typeof partners)[number] => Boolean(p));

  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      {/* ───────── Hero = the style gallery ───────── */}
      <section id="stile" aria-labelledby="showroom-titel" className="relative isolate overflow-hidden bg-ink text-keramik">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-eiche" />
        <div className="container-x pb-14 pt-8 lg:pb-16 lg:pt-10">
          <nav aria-label="Brotkrumen" className="text-sm text-keramik/70">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.href} className="underline-offset-4 hover:text-keramik hover:underline">
                      {c.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-keramik">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-14">
            <h1 id="showroom-titel" className="text-[clamp(2.3rem,1.3rem+3vw,4rem)] font-bold leading-[1.03] tracking-[-0.03em] lg:col-span-7">
              Welcher Badstil passt zu Ihnen?
            </h1>
            <div className="lg:col-span-5">
              <p className="text-lg leading-relaxed text-keramik/80">
                Vier Richtungen als Ausgangspunkt. Ein Klick zeigt Ihnen die passenden Produkte aus unserem Katalog – Ihre Favoriten übernehmen Sie in den 3D-Planer.
              </p>
            </div>
          </div>

          {/* phones: swipe through the styles; desktop: four tall panels side by side */}
          <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-12 lg:grid-cols-4">
            {styles.map((st, i) => (
              <li key={st.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
                <Link href={`/produkte?style=${st.id}&room=bad`} className="group relative isolate block overflow-hidden rounded-card">
                  <Img
                    image={st.image}
                    priority={i < 2}
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 80vw"
                    className="aspect-[4/5] lg:aspect-[3/4]"
                    imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-settle) group-hover:scale-[1.05]"
                  />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 -z-0 h-2/3 bg-[linear-gradient(to_top,rgb(7_6_4/0.88),rgb(7_6_4/0))]" />
                  <span className="absolute inset-x-0 bottom-0 p-5">
                    <span className="block text-2xl font-bold">{styleLabels[st.id]}</span>
                    <span className="mt-1 block text-sm text-keramik/85">{st.text}</span>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-keramik underline decoration-signal decoration-2 underline-offset-[6px]">
                      Produkte ansehen
                      <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                        <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                      </svg>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <LinkButton href="/leistungen/planungshilfen/3d-planer" arrow className="rounded-card px-6 py-3.5">
              Bad in 3D planen
            </LinkButton>
            <Link href="/leistungen/bad/badinspiration-und-musterbaeder" className="font-semibold text-keramik underline underline-offset-4 hover:decoration-2">
              Mehr Ideen: Badinspiration und Musterbäder
            </Link>
          </div>
        </div>
      </section>

      <Blocks blocks={showroomBlocks} prev="ink" />

      {/* ───────── Brands ───────── */}
      {marken.length > 0 && (
        <section aria-labelledby="marken" className="section-y border-t border-fuge bg-white">
          <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 id="marken" className="text-h2 font-bold">
                Marken, die wir im Bad einbauen
              </h2>
              <p className="mt-4 text-lg text-ink-700">Hersteller, deren Produkte wir planen und einbauen – für Keramik, Armaturen, Vorwand und Trinkwasser.</p>
              <Link href="/ueber-uns/partner" className="mt-6 inline-block font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                Alle Partner ansehen
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-card border border-fuge bg-fuge sm:grid-cols-4 lg:col-span-8">
              {marken.map((p) => (
                <li key={p.name} className="flex min-h-24 items-center justify-center bg-white px-4 py-6 text-center text-lg font-bold tracking-[-0.01em]">
                  {p.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────── Real showrooms ───────── */}
      {s.showrooms.length > 0 && (
        <section aria-labelledby="live" className="bg-ink text-keramik">
          <div className="container-x grid gap-10 py-16 lg:grid-cols-12 lg:items-center lg:py-20">
            <div className="lg:col-span-6">
              <h2 id="live" className="text-h2 font-bold">
                Lieber live ansehen?
              </h2>
              <p className="mt-4 max-w-lg text-lg text-keramik/80">
                Viele Produkte zeigen wir Ihnen in den Ausstellungen in {s.showrooms.map((r) => r.city).join(" und ")}. Vereinbaren Sie vorher einen Termin, dann nehmen wir uns Zeit für Sie.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <LinkButton href="/kontakt" arrow className="rounded-card px-6 py-3.5">
                  Termin vereinbaren
                </LinkButton>
                <LinkButton href="/leistungen/planungshilfen/bad-budgetkalkulator" variant="outline-light" arrow className="rounded-card px-6 py-3.5">
                  Badbudget berechnen
                </LinkButton>
              </div>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-card bg-keramik/15 sm:grid-cols-2 lg:col-span-6">
              {s.showrooms.map((r) => (
                <li key={r.name} className="bg-ink p-6">
                  <p className="text-sm text-keramik/70">Ausstellung</p>
                  <p className="mt-1 text-2xl font-bold">{r.city}</p>
                  <p className="mt-2 text-sm text-keramik/80">{r.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Blocks blocks={[showroomFaq]} prev="ink" />
      <PlanningTools heading="Hier finden Sie weitere Planungshilfen:" exclude={["elements-plus"]} />
    </>
  );
}
