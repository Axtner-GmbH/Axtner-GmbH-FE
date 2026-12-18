import Link from "next/link";
import { getArticles, getClusters, getSettings } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { Cta } from "@/components/blocks/Blocks";
import { PlanningTools } from "@/components/blocks/PlanningTools";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { RatgeberSuche, type SuchEintrag } from "@/components/ratgeber/RatgeberSuche";
import { articleWordCount } from "@/components/content/ArticleView";
import { RichText } from "@/components/content/RichText";
import { ladeZiele } from "@/components/content/ziele";
import { Img } from "@/components/ui/Img";
import { img } from "@/content/images";
import { absoluteUrl, formatDate } from "@/lib/utils";

/**
 * Ratgeber hub:
 * 1 banner: "Was möchten Sie wissen?" with live search over every article and the index of all topics,
 * 2 "Kurz beantwortet" – the most asked questions with their answer-first lead,
 * 3 every topic with all its articles (guide cards: topic colour, reading time), 4 Förderung, 5 how the guides are made,
 * 6 tools, closing CTA. Everything comes from the content layer and grows with it: a new article (JSON in
 * src/content/seed/articles) or a new topic (clusters.json) appears in the search, the index and the lists without code changes.
 */

const TITLE = "Ratgeber Heizung, Bad & Haustechnik | Axtner";
const DESCRIPTION =
  "Unabhängig erklärt vom Fachbetrieb: Wärmepumpe, Heizungstausch, Badsanierung und Haustechnik – mit Kosten, Förderung, Checklisten und Rechnern.";

export const metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/ratgeber", image: img("ratgeber", "").src });

/** topic colour (clusters.json "tone") as literal classes */
const TONES = {
  wasser: { bg: "bg-wasser", text: "text-wasser" },
  kupfer: { bg: "bg-kupfer", text: "text-kupfer" },
  schiefer: { bg: "bg-schiefer", text: "text-schiefer" },
  eiche: { bg: "bg-eiche", text: "text-eiche" },
} as const;

const minuten = (words: number) => Math.max(1, Math.round(words / 200));

