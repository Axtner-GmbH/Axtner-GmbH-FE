import Link from "next/link";
import { getPage, getSettings } from "@/lib/data";
import { ladeZiele } from "@/components/content/ziele";
import { breadcrumbLd } from "@/lib/seo";
import { breadcrumbsFor } from "@/lib/seo/breadcrumbs";
import { servicePageMetadata } from "@/components/blocks/ServicePageView";
import { Blocks } from "@/components/blocks/Blocks";
import { Ablauf } from "@/components/blocks/Ablauf";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { BildBanner } from "@/components/planungshilfen/BildBanner";
import { img } from "@/content/images";

/**
 * Planungshilfen hub. Banner in the language of the Virtueller Showroom: H1 and text, the four tools as tall photo cards.
 * Then "Kurz beantwortet", the four steps from idea to quotation, talk to a person, FAQ, further reading, closing CTA.
 * Texts come from "leistungen/planungshilfen" (src/content/pages/misc.ts); nothing new is claimed here.
 */
export const generateMetadata = () => servicePageMetadata("leistungen/planungshilfen");

export default async function PlanungshilfenPage() {
  const [page, settings] = await Promise.all([getPage("leistungen/planungshilfen"), getSettings(), ladeZiele()]);
  if (!page) return null;

  const crumbs = await breadcrumbsFor("/leistungen/planungshilfen", page.navLabel);
  const ablauf = page.blocks.find((b) => b.type === "ablauf");
  // the rest (FAQ, further reading, closing CTA) keeps the shared block design
  const rest = page.blocks.filter((b) => b.type === "faq" || b.type === "related" || b.type === "cta");
  const ablaufImages = [
    img("planungshilfen-ideen", "Laptop mit Badbildern auf dem Sofa, daneben eine Tasse Tee", "4:3"),
    img("planungshilfen-3d", "Bildschirm mit einer 3D-Ansicht eines geplanten Badezimmers", "4:3"),
    img("planungshilfen-budget", "Smartphone, Fliesenmuster und Notizblock auf einem Holztisch", "4:3"),
    img("planungshilfen-anfrage", "Fachmann misst ein Badezimmer für das Angebot aus", "4:3"),
  ];

  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />

      {/* ───────── 1 Banner: the four tools as ways in ───────── */}
      <BildBanner
        crumbs={crumbs}
        line="bg-wasser"
        h1={page.hero.heading}
        text={page.hero.text ?? ""}
        cards={[
          { title: "3D-Planer", text: "Bad oder Wohnung zeichnen, einrichten und in 3D begehen.", image: page.hero.image ?? img("planungshilfen", "Tablet mit 3D-Badplanung auf einem Holztisch"), href: "/leistungen/planungshilfen/3d-planer", action: "Bad in 3D planen", chip: "10–30 Min.", icon: "clock" },
          { title: "Bad-Budgetkalkulator", text: "Ihr Preisrahmen für das neue Bad – vor jeder Anfrage.", image: img("badmodernisierung", "Modernisiertes Bad mit großformatigen Fliesen", "4:5"), href: "/leistungen/planungshilfen/bad-budgetkalkulator", action: "Preisrahmen berechnen", chip: "2–3 Min.", icon: "clock" },
          { title: "Heizungsanfrage", text: "Drei Fragen zum Haus, dann Einschätzung und Terminvorschlag.", image: img("heizungsmodernisierung", "Neue Heizungsanlage im Technikraum", "4:5"), href: "/leistungen/planungshilfen/heizungsanfrage-assistent", action: "Heizung anfragen", chip: "2–3 Min.", icon: "clock" },
          { title: "Virtueller Showroom", text: "Badstile, Marken und Produkte in Ruhe entdecken.", image: img("showroom-virtuell", "Großzügiges Bad in warmem Abendlicht mit Naturstein und Holz", "4:5"), href: "/leistungen/planungshilfen/elements-plus", action: "Showroom ansehen" },
        ]}
      >
        {page.hero.points && (
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {page.hero.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[0.95rem] font-medium text-keramik/90">
                <span aria-hidden className="grid size-5 place-items-center rounded-full bg-keramik text-ink">
                  <svg viewBox="0 0 16 16" className="size-3">
                    <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
        )}
      </BildBanner>

      {/* ───────── 2 Kurz beantwortet ───────── */}
      {page.answer && (
        <section aria-labelledby="kurz" className="section-y bg-white">
          <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="flex items-center gap-3 text-sm font-semibold text-ink-700">
                <span aria-hidden className="h-1 w-10 rounded-full bg-signal" />
                Kurz beantwortet
              </p>
              <h2 id="kurz" className="mt-4 text-h2 font-bold">
                {page.answer.question}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-xl font-semibold leading-snug md:text-2xl">{page.answer.text}</p>
              <dl className="mt-10 grid gap-px overflow-hidden rounded-card border border-fuge bg-fuge sm:grid-cols-3">
                {page.answer.facts.map((f) => (
                  <div key={f.value} className="flex flex-col-reverse justify-end gap-1.5 bg-white p-5">
                    <dt className="text-sm leading-snug text-ink-700">{f.label}</dt>
                    <dd className="text-2xl font-bold tracking-[-0.02em] [hyphens:none]">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 text-ink-700">
                Was Sie vor der Planung klären sollten, zeigt die{" "}
                <Link href="/ratgeber/bad/badplanung-checkliste" className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                  Checkliste Badplanung
                </Link>
                . Für Kosten, Förderung und Heizlast gibt es unsere{" "}
                <Link href="/rechner" className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                  Rechner
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ───────── 3 From idea to quotation ───────── */}
      {ablauf?.type === "ablauf" && (
        <Ablauf
          layout="buehne"
          accent="wasser"
          eyebrow={ablauf.eyebrow ?? "Ablauf"}
          heading={ablauf.heading}
          intro={ablauf.intro ?? ""}
          steps={ablauf.steps.map((st, i) => ({ ...st, image: ablaufImages[i] ?? st.image }))}
        />
      )}

      {/* ───────── 4 Talk to a person ───────── */}
      <section aria-labelledby="persoenlich" className="bg-keramik">
        <div className="container-x grid gap-8 py-14 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-7">
            <h2 id="persoenlich" className="text-h3 font-bold">
              Lieber gleich mit einem Menschen planen?
            </h2>
            <p className="mt-3 max-w-xl text-lg text-ink-700">Wir beraten Sie auch persönlich – im Betrieb, in der Ausstellung oder per Video.</p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-4 lg:col-span-5 lg:justify-end">
            <a href={settings.phoneHref} className="group flex items-center gap-3 text-lg font-bold">
              <span className="grid size-11 place-items-center rounded-full bg-signal text-white">
                <Icon name="phone" className="size-5" />
              </span>
              <span className="underline decoration-transparent underline-offset-4 group-hover:decoration-current">{settings.phone}</span>
            </a>
            <Link href="/kontakt" className="self-center font-semibold underline underline-offset-4 hover:decoration-2">
              Beratung anfragen
            </Link>
          </div>
        </div>
      </section>

      <Blocks blocks={rest} prev="keramik" />
    </>
  );
}
