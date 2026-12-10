import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { getAllPageSlugs, getHome, getJobs, getNews, getPage, getSettings } from "@/lib/data";
import { localBusinessLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { MarkenListe } from "@/components/home/marken/MarkenListe";
import { KarriereBand } from "@/components/home/karriere/KarriereBand";
import Heizwetter from "@/components/home/heizwetter/Heizwetter";
import { HausTechnik } from "@/components/home/haus/HausTechnik";
import { Ablauf } from "@/components/home/ablauf/Ablauf";
import { BudgetMini } from "@/components/home/budget/BudgetMini";
import { WartungJahr } from "@/components/home/wartung/WartungJahr";
import { NewsBlock } from "@/components/home/news/NewsBlock";
import { HomeFaq } from "@/components/home/faq/HomeFaq";
import type { HeroEinstieg } from "@/components/home/hero/HeroZwei";
import { HeroDesign } from "@/components/home/hero/HeroDesign";
import { HeizungSektion } from "@/components/home/heizung/HeizungSektion";
import { SituationPicker } from "@/components/home/SituationPicker";
import { PlanerVorschau } from "@/components/home/PlanerVorschau";
import { StilWahl } from "@/components/home/StilWahl";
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

// entry points for the earlier heroes (HeroVentil, HeroAbend, HeroZwei), kept so they can be swapped back
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const EINSTIEGE: HeroEinstieg[] = [
  {
    id: "bad",
    label: "Bad",
    title: "Neues Bad",
    text: "Kostenrahmen berechnen, in 3D planen und mit uns umsetzen.",
    image: img("leistungen-bad", "Helles, modernes Badezimmer mit bodengleicher Dusche und Holzwaschtisch", "4:3"),
    primary: { label: "Bad-Budget berechnen", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
    secondary: { label: "Bad in 3D planen", href: "/leistungen/planungshilfen/3d-planer" },
  },
  {
    id: "heizung",
    label: "Heizung",
    title: "Heizung neu oder defekt",
    text: "Drei kurze Fragen, dann melden wir uns mit einem Termin.",
    image: img("leistungen-heizung", "Moderne Wärmepumpe vor einem Einfamilienhaus", "4:3"),
    primary: { label: "Heizung anfragen", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
    secondary: { label: "Wartung und Service", href: "/leistungen/heizung/wartung-und-service" },
  },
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

      {/* ───────── 1 Hero, after the approved layout (design-for-homepage-banner.jpeg): dark curved panel with the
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

      {/* ───────── 2 Situation picker ───────── */}
      <section className="section-y" aria-labelledby="start-titel">
        <div className="container-x">
          <SituationPicker items={home.situations} phone={settings.phone} phoneHref={settings.phoneHref} hours={settings.openingHours}>
            <h2 id="start-titel" className="text-h2 font-bold">
              Wo möchten Sie anfangen?
            </h2>
            <p className="mt-4 max-w-md text-lg text-ink-700">Wählen Sie, was auf Sie zutrifft. Wir zeigen Ihnen, was als Nächstes passiert.</p>
          </SituationPicker>
        </div>
      </section>

      {/* Order follows what most visitors come for: bath first (price, styles, planning, process), then heating,
          then the company (jobs, history), then building services, brands, news and the extras. */}
      {/* ═════════ BAD: budget, styles, 3D planner, process ═════════ */}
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
            <h2 id="stile-titel" className="text-h2 font-bold">
              {home.gallery.heading}
            </h2>
            <p className="mt-4 text-lg text-ink-700">{home.gallery.text}</p>
          </StilWahl>
        </section>
      )}

      <section className="section-y bg-ink text-keramik" aria-labelledby="planer-titel">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <PlanerVorschau />
          <div>
            <h2 id="planer-titel" className="text-h2 font-bold">
              {home.planner.heading}
            </h2>
            <p className="mt-5 max-w-xl text-lg text-keramik/85">{home.planner.text}</p>
            <ol className="rise mt-10 border-t border-keramik/20">
              {home.planner.steps.map((st, i) => (
                <li key={st.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-keramik/20 py-5">
                  <span aria-hidden className="figure text-2xl text-kupfer">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-lg font-bold">{st.title}</p>
                    <p className="mt-1 text-keramik/80">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-9">
              <LinkButton href={home.planner.cta.href}>{home.planner.cta.label}</LinkButton>
            </div>
          </div>
        </div>
      </section>

      <Ablauf />

      {/* ═════════ HEIZUNG: systems and process, maintenance ═════════ */}

      <HeizungSektion />

      <WartungJahr />

      {/* ═════════ UNTERNEHMEN: jobs and history (kept short) ═════════ */}

      <KarriereBand jobs={jobs} heading={home.career.heading} text={home.career.text} />

      {/* ───────── About: short and static (no pinned timeline) ───────── */}
      <section className="section-y bg-kalk" aria-labelledby="story-titel">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-16">
          <div>
            <h2 id="story-titel" className="text-h2 font-bold">
              {home.story.heading}
            </h2>
            <p className="mt-4 text-lg text-ink-700">{home.story.text}</p>
            <div className="mt-6">
              <LinkButton href="/ueber-uns" variant="outline">
                Mehr über uns
              </LinkButton>
            </div>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2">
            {milestones.map((m) => (
              <li key={m.title} className="grid grid-cols-[6.5rem_1fr] items-center gap-5 rounded-card bg-white p-4 shadow-1 ring-1 ring-fuge">
                {m.image && <Img image={m.image} sizes="6.5rem" className="aspect-square rounded-chip" />}
                <div>
                  <p className="figure text-2xl leading-none text-signal">{m.year}</p>
                  <p className="mt-2 font-bold leading-snug">{m.title}</p>
                  <p className="mt-1 text-sm text-ink-700">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═════════ HAUSTECHNIK, brands, news, extras ═════════ */}

      <HausTechnik />

      {/* ───────── Brands ───────── */}
      <section className="section-y" aria-labelledby="marken-titel">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
            <h2 id="marken-titel" className="text-h2 font-bold">
              {home.partner.heading}
            </h2>
            <p className="measure text-lg text-ink-700 lg:pt-2">{home.partner.text}</p>
          </div>
          <div className="mt-12">
            <MarkenListe brands={brands} />
          </div>
        </div>
      </section>

      <NewsBlock items={news} />

      <Heizwetter />

      <HomeFaq />
    </>
  );
}
