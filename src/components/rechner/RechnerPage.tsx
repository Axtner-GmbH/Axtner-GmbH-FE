import type { ReactNode } from "react";
import type { Block, FaqItem } from "@/lib/data/types";
import { getSettings } from "@/lib/data";
import { getRechnerParameter, RECHNER_STAND } from "@/lib/data/rechner";
import { breadcrumbLd } from "@/lib/seo";
import { rechnerBySlug, type RechnerSlug } from "@/lib/rechner/katalog";
import { fmtNumber } from "@/lib/rechner/format";
import { absoluteUrl } from "@/lib/utils";
import { img } from "@/content/images";
import { PageHero } from "@/components/blocks/PageHero";
import { Blocks } from "@/components/blocks/Blocks";
import { SectionTitle } from "@/components/blocks/SectionTitle";
import { Pruefen, RichText } from "@/components/content/RichText";
import { JsonLd } from "@/components/seo/JsonLd";

/**
 * Server-rendered frame of every calculator page (brief: interactive island + explanation, method,
 * assumptions, "Stand" and disclaimer). The island itself is the only client code.
 */
export async function RechnerPage({
  slug,
  description,
  eyebrow,
  heroText,
  intro,
  children,
  methode,
  formeln,
  annahmen,
  grenzen,
  faq,
  related,
  cta,
}: {
  slug: RechnerSlug;
  description: string;
  eyebrow: string;
  heroText: string;
  /** Answer-first paragraphs (RichText markup). */
  intro: string[];
  children: ReactNode;
  methode: string[];
  formeln: string[];
  /** Parameter ids shown in the "Annahmen" table. */
  annahmen: readonly string[];
  grenzen: string[];
  faq: FaqItem[];
  related: { label: string; href: string; text?: string }[];
  cta: Extract<Block, { type: "cta" }>;
}) {
  const settings = await getSettings();
  const r = rechnerBySlug(slug);
  const path = `/rechner/${slug}`;
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Rechner", href: "/rechner" },
    { name: r.title, href: path },
  ];
  const webApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: r.title,
    description,
    url: absoluteUrl(path),
    inLanguage: "de-DE",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Alle (im Webbrowser)",
    browserRequirements: "Erfordert JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
    provider: { "@type": "Organization", name: settings.companyName, url: absoluteUrl("/") },
  };
  const params = annahmen.map((id) => getRechnerParameter(id));

  return (
    <>
      <JsonLd data={[webApp, breadcrumbLd(crumbs)]} />
      <PageHero eyebrow={eyebrow} heading={r.title} text={heroText} image={img(r.image.name, r.image.alt)} breadcrumbs={crumbs} compact />

      <section className="section-y">
        <div className="container-x max-w-4xl space-y-5 text-lead text-ink-700">
          {intro.map((p, i) => (
            <p key={p} data-answer-first={i === 0 ? "" : undefined}>
              <RichText text={p} />
            </p>
          ))}
          <p className="text-sm text-schiefer">
            Kostenlos, ohne Anmeldung und ohne Kontaktdaten. Ihre Eingaben bleiben in Ihrem Browser. Stand der hinterlegten Werte: {RECHNER_STAND}.
          </p>
        </div>
      </section>

      <section className="pb-16 md:pb-24" aria-label="Rechner">
        {/* data-werkzeug: the heatmap counts "start" and "genutzt" of this calculator (only with consent) */}
        <div className="container-x" data-werkzeug={`rechner-${slug}`}>
          {children}
        </div>
      </section>

      <section id="methode" className="section-y scroll-mt-28 bg-kalk">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionTitle title="So rechnen wir" />
          <div className="prose-axtner">
            {methode.map((p) => (
              <p key={p}>
                <RichText text={p} />
              </p>
            ))}
            <div className="not-prose mt-6 space-y-2 rounded-card border border-fuge bg-keramik p-6">
              {formeln.map((f) => (
                <p key={f} className="font-mono text-[0.95rem] text-ink">
                  {f}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="annahmen" className="section-y scroll-mt-28">
        <div className="container-x">
          <SectionTitle
            title="Annahmen und Quellen"
            intro={`Alle Werte pflegen wir zentral mit Stand und Quelle. Stand: ${RECHNER_STAND}. Wo keine belastbare Quelle vorliegt, setzen wir keinen Wert an – dann tragen Sie Ihren eigenen Wert ein.`}
          />
          <div className="mt-10 overflow-x-auto border-y-2 border-ink" tabIndex={0} role="region" aria-label="Tabelle der Annahmen">
            <table className="w-full min-w-[44rem] border-collapse text-left tabular-nums text-[0.95rem]">
              <caption className="sr-only">Hinterlegte Werte mit Stand und Quelle</caption>
              <thead>
                <tr className="border-b border-ink text-schiefer">
                  <th scope="col" className="px-5 py-3 text-sm font-semibold">Annahme</th>
                  <th scope="col" className="px-5 py-3 text-sm font-semibold">Wert</th>
                  <th scope="col" className="px-5 py-3 text-sm font-semibold">Stand</th>
                  <th scope="col" className="px-5 py-3 text-sm font-semibold">Quelle</th>
                </tr>
              </thead>
              <tbody>
                {params.map((p) => (
                  <tr key={p.id} className="border-t border-fuge align-top ">
                    <th scope="row" className="px-5 py-3 font-semibold text-ink">
                      {p.label}
                    </th>
                    <td className="whitespace-nowrap px-5 py-3">
                      {p.value === null ? (
                        <>
                          Ihre Eingabe <Pruefen note="kein Wert hinterlegt" />
                        </>
                      ) : (
                        `${fmtNumber(p.value, 3)}${p.unit ? ` ${p.unit}` : ""}`
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      {p.stand}
                      {!p.verified && p.value !== null && (
                        <span data-pruefen title={p.note ?? p.label} className="ml-1 text-sm font-bold text-amber-900">
                          ungeprüft
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      {p.source ? (
                        <a href={p.source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-wasser underline underline-offset-4">
                          {p.source.title}
                          <span className="sr-only"> (externer Link)</span>
                        </a>
                      ) : (
                        <span className="text-schiefer">{p.value === null ? "–" : "Orientierungswert ohne Quelle"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="grenzen" className="section-y scroll-mt-28 bg-kalk">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionTitle title="Grenzen des Rechners" />
          <div className="prose-axtner">
            <ul>
              {grenzen.map((g) => (
                <li key={g}>
                  <RichText text={g} />
                </li>
              ))}
            </ul>
            <p className="text-sm">
              Alle Ergebnisse sind unverbindliche Orientierungswerte (Stand {RECHNER_STAND}) und keine Rechts-, Steuer- oder Förderberatung. Verbindlich sind
              allein Ihr Angebot, die Förderzusage und die Fachplanung vor Ort.
            </p>
          </div>
        </div>
      </section>

      <Blocks
        blocks={[
          { type: "faq", heading: "Häufige Fragen", items: faq },
          { type: "related", heading: "Weiterlesen und weiterplanen", items: related },
          cta,
        ]}
      />
    </>
  );
}