export default async function RatgeberHubPage() {
  const [articles, clusters, settings] = await Promise.all([getArticles(), getClusters(), getSettings(), ladeZiele()]);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Ratgeber", href: "/ratgeber" },
  ];
  const themen = clusters
    .map((c) => ({ cluster: c, pillar: articles.find((a) => a.slug === c.pillar), topics: articles.filter((a) => a.kind === "cluster" && a.cluster === c.id) }))
    .filter((c): c is typeof c & { pillar: NonNullable<typeof c.pillar> } => Boolean(c.pillar));
  const ratgeber = articles.filter((a) => a.slug.startsWith("ratgeber/"));
  // "Kurz beantwortet": every article marked "haeufig": true in its JSON
  const gefragt = ratgeber.filter((a) => a.haeufig);
  const anzahl = ratgeber.length;
  const toneOf = (clusterId: string) => TONES[clusters.find((c) => c.id === clusterId)?.tone ?? "schiefer"];
  const TONE: Record<string, (typeof TONES)[keyof typeof TONES]> = Object.fromEntries(clusters.map((c) => [c.id, TONES[c.tone]]));
  const neuestes = ratgeber.reduce((d, a) => (a.updatedOn > d ? a.updatedOn : d), "");
  const suche: SuchEintrag[] = ratgeber.map((a) => ({
    href: `/${a.slug}`,
    title: a.h1,
    label: a.navLabel,
    topic: clusters.find((c) => c.id === a.cluster)?.name ?? "",
    dot: toneOf(a.cluster).bg,
    minutes: minuten(articleWordCount(a)),
    terms: [a.primaryKeyword, ...a.secondaryKeywords, a.description].join(" "),
  }));

  const ld = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Ratgeber für Heizung, Bad und Haustechnik",
    description: DESCRIPTION,
    url: absoluteUrl("/ratgeber"),
    inLanguage: "de-DE",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: themen.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/${c.cluster.pillar}`), name: c.pillar.h1 })),
    },
  };

  return (
    <>
      <JsonLd data={[ld, breadcrumbLd(crumbs)]} />

      {/* ───────── 1 Banner: dark, search + the topic index with a photo per topic ───────── */}
      <section aria-labelledby="ratgeber-titel" className="relative isolate overflow-hidden bg-ink text-keramik">
        {/* the topic colours as one striped line on top: it gets a new stripe with every new topic */}
        <div aria-hidden className="absolute inset-x-0 top-0 flex h-1">
          {themen.map(({ cluster }) => (
            <span key={cluster.id} className={`flex-1 ${TONE[cluster.id]?.bg ?? "bg-schiefer"}`} />
          ))}
          <span className="flex-1 bg-eiche" />
        </div>
        <div className="container-x pb-14 pt-8 lg:pb-20 lg:pt-10">
          <nav aria-label="Brotkrumen" className="text-sm text-keramik/70">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <li>
                <Link href="/" className="underline-offset-4 hover:text-keramik hover:underline">
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden>/</span>
                <span aria-current="page" className="text-keramik">
                  Ratgeber
                </span>
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-3 text-sm font-semibold text-keramik/80">
                <span aria-hidden className="h-[3px] w-10 bg-signal" />
                Ratgeber vom Fachbetrieb
              </p>
              <h1 id="ratgeber-titel" className="mt-4 text-[clamp(2.3rem,1.3rem+3vw,4.1rem)] font-bold leading-[1.03] tracking-[-0.03em] text-white text-balance">
                Was möchten Sie über Heizung, Bad und Haustechnik wissen?
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-keramik/80">
                Wir erklären es so, wie wir es unseren Kunden erklären: ehrlich, konkret und mit Quellen. Suchen Sie Ihre Frage oder wählen Sie ein Thema.
              </p>
              <div className="mt-8">
                <RatgeberSuche dunkel items={suche} haeufig={gefragt.map((a) => ({ href: `/${a.slug}`, label: a.h1 }))} />
              </div>
            </div>

            {/* the index: one row per topic with its photo, any number of topics */}
            <nav aria-label="Themen im Ratgeber" className="lg:col-span-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-keramik/30 pb-3">
                <h2 className="text-lg font-bold">Alle Themen</h2>
                <p className="text-right text-sm text-keramik/70">
                  {anzahl} Artikel{neuestes && <>, Stand <time dateTime={neuestes}>{formatDate(neuestes)}</time></>}
                </p>
              </div>
              <ul>
                {[
                  ...themen.map(({ cluster, pillar, topics }) => ({
                    key: cluster.id,
                    href: `#thema-${cluster.id}`,
                    name: cluster.name,
                    text: cluster.description,
                    image: img(pillar.image.name, pillar.image.alt, "1:1"),
                    bar: TONE[cluster.id]?.bg ?? "bg-schiefer",
                    count: topics.length + 1 as number | null,
                  })),
                  {
                    key: "foerderung",
                    href: "/foerderung",
                    name: "Förderung",
                    text: "Zuschüsse, Kredite und Steuerbonus im Überblick",
                    image: img("foerderung", "Förderunterlagen, Taschenrechner und Grundriss auf einem hellen Holztisch", "1:1"),
                    bar: "bg-eiche",
                    count: null,
                  },
                ].map((t) => (
                  <li key={t.key} className="border-b border-keramik/15">
                    <Link href={t.href} className="group flex items-center gap-5 py-4">
                      <span className="relative size-[4.5rem] shrink-0 overflow-hidden rounded-card">
                        <Img image={t.image} sizes="72px" className="h-full w-full" imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-settle) group-hover:scale-110" />
                        <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${t.bar}`} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xl font-bold tracking-[-0.02em] underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-(--duration-short) group-hover:decoration-current">
                          {t.name}
                        </span>
                        <span className="mt-1 line-clamp-1 block text-sm text-keramik/70">{t.text}</span>
                      </span>
                      {t.count !== null ? (
                        <span className="shrink-0 text-right">
                          <span className="block text-2xl font-bold tabular-nums">{t.count}</span>
                          <span className="block text-xs text-keramik/70">Artikel</span>
                        </span>
                      ) : (
                        <svg viewBox="0 0 16 16" className="size-5 shrink-0 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                          <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                        </svg>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {/* ───────── 2 Kurz beantwortet ───────── */}
      {gefragt.length > 0 && (
        <section aria-labelledby="gefragt" className="section-y bg-white">
          <div className="container-x">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="flex items-center gap-3 text-sm font-semibold text-ink-700">
                  <span aria-hidden className="h-1 w-10 rounded-full bg-signal" />
                  Kurz beantwortet
                </p>
                <h2 id="gefragt" className="mt-4 text-h2 font-bold">
                  Die Fragen, die uns am häufigsten gestellt werden
                </h2>
              </div>
              <p className="max-w-xl text-lg text-ink-700 lg:col-span-6">Die Antwort steht gleich am Anfang. Die Details, Zahlen und Quellen finden Sie im Artikel.</p>
            </div>
            <ul className="mt-12 grid gap-x-12 md:grid-cols-2">
              {gefragt.map((a) => (
                <li key={a.slug} className="border-t border-fuge">
                  <Link href={`/${a.slug}`} className="group block py-7">
                    <span className={`flex items-center gap-2 text-sm font-semibold ${toneOf(a.cluster).text}`}>
                      <span aria-hidden className={`size-2 rounded-full ${toneOf(a.cluster).bg}`} />
                      {clusters.find((c) => c.id === a.cluster)?.name}
                    </span>
                    <h3 className="mt-3 text-xl font-bold leading-snug underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] duration-(--duration-short) group-hover:decoration-current">
                      {a.h1}
                    </h3>
                    <p className="mt-3 line-clamp-3 text-ink-700">
                      <RichText text={a.lead} />
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                      Weiterlesen
                      <span className="font-normal text-ink-700">({minuten(articleWordCount(a))} Min. Lesezeit)</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────── 3 All topics with their articles ───────── */}
      <div id="themen" className="scroll-mt-24">
        {themen.map(({ cluster, pillar, topics }, i) => (
          <section key={cluster.id} aria-labelledby={`thema-${cluster.id}`} className={`section-y ${i % 2 === 0 ? "bg-kalk" : "bg-keramik"}`}>
            <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <Link href={`/${cluster.pillar}`} tabIndex={-1} aria-hidden className="group relative block overflow-hidden rounded-card">
                    <Img image={img(pillar.image.name, pillar.image.alt, "4:3")} sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/3]" imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-settle) group-hover:scale-[1.04]" />
                    <span className={`absolute inset-x-0 bottom-0 h-1 ${TONE[cluster.id]?.bg ?? "bg-schiefer"}`} />
                  </Link>
                  <h2 id={`thema-${cluster.id}`} className="mt-6 text-h2 font-bold">
                    {cluster.name}
                  </h2>
                  <p className="mt-4 text-lg text-ink-700">{cluster.description}</p>
                  <Link href={`/${cluster.pillar}`} className="mt-6 inline-block font-semibold underline underline-offset-4 hover:decoration-2">
                    {pillar.h1}
                  </Link>
                  {cluster.service && (
                    <p className="mt-3 text-sm text-ink-700">
                      Leistung dazu:{" "}
                      <Link href={`/${cluster.service}`} className="font-semibold text-ink underline decoration-fuge underline-offset-4 hover:decoration-ink">
                        bei Axtner ansehen
                      </Link>
                    </p>
                  )}
                </div>
              </div>

              <ul className="grid content-start gap-4 self-start sm:grid-cols-2 lg:col-span-8">
                {/* the overview first, then every detail article */}
                {[pillar, ...topics].map((a, j) => (
                  <li key={a.slug} className={j === 0 ? "sm:col-span-2" : ""}>
                    <Link
                      href={`/${a.slug}`}
                      className={`group relative flex h-full overflow-hidden rounded-card border border-fuge bg-white transition-[border-color,box-shadow] duration-(--duration-short) hover:border-ink/30 hover:shadow-2 ${j === 0 ? "flex-col p-6 sm:flex-row sm:items-center sm:gap-8" : "items-center gap-4 px-5 py-4"}`}
                    >
                      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 origin-top scale-y-[0.35] transition-transform duration-(--duration-medium) ease-(--ease-flow) group-hover:scale-y-100 ${TONE[cluster.id]?.bg ?? "bg-schiefer"}`} />
                      <span className="flex-1">
                        {j === 0 && <span className="text-xs font-semibold text-ink-700">Überblick</span>}
                        <span className={`block font-bold leading-snug ${j === 0 ? "mt-2 text-2xl" : "text-base"}`}>{j === 0 ? a.h1 : a.navLabel}</span>
                        {j === 0 && <span className="mt-2 block line-clamp-2 text-sm text-ink-700">{a.description}</span>}
                      </span>
                      <span className={`flex items-center gap-2 text-sm font-semibold ${j === 0 ? "mt-5 sm:mt-0 sm:shrink-0" : "shrink-0"}`}>
                        <span className="font-normal tabular-nums text-ink-700">{minuten(articleWordCount(a))} Min.</span>
                        <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                          <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {/* ───────── 4 Förderung ───────── */}
      <section aria-labelledby="foerderung" className="bg-ink text-keramik">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <span aria-hidden className="block h-1 w-10 rounded-full bg-eiche" />
            <h2 id="foerderung" className="mt-5 text-h2 font-bold">
              Zuschüsse, Kredite und Steuerbonus im Überblick
            </h2>
            <p className="mt-4 max-w-xl text-lg text-keramik/80">
              KfW, BAFA, Pflegekasse und Finanzamt fördern neue Heizungen, energetische Sanierungen und barrierefreie Bäder. Unser Überblick zeigt, welche Programme es gibt,
              wer sie bekommt und in welcher Reihenfolge Sie vorgehen.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
            <LinkButton href="/foerderung" arrow className="rounded-card px-6 py-3.5">
              Förderung im Überblick
            </LinkButton>
            <LinkButton href="/rechner/heizungsfoerderung" variant="outline-light" arrow className="rounded-card px-6 py-3.5">
              Förderung berechnen
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ───────── 5 How the guides are made ───────── */}
      <section aria-labelledby="so-entstehen" className="section-y bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 id="so-entstehen" className="text-h2 font-bold">
              So entstehen unsere Ratgeber
            </h2>
            <p className="mt-4 text-lg text-ink-700">{anzahl} Artikel, geschrieben aus der Arbeit eines Fachbetriebs.</p>
          </div>
          <ul className="grid gap-x-10 sm:grid-cols-3 lg:col-span-8">
            {[
              { t: "Aus der Praxis", x: `Die ${settings.companyName} plant und baut seit ${settings.foundedYear} Heizungen und Bäder. Wir beantworten die Fragen, die uns Kunden täglich stellen.` },
              { t: "Unabhängig", x: "Kein Artikel ist an einen bestimmten Hersteller gebunden. Wir erklären Systeme und Produkte so, wie sie zu Ihrem Haus passen." },
              { t: "Mit Quellen und Datum", x: "Jeder Ratgeber nennt seine Quellen und das Datum der letzten Aktualisierung. Förderbeträge und Gesetzesregeln pflegen wir an einer Stelle." },
            ].map((p) => (
              <li key={p.t} className="border-t-2 border-ink pt-5">
                <h3 className="text-lg font-bold">{p.t}</h3>
                <p className="mt-2 text-ink-700">{p.x}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PlanningTools heading="Rechnen und planen statt nur lesen" exclude={["elements-plus"]} />
      <Cta
        block={{
          type: "cta",
          heading: "Ihre Frage ist nicht dabei?",
          text: "Rufen Sie uns an oder schreiben Sie uns – wir beraten Sie persönlich, vor Ort im Unterallgäu oder per Videoberatung.",
          primary: { label: "Kontakt aufnehmen", href: "/kontakt" },
        }}
      />
    </>
  );
}
