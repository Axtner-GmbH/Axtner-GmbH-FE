import Link from "next/link";
import type { ServicePage } from "@/lib/data/types";
import { getSettings } from "@/lib/data";
import { WortHero } from "@/components/hero/WortHero";
import { heroWoerter } from "@/content/hero-woerter";
import { LeistungenPanels } from "@/components/home/leistungen/LeistungenPanels";
import { planningTools } from "@/components/blocks/PlanningTools";
import { RichText } from "@/components/content/RichText";
import { RichNodes } from "@/components/content/RichNodes";
import { LinkButton } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { leistungen } from "@/content/home/leistungen";
import { isPublishedPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

type Blocks = ServicePage["blocks"];
type BlockOf<T extends Blocks[number]["type"]> = Extract<Blocks[number], { type: T }>;
const find = <T extends Blocks[number]["type"]>(blocks: Blocks, type: T) => blocks.find((b): b is BlockOf<T> => b.type === type);

/** Moving arrow of the inline "more" links (HOMEPAGE-STIL §5, Links). */
function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 shrink-0 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1", className)}>
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

/** The planning tools shown in the dark "next step" section: bath first, then heating (business weighting). */
const TOOLS = ["bad-budgetkalkulator", "3d-planer", "heizungsanfrage-assistent"];
const TOOL_ART = {
  "bad-budgetkalkulator": { icon: "bath", stripe: "bg-wasser" },
  "3d-planer": { icon: "cube", stripe: "bg-wasser" },
  "heizungsanfrage-assistent": { icon: "flame", stripe: "bg-gradient-to-r from-kupfer to-signal" },
} as const;

/**
 * /leistungen: the hub of all services, built on the homepage style (docs/design/HOMEPAGE-STIL.md §11).
 * Hero (kalk) → trades as material panels (keramik) → how we work (kalk) → where we work (keramik)
 * → planning tools (the one dark section) → further reading (kalk) → footer.
 * Texts come from the page in the data layer; the trade panels share their content with the homepage.
 */
export async function LeistungenHub({ page, crumbs }: { page: ServicePage; crumbs: { name: string; href: string }[] }) {
  const settings = await getSettings();
  const intro = find(page.blocks, "intro");
  const steps = find(page.blocks, "steps");
  const region = find(page.blocks, "prose");
  const related = find(page.blocks, "related");
  const reading = related?.items.filter((l) => /^https?:/.test(l.href) || isPublishedPath(l.href)) ?? [];
  const tools = TOOLS.flatMap((id) => planningTools.filter((t) => t.id === id));

  return (
    <>
      {/* ───────── 1 Hero: the workshop photo through the word, scroll dives into it ───────── */}
      <WortHero
        id="leistungen"
        word={heroWoerter.leistungen.word}
        statement={heroWoerter.leistungen.statement}
        flow={heroWoerter.leistungen.flow}
        eyebrow={page.hero.eyebrow}
        heading={page.hero.heading}
        text={page.hero.text}
        image={page.hero.image}
        cta={page.hero.ctas?.[0]}
        crumbs={crumbs}
        phone={settings.phone}
        phoneHref={settings.phoneHref}
        hours={settings.openingHours}
      />

      {/* ───────── 2 Answer first: the three trades as material panels (bath open first) ───────── */}
      <section className="section-y" aria-labelledby="gewerke-titel">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:items-end lg:gap-20">
            <div>
              <Eyebrow>Unsere Gewerke</Eyebrow>
              <h2 id="gewerke-titel" className="mt-3 text-h2 font-bold">
                Was dürfen wir für Sie tun?
              </h2>
            </div>
            <p className="measure text-lg text-ink-700">
              Wählen Sie Ihr Thema. Jedes Gewerk führt zu den Leistungen dahinter – vom neuen Bad bis zur Wartung Ihrer Heizung.
            </p>
          </div>
          <div className="mt-12">
            <LeistungenPanels services={leistungen} />
          </div>
        </div>
      </section>

      {/* ───────── 3 Explain: one company for all trades, and how we work ───────── */}
      {(intro || steps) && (
        <section className="section-y bg-kalk" aria-labelledby="arbeitsweise-titel">
          <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.6fr] lg:gap-20">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>Aus einer Hand</Eyebrow>
              <h2 id="arbeitsweise-titel" className="mt-3 text-h2 font-bold">
                {intro?.heading ?? steps?.heading}
              </h2>
              {intro && (
                <div className="mt-5 space-y-4 text-lg text-ink-700">
                  {intro.paragraphs.map((p, i) => (
                    <p key={p} data-answer-first={i === 0 ? "" : undefined}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              )}
            </div>
            {steps && (
              <div className="relative">
                <h3 className="text-h3 font-bold">{steps.heading}</h3>
                {/* the pipe runs down the steps: water at the start, heat at the end */}
                <span aria-hidden className="leitung-drop absolute bottom-0 left-[1.4rem] top-16 hidden w-[3px] bg-gradient-to-b from-wasser via-kupfer to-signal sm:block" />
                <ol className="rise mt-8 border-t border-fuge">
                  {steps.items.map((s, i) => (
                    <li key={s.title} className="relative grid grid-cols-[3rem_1fr] gap-x-6 border-b border-fuge py-7 sm:grid-cols-[3rem_1fr] sm:gap-x-10">
                      <span aria-hidden className="figure relative z-10 bg-kalk py-1 text-center text-3xl leading-none text-ink">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="text-xl font-bold">{s.title}</p>
                        <p className="mt-2 text-ink-700">
                          <RichText text={s.text} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───────── 4 Proof without invention: where we work ───────── */}
      {region && (
        <section className="section-y" aria-labelledby="region-titel">
          <div className="container-x grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <div>
              <Eyebrow>Vor Ort</Eyebrow>
              <h2 id="region-titel" className="mt-3 text-h2 font-bold">
                {region.heading}
              </h2>
              <div className="prose-axtner mt-6 max-w-2xl">
                <RichNodes nodes={region.nodes} />
              </div>
              <ul className="mt-8 flex flex-wrap gap-2">
                {["Unterallgäu", "Ostallgäu", "Memmingen", "Kaufbeuren"].map((r) => (
                  <li key={r} className="inline-flex items-center gap-2 rounded-chip bg-white px-4 py-2.5 text-sm font-semibold ring-1 ring-fuge">
                    <Icon name="pin" className="size-4 text-schiefer" /> {r}
                  </li>
                ))}
              </ul>
            </div>
            <RegionSkizze />
          </div>
        </section>
      )}

      {/* ───────── 5 Next step: planning tools (the page's one dark section) ───────── */}
      {tools.length > 0 && (
        <section className="section-y bg-ink text-keramik" aria-labelledby="planung-titel">
          <div className="container-x">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr] lg:items-end lg:gap-20">
              <div>
                <Eyebrow light>Planungshilfen</Eyebrow>
                <h2 id="planung-titel" className="mt-3 text-h2 font-bold">
                  Erst selbst überlegen, dann mit uns sprechen
                </h2>
              </div>
              <p className="measure text-lg text-keramik/85">
                Kostenrahmen, Grundriss oder Heizungsanfrage: Mit unseren kostenlosen Werkzeugen kommen Sie gut vorbereitet ins Gespräch.
              </p>
            </div>
            <ul className="rise mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((t) => {
                const art = TOOL_ART[t.id as keyof typeof TOOL_ART];
                return (
                  <li key={t.id}>
                    <Link
                      href={t.href}
                      className="group relative flex h-full min-h-56 flex-col overflow-hidden rounded-card bg-ink-800 p-7 ring-1 ring-keramik/10 transition-[box-shadow] duration-(--duration-short) hover:ring-keramik/50 focus-visible:outline-keramik"
                    >
                      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] transition-transform duration-(--duration-medium) ease-(--ease-flow) group-hover:scale-x-100", art.stripe)} />
                      <Icon name={art.icon} className="size-8 text-keramik/70" />
                      <h3 className="mt-8 text-h3 font-bold">{t.title}</h3>
                      <p className="mt-2 flex-1 text-keramik/80">{t.text}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">
                        Starten <Arrow />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-10 flex flex-wrap gap-4">
              <LinkButton href="/leistungen/planungshilfen" variant="outline-light">
                Alle Planungshilfen
              </LinkButton>
              <LinkButton href="/rechner" variant="outline-light">
                Rechner für Kosten und Förderung
              </LinkButton>
            </div>
          </div>
        </section>
      )}

      {/* ───────── 6 Further reading ───────── */}
      {related && reading.length > 0 && (
        <section className="section-y bg-kalk" aria-labelledby="wissen-titel">
          <div className="container-x">
            <Eyebrow>Ratgeber</Eyebrow>
            <h2 id="wissen-titel" className="mt-3 text-h2 font-bold">
              {related.heading}
            </h2>
            <ul className="rise mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {reading.map((l) => {
                const external = /^https?:/.test(l.href);
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex h-full flex-col rounded-card bg-white p-6 shadow-1 ring-1 ring-fuge transition-[box-shadow] duration-(--duration-short) hover:shadow-2 hover:ring-ink"
                    >
                      <h3 className="text-xl font-bold">
                        {l.label}
                        {external && <span className="sr-only"> (externer Link)</span>}
                      </h3>
                      {l.text && <p className="mt-2 flex-1 text-ink-700">{l.text}</p>}
                      <span className="mt-6 inline-flex items-center gap-2 font-semibold underline decoration-signal decoration-2 underline-offset-8">
                        Weiterlesen <Arrow />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

/**
 * Service area as a line drawing: Bad Wörishofen as the red location dot, rings every ~15 km out to ~50 km,
 * Memmingen to the west and Kaufbeuren to the east-southeast at their approximate distance. Not a map, no third-party request.
 */
function RegionSkizze() {
  // 1 unit = 1 km, centre 0/0, ring radius 50 = ~50 km
  const orte = [
    { name: "Memmingen", x: -33, y: 3, anchor: "middle" as const },
    { name: "Kaufbeuren", x: 25, y: 14, anchor: "middle" as const },
  ];
  return (
    <figure className="mx-auto w-full max-w-lg">
      <svg
        viewBox="-60 -60 120 120"
        role="img"
        aria-label="Skizze des Einsatzgebiets: etwa 50 Kilometer rund um Bad Wörishofen, mit Memmingen im Westen und Kaufbeuren im Osten"
        className="w-full"
      >
        {[15, 30, 50].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke="var(--color-fuge)" strokeWidth={i === 2 ? 0.6 : 0.35} strokeDasharray={i === 2 ? undefined : "1.2 1.6"} />
        ))}
        {/* the pipe from the workshop to the places */}
        {orte.map((o) => (
          <line key={o.name} x1={0} y1={0} x2={o.x} y2={o.y} stroke="var(--color-kupfer)" strokeWidth={0.5} strokeLinecap="round" />
        ))}
        {orte.map((o) => (
          <g key={`${o.name}-p`}>
            <circle cx={o.x} cy={o.y} r={1.4} fill="var(--color-keramik)" stroke="var(--color-ink)" strokeWidth={0.5} />
            <text x={o.x} y={o.y + 5.5} textAnchor={o.anchor} fontSize={3.6} fontWeight={600} fill="var(--color-ink)">
              {o.name}
            </text>
          </g>
        ))}
        <circle r={4.5} fill="var(--color-signal)" opacity={0.15} />
        <circle r={2} fill="var(--color-signal)" />
        <text y={-5.5} textAnchor="middle" fontSize={4} fontWeight={700} fill="var(--color-ink)">
          Bad Wörishofen
        </text>
        <text x={0} y={-51.5} textAnchor="middle" fontSize={3.2} fill="var(--color-schiefer)">
          ca. 50 km
        </text>
      </svg>
      <figcaption className="mt-3 text-center font-serif text-sm italic text-schiefer">Unser Einsatzgebiet rund um Bad Wörishofen</figcaption>
    </figure>
  );
}
