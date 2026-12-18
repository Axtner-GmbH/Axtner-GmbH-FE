import { notFound } from "next/navigation";
import { existsSync } from "node:fs";
import path from "node:path";
import { BadVerwandlung } from "@/components/signature/BadVerwandlung";
import { SolarHaus } from "@/components/signature/SolarHaus";
import type { Metadata } from "next";
import type { ServicePage as ServicePageT } from "@/lib/data/types";
import { getPage, getSettings } from "@/lib/data";
import { WortHero } from "@/components/hero/WortHero";
import type { HeroBase } from "@/components/hero/HeroText";
import { ModernisierungHero } from "@/components/hero/ModernisierungHero";
import { BarrierefreiHero } from "@/components/hero/BarrierefreiHero";
import { InspirationHero } from "@/components/hero/InspirationHero";
import { heroWoerter } from "@/content/hero-woerter";
import { breadcrumbLd, pageMetadata, serviceLd } from "@/lib/seo";
import { breadcrumbsFor } from "@/lib/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { vtName } from "@/lib/utils";
import { getFacts } from "@/lib/data/adapters/mock";
import { HausSchnitt } from "@/components/signature/HausSchnitt";
import { WegDesWassers } from "@/components/signature/WegDesWassers";
import { WaermepumpeSignatur } from "@/components/home/waermepumpe/WaermepumpeSignatur";
import { bereinigeSeite } from "@/components/content/bereinigen";
import { OffenePunkte } from "@/components/content/RichText";
import { ladeZiele } from "@/components/content/ziele";
import { Blocks } from "./Blocks";
import { Kurzantwort } from "./Kurzantwort";
import { Quellen } from "./Quellen";
import { LeistungenHub } from "@/components/leistungen/LeistungenHub";

/** One signature interaction per service page (DESIGN-PLAN §6), placed after the answer-first intro. */
function ServiceSignature({ slug }: { slug: string }) {
  if (slug === "leistungen/heizung") {
    const vl = getFacts()["wp-vorlauf"];
    if (!vl?.value) return null;
    return <HausSchnitt vorlauf={vl.value} ungeprueft={!vl.verified} />;
  }
  if (slug === "leistungen/heizung/waermepumpe") return <WaermepumpeSignatur />;
  if (slug === "leistungen/haustechnik") return <WegDesWassers />;
  if (slug === "leistungen/haustechnik/photovoltaik") return <SolarHaus />;
  if (slug === "leistungen/bad/badmodernisierung") {
    // photo series and film come from Gemini (.ai/image-requests.md); until then the drawn sequence is shown
    const pub = path.join(process.cwd(), "public");
    const names = [1, 2, 3, 4, 5].map((n) => `/images/bad-ablauf-${n}.webp`);
    const alts = ["Altes Bad vor der Sanierung", "Bad nach dem Rückbau", "Bad mit neuer Rohinstallation", "Abgedichtetes und teilweise gefliestes Bad", "Fertig saniertes Bad"];
    const photos = names.every((n) => existsSync(path.join(pub, n))) ? names.map((src, i) => ({ src, alt: alts[i] })) : null;
    const video = existsSync(path.join(pub, "videos/bad-ablauf.mp4")) ? "/videos/bad-ablauf.mp4" : null;
    return <BadVerwandlung photos={photos} video={video} />;
  }
  return null;
}
import { PageHero } from "./PageHero";
import { img } from "@/content/images";

/** Which trade a page belongs to, for the per-trade variants of the shared blocks. */
const trade = (slug: string): "bad" | "heizung" | "haustechnik" => (slug.includes("/heizung") ? "heizung" : slug.includes("/haustechnik") ? "haustechnik" : "bad");

/** The renewable systems for the Regenerativ-heizen hero fan. */
const HEIZSYSTEME = [
  { title: "Luft-Wasser-Wärmepumpe", text: "Holt die Wärme aus der Außenluft – ohne Bohrung.", image: img("ratgeber-waermepumpe-luft-wasser", "Luft-Wasser-Wärmepumpe auf einem Kiesbett vor einem modernen Haus", "4:5") },
  { title: "Erdwärme", text: "Sole-Wasser-Wärmepumpe mit Erdsonde – besonders effizient.", image: img("ratgeber-waermepumpe-sole-wasser-erdwaerme", "Bohrgerät für eine Erdsonde im Garten eines Hauses", "4:5") },
  { title: "Wärmepumpe und Photovoltaik", text: "Eigener Solarstrom für die Heizung.", image: img("regenerativ-heizen", "Haus mit Solardach und Wärmepumpe im Garten bei Abendlicht", "4:5") },
  { title: "Pellets und Holz", text: "Hohe Vorlauftemperaturen mit nachwachsendem Brennstoff.", image: img("news-froeling", "Pelletofen neben gestapeltem Brennholz im Technikraum", "4:5") },
  { title: "Solarthermie", text: "Sonnenwärme für Warmwasser und Heizung.", image: img("solarthermie", "Solarkollektoren auf dem Ziegeldach eines Allgäuer Hauses", "4:5") },
];

export async function servicePageMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  if (!page) return {};
  return pageMetadata({ title: page.title, description: page.description, path: `/${slug}`, image: page.hero.image?.src, noindex: page.noindex });
}

