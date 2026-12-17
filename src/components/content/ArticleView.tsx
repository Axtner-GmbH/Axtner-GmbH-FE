import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Article, Author } from "@/lib/data/content-schema";
import type { SiteSettings } from "@/lib/data/types";
import { getArticle, getArticles, getAuthors, getClusters, getFundingPrograms, getSettings } from "@/lib/data";
import { getFacts } from "@/lib/data/adapters/mock";
import { FoerderFinder } from "@/components/signature/FoerderFinder";
import { Temperaturhub } from "@/components/signature/Temperaturhub";
import { AbstandLautstaerke, type Gebiet } from "@/components/signature/AbstandLautstaerke";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";
import { ArtikelHero } from "./ArtikelHero";
import { Cta } from "@/components/blocks/Blocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { Accordion } from "@/components/ui/Accordion";
import { img } from "@/content/images";
import { absoluteUrl, formatDate, vtName } from "@/lib/utils";
import { OffenePunkte, RichText, plainText } from "./RichText";
import { bereinigeArtikel } from "./bereinigen";
import { ladeZiele } from "./ziele";
import { RichNodes } from "./RichNodes";
import { Leitung, type Flow } from "@/components/signature/Leitung";

type Tone = "wasser" | "kupfer" | "schiefer" | "eiche";
/** What the pipe carries per topic colour (DESIGN-PLAN §3): water for Bad, heat for Heizung, both elsewhere. */
const FLOW: Record<Tone, Flow> = { wasser: "wasser", kupfer: "waerme", schiefer: "beide", eiche: "beide" };
/** Topic colour of the hero line and photo outline (literal classes for Tailwind). */
const TONE: Record<Tone, { bg: string; border: string }> = {
  wasser: { bg: "bg-wasser", border: "border-wasser" },
  kupfer: { bg: "bg-kupfer", border: "border-kupfer" },
  schiefer: { bg: "bg-schiefer", border: "border-schiefer" },
  eiche: { bg: "bg-eiche", border: "border-eiche" },
};

/**
 * Long-form template for Ratgeber pillars/clusters, Förderung pages and the Förderung hub.
 * Calm reading layout: "Die Leitung" is TOC + reading progress in one (no decorative motion),
 * E-E-A-T block (author, reviewer, dates, sources, company box) and Article/FAQ/Breadcrumb JSON-LD.
 */

export async function articleMetadata(slug: string): Promise<Metadata> {
  const a = await getArticle(slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.description, path: `/${a.slug}`, image: img(a.image.name, a.image.alt).src, noindex: a.noindex, type: "article" });
}

/** Word count of the visible article text (used for reading time and the content QA report). */
export function articleWordCount(a: Article) {
  const parts: string[] = [a.lead];
  for (const n of a.body) {
    if (n.type === "h2" || n.type === "h3" || n.type === "p") parts.push(n.text);
    else if (n.type === "ul" || n.type === "ol" || n.type === "checklist") parts.push(...n.items);
    else if (n.type === "table") parts.push(n.caption, ...n.head, ...n.rows.flat(), n.note ?? "");
    else if (n.type === "callout") parts.push(n.title, n.text);
    else if (n.type === "steps") parts.push(...n.items.flatMap((s) => [s.title, s.text]));
  }
  for (const f of a.faq) parts.push(f.question, f.answer);
  return parts.map(plainText).join(" ").split(/\s+/).filter(Boolean).length;
}

async function crumbsFor(a: Article) {
  const all = await getArticles();
  const segs = a.slug.split("/");
  const crumbs = [{ name: "Home", href: "/" }];
  for (let i = 0; i < segs.length; i++) {
    const path = segs.slice(0, i + 1).join("/");
    const name = path === "ratgeber" ? "Ratgeber" : path === a.slug ? a.navLabel : all.find((x) => x.slug === path)?.navLabel;
    if (name) crumbs.push({ name, href: `/${path}` });
  }
  return crumbs;
}

