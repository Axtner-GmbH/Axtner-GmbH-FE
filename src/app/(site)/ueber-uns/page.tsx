import Link from "next/link";
import { getJobs, getNews, getPage, getSettings } from "@/lib/data";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { servicePageMetadata } from "@/components/blocks/ServicePageView";
import { Ablauf } from "@/components/blocks/Ablauf";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { Accordion } from "@/components/ui/Accordion";
import { Img } from "@/components/ui/Img";
import { RichText } from "@/components/content/RichText";
import { ladeZiele } from "@/components/content/ziele";
import { Zaehler } from "@/components/home/hero/Zaehler";
import { partners } from "@/content/pages/misc";
import { home } from "@/content/home";
import { img } from "@/content/images";
import { SektionHero } from "@/components/ueber-uns/SektionHero";

/**
 * Über uns, as its own page (no longer the generic service template):
 * 1 dark curved hero (the homepage's language) + numbers, 2 "Wer ist Axtner?" in one answer, 3 the story 1975 → heute,
 * 4 how we work (photo timeline), 5 the two showrooms, 6 explore: jobs, partners and news with live data, 7 FAQ + closing.
 * Texts come from the "ueber-uns" content (src/content/pages/misc.ts) and settings; nothing new is claimed here.
 */
export const generateMetadata = () => servicePageMetadata("ueber-uns");

/** "Stand" of the numbers (update when they are checked again) */
const STAND = { monat: "12", jahr: 2026 };