/** Renders a Service Page (hero + content blocks) – used by the catch-all and dedicated routes. */
export async function ServicePageView({ slug }: { slug: string }) {
  const [raw] = await Promise.all([getPage(slug), ladeZiele()]);
  if (!raw) notFound();
  // open values, the gaps they leave and links to pages that do not exist are sorted out once, before anything renders
  const { page, offen } = bereinigeSeite(raw);
  const crumbs = await breadcrumbsFor(`/${slug}`, page.navLabel);
  // the hub has its own layout in the homepage style (docs/design/HOMEPAGE-STIL.md)
  if (slug === "leistungen")
    return (
      <>
        <JsonLd data={breadcrumbLd(crumbs)} />
        <LeistungenHub page={page} crumbs={crumbs} />
        <OffenePunkte notes={offen} />
      </>
    );
  const wort = heroWoerter[slug];
  const settings = await getSettings();
  const base: HeroBase = {
    id: slug.replaceAll("/", "-"),
    eyebrow: page.hero.eyebrow ?? crumbs.at(-2)?.name,
    heading: page.hero.heading,
    text: page.hero.text,
    cta: page.hero.ctas?.[0],
    cta2: page.hero.ctas?.[1],
    points: page.hero.points,
    crumbs,
    phone: settings.phone,
    phoneHref: settings.phoneHref,
    hours: settings.openingHours,
  };
  const t = trade(slug);
  const ld = [breadcrumbLd(crumbs), serviceLd(page, settings)];
  // background right above the first block: the answer box (per trade) or the hero
  const above = page.answer ? (t === "heizung" ? "ink" : "keramik") : "kalk";
  // subpages with a hero of their own (one idea per topic); overviews keep the word hero
  const gallery = page.blocks.find((b) => b.type === "gallery");
  let unique: React.ReactNode = null;
  let blocks = page.blocks;
  if (slug === "leistungen/bad/badmodernisierung") unique = <ModernisierungHero {...base} image={page.hero.image} />;
  if (slug === "leistungen/bad/barrierefreies-bad") unique = <BarrierefreiHero {...base} image={page.hero.image} />;
  if (slug === "leistungen/bad/badinspiration-und-musterbaeder" && gallery?.type === "gallery") {
    unique = <InspirationHero {...base} styles={gallery.items} />;
    blocks = page.blocks.filter((b) => b !== gallery); // the hero already shows the styles
  }
  // Heizung reuses the two Bad ideas in copper: the old boiler against the new heating room, and the systems as a fan
  if (slug === "leistungen/heizung/heizungsmodernisierung")
    unique = (
      <ModernisierungHero
        {...base}
        image={page.hero.image}
        before={img("heizung-zeitpunkt", "Alter Heizkessel mit Rohrleitungen in einem Kellerraum", "16:9")}
        line="from-kupfer to-signal"
        caption="Alte und neue Heizung"
      />
    );
  if (slug === "leistungen/heizung/regenerativ-heizen") unique = <InspirationHero {...base} styles={HEIZSYSTEME} label="Heizsysteme" line="from-kupfer to-signal" />;
  if (unique)
    return (
      <>
        <JsonLd data={ld} />
        {unique}
        {page.answer && <Kurzantwort variant={trade(slug)} answer={page.answer} blocks={blocks} id={base.id} />}
        <Blocks blocks={blocks} end={1} prev={above} trade={t} />
        <ServiceSignature slug={slug} />
        <Schluss page={page} blocks={blocks} prev={above} trade={t} />
        <OffenePunkte notes={offen} />
      </>
    );
  return (
    <>
      <JsonLd data={ld} />
      {wort ? (
        // service pages: the word hero in the homepage style (HOMEPAGE-STIL, content/hero-woerter.ts)
        <WortHero
          id={slug.replaceAll("/", "-")}
          word={wort.word}
          statement={wort.statement}
          flow={wort.flow}
          eyebrow={page.hero.eyebrow ?? crumbs.at(-2)?.name}
          heading={page.hero.heading}
          text={page.hero.text}
          image={page.hero.image}
          cta={page.hero.ctas?.[0]}
          cta2={page.hero.ctas?.[1]}
          points={page.hero.points}
          crumbs={crumbs}
          phone={settings.phone}
          phoneHref={settings.phoneHref}
          hours={settings.openingHours}
        />
      ) : (
        <PageHero
          eyebrow={page.hero.eyebrow}
          heading={page.hero.heading}
          text={page.hero.text}
          image={page.hero.image}
          ctas={page.hero.ctas}
          breadcrumbs={crumbs}
          transitionName={vtName(`/${slug}`)}
        />
      )}
      {/* sections alternate keramik / kalk; the signature interaction sits between the first and the second block */}
      {page.answer && <Kurzantwort variant={trade(slug)} answer={page.answer} blocks={page.blocks} id={slug.replaceAll("/", "-")} />}
      <Blocks blocks={page.blocks} end={1} prev={above} trade={t} />
      <ServiceSignature slug={slug} />
      <Schluss page={page} blocks={page.blocks} prev={above} trade={t} />
      <OffenePunkte notes={offen} />
    </>
  );
}

/** Everything after the first block; the sources sit right before the closing call to action (and its link list). */
function Schluss({ page, blocks, prev, trade: tr }: { page: ServicePageT; blocks: ServicePageT["blocks"]; prev: "kalk" | "keramik" | "ink"; trade: "bad" | "heizung" | "haustechnik" }) {
  const last = blocks.findLastIndex((b) => b.type === "cta");
  if (last < 1)
    return (
      <>
        <Blocks blocks={blocks} start={1} prev={prev} trade={tr} />
        <Quellen page={page} />
      </>
    );
  return (
    <>
      <Blocks blocks={blocks} start={1} end={last} prev={prev} trade={tr} />
      <Quellen page={page} />
      <Blocks blocks={blocks} start={last} prev={prev} trade={tr} />
    </>
  );
}