const CTAS: Record<Article["cta"], Parameters<typeof Cta>[0]["block"]> = {
  "heizung-assistent": {
    type: "cta",
    heading: "Welche Heizung passt zu Ihrem Haus?",
    text: "Drei kurze Fragen im Heizungsanfrage-Assistenten – danach meldet sich ein Heizungsfachmann von Axtner mit einer ersten Einschätzung.",
    primary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
    secondary: { label: "Kontakt aufnehmen", href: "/kontakt" },
  },
  "bad-budget": {
    type: "cta",
    heading: "Was kostet Ihr neues Bad?",
    text: "Der Bad-Budgetkalkulator zeigt Ihnen in wenigen Schritten einen Kostenrahmen. Im 3D-Planer entwerfen Sie Ihr Bad selbst.",
    primary: { label: "Bad-Budget berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
    secondary: { label: "Bad in 3D planen", href: "/leistungen/planungshilfen/3d-planer" },
  },
  "3d-planer": {
    type: "cta",
    heading: "Planen Sie Ihr Bad in 3D",
    text: "Grundriss zeichnen, Dusche und Waschtisch platzieren, Fliesen wählen – kostenlos, ohne Anmeldung und von überall in Deutschland.",
    primary: { label: "3D-Planer öffnen", href: "/leistungen/planungshilfen/3d-planer" },
    secondary: { label: "Beratung anfragen", href: "/kontakt" },
  },
  kontakt: {
    type: "cta",
    heading: "Fragen zu Ihrem Vorhaben?",
    text: "Wir beraten Sie persönlich – vor Ort im Unterallgäu und Umgebung oder per Videoberatung.",
    primary: { label: "Kontakt aufnehmen", href: "/kontakt" },
    secondary: { label: "Heizungsanfrage starten", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
  },
};

/**
 * Funding guides: the second button leads on within the topic (calculator, all programmes). Taken from the address,
 * because the field "cta" in Frappe has no choice for it.
 */
function ctaFuer(a: Article) {
  const cta = CTAS[a.cta];
  if (!a.slug.startsWith("foerderung")) return cta;
  if (a.cta === "heizung-assistent") return { ...cta, secondary: { label: "Zuschuss berechnen", href: "/rechner/heizungsfoerderung" } };
  return a.slug === "foerderung" ? cta : { ...cta, secondary: { label: "Alle Förderprogramme", href: "/foerderung" } };
}

function articleLd(a: Article, author: Author | undefined, reviewer: Author | undefined, s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.h1,
    description: a.description,
    inLanguage: "de-DE",
    datePublished: a.publishedOn,
    dateModified: a.updatedOn,
    image: [absoluteUrl(img(a.image.name, a.image.alt).src)],
    mainEntityOfPage: absoluteUrl(`/${a.slug}`),
    keywords: [a.primaryKeyword, ...a.secondaryKeywords].join(", "),
    author: author ? { "@type": author.type, name: author.name, url: absoluteUrl("/ueber-uns") } : undefined,
    // reviewedBy only for a real, named reviewer (FILL IN); placeholders never go into structured data.
    ...(reviewer?.confirmed ? { reviewedBy: { "@type": reviewer.type, name: reviewer.name, jobTitle: reviewer.role } } : {}),
    publisher: { "@type": "Organization", name: s.companyName, url: absoluteUrl("/"), logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") } },
  };
}

/** Signature interaction per page (DESIGN-PLAN §6). Values come from the facts registry, never from the component. */
async function ArticleSignature({ slug }: { slug: string }) {
  const facts = getFacts();
  if (slug === "foerderung") {
    const programs = await getFundingPrograms();
    const stand = facts["beg-heizung-grund"]?.stand ?? "";
    return (
      <FoerderFinder
        stand={stand}
        programs={programs.map((p) => ({
          id: p.id,
          name: p.name,
          provider: p.provider,
          amounts: plainText(p.amounts),
          status: plainText(p.status),
          sourceUrl: p.sourceUrl,
          lastVerified: p.lastVerified,
        }))}
      />
    );
  }
  if (slug === "ratgeber/waermepumpe") {
    const jaz = facts["wp-jaz-bestand"];
    const vl = facts["wp-vorlauf"];
    if (!jaz?.value || !vl?.value) return null;
    return <Temperaturhub jazBestand={jaz.value} vorlaufGrenze={vl.value} ungeprueft={!jaz.verified || !vl.verified} />;
  }
  if (slug === "ratgeber/waermepumpe/lautstaerke-abstand") {
    const defs = [
      ["ta-laerm-wr", "Reines Wohngebiet"],
      ["ta-laerm-wa", "Allgemeines Wohngebiet"],
      ["ta-laerm-mi", "Dorf-, Misch- oder Kerngebiet"],
    ] as const;
    const gebiete: Gebiet[] = defs.flatMap(([id, label]) => {
      const m = facts[id]?.value?.match(/(\d+) dB\(A\) nachts/);
      return m ? [{ id, label, nacht: Number(m[1]) }] : [];
    });
    const src = facts["schall-richtwirkung"]?.source;
    if (gebiete.length === 0 || !src) return null;
    const ungeprueft = defs.some(([id]) => !facts[id]?.verified) || !facts["schall-richtwirkung"]?.verified;
    return <AbstandLautstaerke gebiete={gebiete} ungeprueft={ungeprueft} quelle={src} />;
  }
  return null;
}

export async function ArticleView({ slug }: { slug: string }) {
  const [raw, authors, settings, clusters] = await Promise.all([getArticle(slug), getAuthors(), getSettings(), getClusters(), ladeZiele()]);
  if (!raw) notFound();
  // without open values, empty rows and sections, or cards to missing pages (table of contents and FAQ data use the same version)
  const { article: a, offen } = bereinigeArtikel(raw);
  const author = authors.find((x) => x.id === a.author);
  const reviewer = authors.find((x) => x.id === a.reviewer);
  // topic colour from clusters.json (Förderung: warm oak)
  const tone: Tone = a.cluster === "foerderung" ? "eiche" : (clusters.find((c) => c.id === a.cluster)?.tone ?? "schiefer");
  const crumbs = await crumbsFor(a);
  const words = articleWordCount(a);
  // Pillars list their published cluster articles (hub → spoke links, brief: internal linking).
  const topics = a.kind === "pillar" ? (await getArticles()).filter((x) => x.kind === "cluster" && x.cluster === a.cluster) : [];
  const toc = [
    ...a.body.flatMap((n) => (n.type === "h2" ? [{ id: n.id, text: n.text }] : [])),
    ...(topics.length ? [{ id: "artikel-zum-thema", text: "Alle Artikel zum Thema" }] : []),
    ...(a.faq.length ? [{ id: "faq", text: "Häufige Fragen" }] : []),
    ...(a.sources.length ? [{ id: "quellen", text: "Quellen" }] : []),
  ];
  const ld: object[] = [articleLd(a, author, reviewer, settings), breadcrumbLd(crumbs)];
  if (a.faq.length) ld.push(faqLd(a.faq.map((f) => ({ question: f.question, answer: plainText(f.answer) }))));

  return (
    <>
      <JsonLd data={ld} />
      <ArtikelHero
        crumbs={crumbs}
        topic={a.kind === "pillar" || crumbs.length < 3 ? undefined : crumbs.at(-2)}
        pillar={a.kind === "pillar" ? { count: topics.length } : undefined}
        h1={a.h1}
        lead={a.lead}
        image={img(a.image.name, a.image.alt)}
        transitionName={vtName(`/${a.slug}`)}
        flow={TONE[tone]}
        meta={[
          { label: "Lesezeit", value: `ca. ${Math.max(1, Math.round(words / 200))} Minuten` },
          { label: "Zuletzt aktualisiert", value: <time dateTime={a.updatedOn}>{formatDate(a.updatedOn)}</time> },
          { label: "Autor", value: author?.name },
          ...(reviewer?.confirmed ? [{ label: "Fachlich geprüft von", value: reviewer.name }] : []),
        ]}
      />

      <div className="container-x grid gap-12 py-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:py-24 xl:grid-cols-[17rem_minmax(0,48rem)]">
        <aside className="lg:block">
          <div className="lg:sticky lg:top-28 lg:max-h-[calc(100svh-8rem)] lg:overflow-y-auto lg:pb-6">
            <Leitung items={toc} targetId="artikel" flow={FLOW[tone]} />
          </div>
        </aside>

        <article id="artikel" className="prose-axtner min-w-0" data-words={words}>
          <ArticleSignature slug={a.slug} />

          <RichNodes nodes={a.body} />

          {topics.length > 0 && (
            <>
              <h2 id="artikel-zum-thema" className="scroll-mt-32">
                Alle Artikel zum Thema {a.navLabel}
              </h2>
              <RichNodes nodes={[{ type: "links", items: topics.map((t) => ({ label: t.h1, href: `/${t.slug}`, text: t.description })) }]} />
            </>
          )}

          {a.faq.length > 0 && (
            <>
              <h2 id="faq" className="scroll-mt-32">
                Häufige Fragen
              </h2>
              <div className="not-prose [&_h3]:mt-0">
                <Accordion items={a.faq.map((f) => ({ title: f.question, content: <RichText text={f.answer} /> }))} defaultOpen={null} />
              </div>
            </>
          )}

          {a.related.length > 0 && <RichNodes nodes={[{ type: "links", title: "Weiterlesen", items: a.related }]} />}

          {a.sources.length > 0 && (
            <>
              <h2 id="quellen" className="scroll-mt-32">
                Quellen
              </h2>
              <ol className="text-sm">
                {a.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.title}
                      <span className="sr-only"> (externer Link)</span>
                    </a>{" "}
                    <span className="text-schiefer">– abgerufen am {formatDate(s.accessedOn)}</span>
                  </li>
                ))}
              </ol>
            </>
          )}

          {a.disclaimer && (
            <p className="not-prose rounded-card border-l-4 border-schiefer bg-kalk p-5 text-sm text-ink-700">
              <strong>Hinweis:</strong> Förderbedingungen, Steuerregeln und Gesetze ändern sich häufig. Alle Angaben ohne Gewähr, Stand der Angaben: siehe Datum
              „Zuletzt aktualisiert“. Dieser Ratgeber ersetzt keine Rechts-, Steuer- oder Förderberatung; maßgeblich sind die Richtlinien und Merkblätter der
              jeweiligen Fördergeber.
            </p>
          )}

          <div className="not-prose grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-fuge p-6">
              <p className="label text-schiefer">Über diesen Ratgeber</p>
              <p className="mt-3 font-display font-bold text-ink">{author?.name}</p>
              <p className="mt-2 text-sm text-ink-700">{author?.bio}</p>
              {/* the reviewer is shown only once Axtner has named and confirmed them (never a [PRÜFEN] marker on the page) */}
              {reviewer?.confirmed && (
                <p className="mt-3 text-sm text-ink-700">
                  Fachlich geprüft von: {reviewer.name}, {reviewer.qualification}
                </p>
              )}
              <p className="mt-3 text-sm text-ink-700">
                Veröffentlicht am <time dateTime={a.publishedOn}>{formatDate(a.publishedOn)}</time>
              </p>
            </div>
            <div className="rounded-card bg-kalk p-6 text-ink">
              <p className="label text-schiefer">Axtner GmbH</p>
              <p className="mt-3 font-display font-bold">Heizung &amp; Bad seit {settings.foundedYear}</p>
              <p className="mt-2 text-sm text-ink-700">
                SHK-Fachbetrieb in {settings.city}. Einbau und Service im Unterallgäu, Ostallgäu, in Memmingen und Kaufbeuren; Badplanung online und per
                Videoberatung deutschlandweit. Bäder ansehen in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen.
              </p>
              <p className="mt-4 text-sm">
                <a href={settings.phoneHref} className="font-semibold text-ink underline decoration-fuge underline-offset-4 hover:decoration-ink">
                  {settings.phone}
                </a>
              </p>
            </div>
          </div>
          <OffenePunkte notes={offen} />
        </article>
      </div>

      <Cta block={ctaFuer(a)} />
    </>
  );
}