const datum = (iso: string) => new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export default async function UeberUnsPage() {
  const [page, settings, jobs, { items: news }] = await Promise.all([getPage("ueber-uns"), getSettings(), getJobs(), getNews(1, 1), ladeZiele()]);
  if (!page) return null;

  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Über uns", href: "/ueber-uns" },
  ];
  const block = <T extends (typeof page.blocks)[number]["type"]>(type: T) => page.blocks.find((b) => b.type === type) as Extract<(typeof page.blocks)[number], { type: T }> | undefined;
  const intro = block("intro");
  const betreuung = block("textImage");
  const ablauf = block("ablauf");
  // open questions stay off the page until Axtner confirms them (docs/PRUEFEN-*.md)
  const faq = (block("faq")?.items ?? []).filter((f) => !f.answer.includes("[PRÜFEN"));
  const cities = settings.showrooms.map((sr) => sr.city);
  const gruendung = home.story.milestones.find((m) => m.year === String(settings.foundedYear));
  const heute = home.story.milestones.find((m) => m.year === "Heute");
  const latest = news[0];

  const numbers = [
    { value: STAND.jahr - settings.foundedYear, unit: "Jahre", label: `Familienbetrieb in ${settings.city}` },
    { value: 3, unit: "Gewerke", label: "Heizung, Bad und Haustechnik" },
    { value: settings.showrooms.length, unit: "Ausstellungen", label: `in ${cities.join(" und ")}` },
    { value: jobs.length, unit: "offene Stellen", label: "im Handwerk und im Büro" },
  ];

  // "So arbeiten wir" with the photos made for this page (.ai/image-requests.md: ueber-uns-*)
  const ablaufImages = [
    img("ueber-uns-beratung", "Handwerker und Hausbesitzerin besprechen am Küchentisch einen Grundriss", "4:3"),
    img("ueber-uns-koordination", "Bad im Umbau mit neuer Vorwand, Rohrleitungen und Werkzeug auf dem Boden", "4:3"),
    img("ueber-uns-foerderung", "Angebot und Antragsunterlagen in einem Ordner auf einem Schreibtisch im Büro", "4:3"),
    img("ueber-uns-betreuung", "Servicetechniker prüft den Druck an einer Heizungsanlage im Keller", "4:3"),
  ];

  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      {faq.length > 0 && <JsonLd data={faqLd(faq)} />}

      {/* ───────── 1 Hero (shared by the Über uns section) + numbers ───────── */}
      <SektionHero
        id="uu"
        crumbs={crumbs}
        h1={`Über uns: Axtner GmbH, Familienbetrieb seit ${settings.foundedYear}`}
        lines={[`Familienbetrieb seit ${settings.foundedYear}.`, `Handwerk aus ${settings.city}.`]}
        text={page.hero.text ?? ""}
        image={page.hero.image ?? img("ueber-uns", "Werkstatt eines Handwerksbetriebs mit Werkbank und Rohrmaterial")}
        ctas={[
          { label: "Kontakt aufnehmen", href: "/kontakt" },
          { label: "Offene Stellen", href: "/ueber-uns/jobs" },
        ]}
      />

      <section aria-label="Axtner in Zahlen" className="bg-white">
        <div className="container-x py-8 lg:py-9">
          <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
            {numbers.map((n, i) => (
              <div key={n.unit} className={`flex flex-col-reverse justify-end gap-2 px-4 sm:px-8 ${i % 2 === 1 ? "border-l border-fuge" : "pl-0 sm:pl-0"} ${i === 2 ? "lg:border-l lg:border-fuge lg:pl-8" : ""}`}>
                <dt className="text-sm text-ink-700 md:text-[0.95rem]">{n.label}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-3 text-[clamp(2.6rem,1.8rem+2.2vw,3.6rem)] font-bold leading-none tracking-[-0.04em]">
                  <Zaehler value={n.value} />
                  <span className="whitespace-nowrap text-[0.42em] font-semibold tracking-normal [hyphens:none]">{n.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-xs text-ink-700">
            Angaben {settings.companyName}, Stand {STAND.monat}/{STAND.jahr}.
          </p>
        </div>
      </section>

      {/* ───────── 2 Wer ist Axtner? ───────── */}
      <section aria-labelledby="wer" className="section-y bg-keramik">
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="flex items-center gap-3 text-sm font-semibold text-ink-700">
              <span aria-hidden className="h-1 w-10 rounded-full bg-signal" />
              Kurz beantwortet
            </p>
            <h2 id="wer" className="mt-4 text-h2 font-bold">
              {page.answer?.question ?? "Wer ist die Axtner GmbH?"}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xl font-semibold leading-snug md:text-2xl">{page.answer?.text}</p>
            {intro && (
              <div className="mt-6 space-y-4 text-lg text-ink-700">
                {intro.paragraphs.map((p) => (
                  <p key={p}>
                    <RichText text={p} />
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ───────── 3 Die Geschichte: 1975 → heute ───────── */}
      <section aria-labelledby="geschichte" className="section-y border-t border-fuge bg-white">
        <div className="container-x">
          <h2 id="geschichte" className="text-h2 font-bold">
            Von der Werkbank zur 3D-Planung
          </h2>
          <ol className="mt-12 grid gap-12 md:grid-cols-2 md:gap-10">
            {[
              {
                year: String(settings.foundedYear),
                title: gruendung?.title ?? "Gründung",
                text: [gruendung?.text ?? ""],
                image: img("story-gruendung", "Alte Werkbank mit Rohrzange, Kupferrohren und Lötwerkzeug in einer Handwerkerwerkstatt", "4:5"),
              },
              {
                year: "Heute",
                title: heute?.title ?? "Heute",
                text: [heute?.text ?? "", ...(betreuung?.paragraphs ?? [])],
                image: img("story-generationen", "Zwei Handwerker übergeben sich ein Werkzeug über einer Werkbank, nur die Hände sind zu sehen", "4:5"),
              },
            ].map((m, i) => (
              <li key={m.year} className={`relative ${i === 1 ? "md:mt-24" : ""}`}>
                <div className="relative overflow-hidden rounded-card">
                  <Img image={m.image} sizes="(min-width: 768px) 45vw, 100vw" className="aspect-[4/5]" />
                  <span aria-hidden className="absolute -bottom-3 left-5 text-[clamp(4.5rem,3rem+5vw,8rem)] font-bold leading-none tracking-[-0.05em] text-keramik [text-shadow:0_2px_24px_rgb(7_6_4/0.35)]">
                    {m.year}
                  </span>
                </div>
                <h3 className="mt-6 text-2xl font-bold">
                  <span className="sr-only">{m.year}: </span>
                  {m.title}
                </h3>
                <div className="mt-3 max-w-lg space-y-3 text-ink-700">
                  {m.text.filter(Boolean).map((t) => (
                    <p key={t}>
                      <RichText text={t} />
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── 4 So arbeiten wir ───────── */}
      {ablauf && (
        <Ablauf
          layout="zeitleiste"
          accent="kupfer"
          eyebrow={ablauf.eyebrow ?? "Arbeitsweise"}
          heading={ablauf.heading}
          intro={ablauf.intro ?? ""}
          steps={ablauf.steps.map((st, i) => ({ ...st, image: ablaufImages[i] ?? st.image }))}
        />
      )}

      {/* ───────── 5 Ausstellungen ───────── */}
      <section aria-labelledby="ausstellungen" className="relative isolate overflow-hidden bg-ink text-keramik">
        <div className="grid lg:grid-cols-2">
          <Img image={img("showroom", "Ausstellung mit Badmöbeln, Armaturen und Fliesenmustern", "4:3")} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-[32rem]" />
          <div className="container-x flex flex-col justify-center py-14 lg:px-16 lg:py-20">
            <h2 id="ausstellungen" className="text-h2 font-bold">
              Bäder zum Anfassen
            </h2>
            <p className="mt-4 max-w-lg text-lg text-keramik/80">
              Fliesen, Armaturen und Badmöbel sehen Sie in den ELEMENTS-Ausstellungen in {cities.join(" und ")}. Vereinbaren Sie vorher einen Termin, dann nehmen wir uns Zeit für Sie.
            </p>
            <ul className="mt-8 grid gap-px overflow-hidden rounded-card bg-keramik/15 sm:grid-cols-2">
              {settings.showrooms.map((sr) => (
                <li key={sr.name} className="bg-ink p-6">
                  <p className="text-sm text-keramik/70">Ausstellung</p>
                  <p className="mt-1 text-2xl font-bold">{sr.city}</p>
                  <p className="mt-1 text-sm text-keramik/80">{sr.name}</p>
                  {sr.url && (
                    <a href={sr.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4 hover:decoration-signal">
                      Zur Ausstellung<span className="sr-only"> (externer Link)</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <LinkButton href="/kontakt" arrow>
                Termin vereinbaren
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 6 Entdecken: Jobs, Partner, Aktuelles (live data) ───────── */}
      <section aria-labelledby="entdecken" className="section-y bg-keramik">
        <div className="container-x">
          <h2 id="entdecken" className="text-h2 font-bold">
            Mehr über uns
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            <li>
              <Link href="/ueber-uns/jobs" className="group flex h-full flex-col rounded-card bg-white p-7 ring-1 ring-fuge transition-[transform,box-shadow] duration-(--duration-medium) ease-(--ease-settle) hover:-translate-y-1 hover:shadow-2">
                <p className="text-sm font-semibold text-ink-700">Jobs</p>
                <p className="mt-3 flex items-baseline gap-3 text-5xl font-bold tracking-[-0.04em]">
                  {jobs.length}
                  <span className="text-lg font-semibold tracking-normal">offene Stellen</span>
                </p>
                <ul className="mt-5 grid gap-1.5 text-sm text-ink-700">
                  {jobs.slice(0, 3).map((j) => (
                    <li key={j.slug}>{j.title}</li>
                  ))}
                  {jobs.length > 3 && <li>und {jobs.length - 3} weitere</li>}
                </ul>
                <span className="mt-auto pt-6 font-semibold underline decoration-transparent underline-offset-4 group-hover:decoration-signal">Alle Stellen ansehen</span>
              </Link>
            </li>
            <li>
              <Link href="/ueber-uns/partner" className="group flex h-full flex-col rounded-card bg-white p-7 ring-1 ring-fuge transition-[transform,box-shadow] duration-(--duration-medium) ease-(--ease-settle) hover:-translate-y-1 hover:shadow-2">
                <p className="text-sm font-semibold text-ink-700">Partner</p>
                <p className="mt-3 flex items-baseline gap-3 text-5xl font-bold tracking-[-0.04em]">
                  {partners.length}
                  <span className="text-lg font-semibold tracking-normal">Partner</span>
                </p>
                <p className="mt-5 text-sm text-ink-700">
                  {partners
                    .slice(0, 6)
                    .map((p) => p.name)
                    .join(", ")}{" "}
                  und weitere Hersteller und Großhändler.
                </p>
                <span className="mt-auto pt-6 font-semibold underline decoration-transparent underline-offset-4 group-hover:decoration-signal">Alle Partner ansehen</span>
              </Link>
            </li>
            {latest && (
              <li>
                <Link href="/ueber-uns/aktuelles" className="group flex h-full flex-col overflow-hidden rounded-card bg-white ring-1 ring-fuge transition-[transform,box-shadow] duration-(--duration-medium) ease-(--ease-settle) hover:-translate-y-1 hover:shadow-2">
                  <Img image={latest.cover} sizes="(min-width: 768px) 30vw, 100vw" className="aspect-[16/9]" />
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-sm font-semibold text-ink-700">
                      Aktuelles, {datum(latest.publishedOn)}
                    </p>
                    <p className="mt-2 text-lg font-bold leading-snug">{latest.title}</p>
                    <span className="mt-auto pt-6 font-semibold underline decoration-transparent underline-offset-4 group-hover:decoration-signal">Alle Beiträge ansehen</span>
                  </div>
                </Link>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* ───────── 7 FAQ + closing ───────── */}
      {faq.length > 0 && (
        <section aria-labelledby="faq" className="section-y border-t border-fuge bg-white">
          <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 id="faq" className="text-h2 font-bold">
                Häufige Fragen
              </h2>
              <p className="mt-4 text-ink-700">
                Ihre Frage ist nicht dabei?{" "}
                <Link href="/kontakt" className="font-semibold underline underline-offset-4">
                  Schreiben Sie uns
                </Link>
                .
              </p>
            </div>
            <div className="lg:col-span-8">
              <Accordion items={faq.map((f) => ({ title: f.question, content: f.answer }))} />
            </div>
          </div>
        </section>
      )}
      <section className="border-t border-fuge bg-kalk py-12">
        <div className="container-x flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-xl text-xl font-semibold">Lernen Sie uns kennen: am Telefon, per Nachricht oder in einer unserer Ausstellungen.</p>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/kontakt" arrow>
              Kontakt aufnehmen
            </LinkButton>
            <LinkButton href="/leistungen" variant="outline">
              Unsere Leistungen
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
