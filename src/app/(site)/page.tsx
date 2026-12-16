import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getAllPageSlugs, getHome, getJobs, getNews, getPage, getSettings } from "@/lib/data";
import { localBusinessLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { MarkenListe } from "@/components/home/marken/MarkenListe";
import { KarriereBand } from "@/components/home/karriere/KarriereBand";
import { WaermepumpeSektion } from "@/components/home/waermepumpe/WaermepumpeSektion";
import { HausTechnik } from "@/components/home/haus/HausTechnik";
import { Ablauf } from "@/components/home/ablauf/Ablauf";
import { NewsBlock } from "@/components/home/news/NewsBlock";
import { HomeFaq } from "@/components/home/faq/HomeFaq";
import { PlanerVorschau } from "@/components/home/PlanerVorschau";
import { StilWahl } from "@/components/home/StilWahl";
import { BudgetMini } from "@/components/home/budget/BudgetMini";
import { WartungJahr } from "@/components/home/wartung/WartungJahr";
import { HeroDesign } from "@/components/home/hero/HeroDesign";
import { HeizungSektion } from "@/components/home/heizung/HeizungSektion";
import { SituationPicker } from "@/components/home/SituationPicker";
import { Kapitel } from "@/components/home/leitung/Kapitel";
import { Leitung, type Ziel } from "@/components/home/leitung/Leitung";
import { img } from "@/content/images";
import { stilDetails } from "@/content/home/stile";

export const metadata: Metadata = pageMetadata({
  title: "Heizung & Bad in Bad Wörishofen seit 1975 | Axtner",
  description:
    "Axtner GmbH plant und baut Bäder, Heizungen und Haustechnik im Unterallgäu – seit 1975. Mit 3D-Badplaner, Ratgebern und persönlicher Beratung vor Ort.",
  path: "/",
});

const TRADE = { bad: "Bad", heizung: "Heizung", haustechnik: "Haustechnik" } as const;


/** Brand names per trade, read from the service pages (each links to the page where the brand is used, not to the manufacturer). */
async function getBrands() {
  // trades in a fixed order, so a brand used in several trades is listed under the first one
  const order = Object.keys(TRADE);
  const slugs = (await getAllPageSlugs())
    .filter((s) => order.includes(s.split("/")[1] ?? "") && s.startsWith("leistungen/"))
    .sort((a, b) => order.indexOf(a.split("/")[1]) - order.indexOf(b.split("/")[1]));
  const pages = await Promise.all(slugs.map((s) => getPage(s)));
  const out: Record<keyof typeof TRADE, { name: string; href: string }[]> = { bad: [], heizung: [], haustechnik: [] };
  const seen = new Set<string>();
  for (const p of pages) {
    const trade = p?.slug.split("/")[1] as keyof typeof TRADE | undefined;
    if (!p || !trade || !(trade in out)) continue;
    for (const bl of p.blocks) {
      if (bl.type !== "brands") continue;
      for (const br of bl.brands) {
        if (seen.has(br.name)) continue;
        seen.add(br.name);
        out[trade].push({ name: br.name, href: `/${p.slug}` });
      }
    }
  }
  return out;
}

/** The four styles shown on the homepage, in this order; the full list is on the Badinspiration page. */
const HOME_STYLES = ["Familienbad", "Barrierefreies Bad", "Duschbad", "Luxusbad"];

/** "Stand" of the numbers band under the hero (update when the figures are checked again). */
const STAND = { monat: "12", jahr: 2026 };

/** The path of "Die Leitung", in reading order: what the eye should see next. l/r = the side the line comes from.
 *  Targets that are hidden at a breakpoint (e.g. the picker stage on phones) are skipped. */
const LEITUNG: Ziel[] = [
  { sel: "#start-titel", seite: "l" },
  { sel: "#bad [data-wort]", seite: "l" },
  { sel: "[aria-labelledby=\"budget-titel\"] div:has(> h3)", seite: "r" },
  { sel: "#stile-titel", seite: "l" },
  { sel: "[aria-labelledby=\"planer-titel\"] .grid > :first-child", seite: "r" },
  { sel: "[aria-labelledby=\"planer-titel\"] a", seite: "l" },
  { sel: "#ablauf-titel", seite: "l" },
  { sel: "#heizung [data-wort]", seite: "l" },
  { sel: "[aria-labelledby=\"heizung-titel\"] ul > li:last-child", seite: "r" },
  { sel: "[aria-labelledby=\"heizung-titel\"] .bg-ink", seite: "r" },
  { sel: "#waermepumpe [data-wort]", seite: "l" },
  { sel: "#wp-titel", seite: "l" },
  { sel: "[aria-labelledby=\"wp-titel\"] figure", seite: "l" },
  { sel: "#haustechnik [data-wort]", seite: "l" },
  { sel: "#haus-titel", seite: "l" },
  { sel: "#wartung [data-wort]", seite: "l" },
  { sel: "[aria-labelledby=\"wartung-titel\"] .grid > :first-child", seite: "r" },
  { sel: "#wartung-titel", seite: "l" },
  { sel: "[aria-labelledby=\"wartung-titel\"] a", seite: "l" },
  { sel: "#axtner [data-wort]", seite: "l" },
  { sel: "[aria-labelledby=\"story-titel\"] ol", seite: "r" },
  { sel: "#axtner [data-cta]", seite: "l" },
  { sel: "#marken-titel", seite: "l" },
  { sel: "#news-titel", seite: "l" },
  { sel: "#faq-titel", seite: "l" },
];

export default async function HomePage() {
  const [settings, home, { items: allNews }, jobs, brands, galleryPage] = await Promise.all([
    getSettings(),
    getHome(),
    getNews(1, 30),
    getJobs(),
    getBrands(),
    getPage("leistungen/bad/badinspiration-und-musterbaeder"),
  ]);
  // News mix that mirrors the business: the two latest bath articles and the latest heating article, newest first
  const news = [...allNews.filter((n) => n.category === "Bad").slice(0, 2), ...allNews.filter((n) => n.category === "Heizung").slice(0, 1)].sort((a, b) =>
    b.publishedOn.localeCompare(a.publishedOn),
  );
  const gallery = galleryPage?.blocks.find((bl) => bl.type === "gallery");
  // each style with its labels and with the further views that already exist as files (requested in .ai/image-requests.md)
  const styles =
    gallery?.type === "gallery"
      ? HOME_STYLES.flatMap((t) => gallery.items.filter((it) => it.title === t)).map((it) => {
          const d = stilDetails[it.title];
          return {
            ...it,
            merkmale: d?.merkmale,
            views: (d?.views ?? []).filter((v) => existsSync(join(process.cwd(), "public", "images", `${v.name}.webp`))).map((v) => img(v.name, v.alt, "4:5")),
          };
        })
      : [];

  const brandCount = brands.bad.length + brands.heizung.length + brands.haustechnik.length;
  // only milestones with a confirmed year (open ones are listed in docs/PRUEFEN-STARTSEITE.md)
  const milestones = home.story.milestones.filter((m) => m.year && !m.pruefen);

  return (
    <>
      <JsonLd data={localBusinessLd(settings)} />

      {/* ───────── 1 Hero, after the approved homepage banner design: dark curved panel with the
          promise, the bathroom photo, three services; the numbers band under it. Earlier heroes stay in
          components/home/hero and can be swapped back here: HeroEditorial, HeroTypenschild, HeroVentil, HeroAbend, HeroZwei. ───────── */}
      <section className="relative isolate overflow-hidden">
        <HeroDesign
          keyword="Heizung, Bad und Haustechnik aus Bad Wörishofen"
          promise={["Wir planen und bauen.", "Sie fühlen sich wohl."]}
          text={home.hero.text}
          primary={home.hero.primary}
          secondary={home.hero.secondary}
          image={img("home-hero", "Warm beleuchtetes, modernes Badezimmer mit Naturstein und freistehender Badewanne", "16:9")}
          services={[
            { id: "bad", label: "Moderne Bäder", href: "/leistungen/bad" },
            { id: "heizung", label: "Effiziente Heizungen", href: "/leistungen/heizung" },
            { id: "haustechnik", label: "Komplette Haustechnik", href: "/leistungen/haustechnik" },
          ]}
          numbers={[
            { value: STAND.jahr - settings.foundedYear, unit: "Jahre", label: `Handwerk in ${settings.city}, seit ${settings.foundedYear}` },
            { value: 3, unit: "Gewerke", label: "Heizung, Bad und Haustechnik aus einer Hand" },
            { value: settings.showrooms.length, unit: "Ausstellungen", label: `Produkte ansehen in ${settings.showrooms.map((sr) => sr.city).join(" und ")}` },
            { value: brandCount, unit: "Marken", label: "von Herstellern, deren Produkte wir kennen und einbauen" },
          ]}
          note={`Angaben ${settings.companyName}, Stand ${STAND.monat}/${STAND.jahr}.`}
        />
      </section>

      {/* From here "Die Leitung" snakes down the page from target to target (LEITUNG above, components/home/leitung).
          Chapters: Bad (budget, styles, 3D planner, process), Heizung (systems, Wärmepumpe), Wartung,
          Haustechnik, Axtner (story, jobs), then brands, news and the FAQ. */}

      <Leitung ziele={LEITUNG}>
      {/* ───────── 2 Wo möchten Sie anfangen? ───────── */}
      <Kapitel>
        <section className="section-y" aria-labelledby="start-titel">
          <div className="container-x">
            <SituationPicker items={home.situations} phone={settings.phone} phoneHref={settings.phoneHref} hours={settings.openingHours}>
              <h2 id="start-titel" data-anim="up" className="text-h2 font-bold">
                Wo möchten Sie anfangen?
              </h2>
              <p data-anim="up" style={{ "--i": 1 } as CSSProperties} className="mt-4 max-w-md text-lg text-ink-700">Wählen Sie, was auf Sie zutrifft. Wir zeigen Ihnen, was als Nächstes passiert.</p>
            </SituationPicker>
          </div>
        </section>
      </Kapitel>

      {/* ───────── 3 Kapitel 01 Bad: the price range first ───────── */}
      <Kapitel
        id="bad"
        nr="01"
        wort="Bad"
        bg="bg-kalk"
        bild={img("kapitel-bad", "Armaturen, Brausekopf und Fittings aus Messing und Chrom, als Stillleben auf dunklem Stein angeordnet", "4:3")}
      >
        <BudgetMini />

      {styles.length > 0 && (
        <section className="section-y overflow-hidden bg-kalk" aria-labelledby="stile-titel">
          <StilWahl
            items={styles}
            planHref={home.planner.cta.href}
            planLabel={home.gallery.cta}
            allHref="/leistungen/bad/badinspiration-und-musterbaeder"
            allLabel="Alle Badstile"
          >
            <h2 id="stile-titel" data-anim="up" className="text-h2 font-bold">
              {home.gallery.heading}
            </h2>
            <p data-anim="up" style={{ "--i": 1 } as CSSProperties} className="mt-4 text-lg text-ink-700">{home.gallery.text}</p>
          </StilWahl>
        </section>
      )}

      <section className="section-y bg-ink text-keramik" aria-labelledby="planer-titel">
        <div className="container-x grid items-center gap-7 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div data-anim="scale">
            <PlanerVorschau />
          </div>
          <div data-stagger="up">
            <h2 id="planer-titel" className="text-h2 font-bold">
              {home.planner.heading}
            </h2>
            <p className="mt-3 max-w-xl text-lg text-keramik/85">{home.planner.text}</p>
            <ol data-stagger="up" className="mt-5 border-t border-keramik/20 lg:mt-7">
              {home.planner.steps.map((st, i) => (
                <li key={st.title} className="grid grid-cols-[1.5rem_1fr] gap-x-4 border-b border-keramik/20 py-3.5 lg:grid-cols-[3rem_1fr] lg:py-4">
                  <span aria-hidden className="figure text-2xl text-signal">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-lg font-bold">{st.title}</p>
                    <p className="mt-1 text-keramik/80">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <LinkButton href={home.planner.cta.href}>{home.planner.cta.label}</LinkButton>
            </div>
          </div>
        </div>
      </section>

      <Ablauf />

      </Kapitel>

      {/* ───────── 4 Kapitel 02 Heizung ───────── */}
      <Kapitel
        id="heizung"
        nr="02"
        wort="Heizung"
        bg="bg-white"
        bild={img("kapitel-heizung", "Heizkörperventil, Thermostatkopf und Kupferbögen als Stillleben auf dunklem Grund", "4:3")}
      >
        <HeizungSektion />
      </Kapitel>

      {/* ───────── Kapitel 03 Wärmepumpe: a main business, the immersive chapter with the heat pump scene ───────── */}
      <Kapitel id="waermepumpe" nr="03" wort="Wärmepumpe" bg="bg-ink" dark>
        <WaermepumpeSektion />
      </Kapitel>

      {/* ───────── Kapitel 04 Haustechnik ───────── */}
      <Kapitel id="haustechnik" nr="04" wort="Haustechnik" bg="bg-keramik">
        <HausTechnik />
      </Kapitel>

      {/* ───────── Kapitel 05 Wartung ───────── */}
      <Kapitel
        id="wartung"
        nr="05"
        wort="Wartung"
        bg="bg-ink"
        dark
        bild={img("kapitel-wartung", "Manometer, Rohrzange und Dichtungen als Stillleben auf dunklem Grund", "4:3")}
      >
        <WartungJahr />
      </Kapitel>

      {/* ───────── Kapitel 06 Axtner: family business, showrooms, jobs ───────── */}
      <Kapitel id="axtner" nr="06" wort="Axtner" bg="bg-keramik" cta={{ label: "Mehr über uns", href: "/ueber-uns" }}>
        <section className="bg-keramik pb-8 pt-10 lg:pb-10 lg:pt-14" aria-labelledby="story-titel">
          <div className="container-x grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <div data-anim="up">
              <h2 id="story-titel" className="text-h2 font-bold">
                {home.story.heading}
              </h2>
              <p className="mt-4 text-lg text-ink-700">{home.story.text}</p>
              <p className="mt-6 text-ink-700">
                Produkte ansehen in den Ausstellungen in {settings.showrooms.map((sr) => sr.city).join(" und ")}.
                {jobs.length > 0 && (
                  <>
                    {" "}
                    Wir suchen Verstärkung:{" "}
                    <Link href="/ueber-uns/jobs" className="font-semibold text-ink underline underline-offset-4 hover:decoration-2">
                      {jobs.length === 1 ? "1 offene Stelle" : `${jobs.length} offene Stellen`}
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
            <ol data-stagger="up" className="grid gap-3 sm:grid-cols-2 sm:gap-5">
              {milestones.map((m) => (
                <li key={m.title} className="grid grid-cols-[6.5rem_1fr] items-center gap-5 rounded-card bg-white p-4 ring-1 ring-fuge">
                  {m.image && <Img image={m.image} sizes="6.5rem" className="aspect-square rounded-chip" />}
                  <div>
                    <p className="font-kapitel text-3xl leading-none text-signal">{m.year}</p>
                    <p className="mt-2 font-bold leading-snug">{m.title}</p>
                    <p className="mt-1 text-sm text-ink-700">{m.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Kapitel>

      <KarriereBand jobs={jobs} heading={home.career.heading} text={home.career.text} />

      {/* ───────── Brands ───────── */}
      <section className="section-y" aria-labelledby="marken-titel">
        <div className="container-x">
          <div data-stagger="up" className="grid gap-3 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
            <h2 id="marken-titel" className="text-h2 font-bold">
              {home.partner.heading}
            </h2>
            <p className="measure text-lg text-ink-700 lg:pt-2">{home.partner.text}</p>
          </div>
          <div data-anim="up" className="mt-6 lg:mt-8">
            <MarkenListe brands={brands} />
          </div>
        </div>
      </section>

      <NewsBlock items={news} />

      <HomeFaq />
      </Leitung>
    </>
  );
}
