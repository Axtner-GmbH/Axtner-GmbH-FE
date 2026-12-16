import Link from "next/link";
import { existsSync } from "node:fs";
import path from "node:path";
import { ViewTransition, useId } from "react";
import type { Block } from "@/lib/data/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { Counter } from "@/components/motion/Counter";
import { HorizontalGallery } from "@/components/motion/HorizontalGallery";
import { PinnedStory } from "@/components/motion/PinnedStory";
import { Ablauf } from "./Ablauf";
import { KlappZeile } from "./KlappZeile";
import { Schritte, type Ton } from "./Schritte";
import { LeistungForm } from "@/components/forms/LeistungForm";
import { DirektKontakt } from "./DirektKontakt";
import { SectionTitle } from "./SectionTitle";
import { LinkButton } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import { Accordion } from "@/components/ui/Accordion";
import { PlanningTools } from "./PlanningTools";
import { FormBlock } from "./FormBlock";
import { faqLd } from "@/lib/seo";
import { RichText, plainText } from "@/components/content/RichText";
import { RichNodes } from "@/components/content/RichNodes";
import { zielOk } from "@/components/content/ziele";
import { cn, vtName } from "@/lib/utils";
import { img } from "@/content/images";

/*
 * Content blocks of the service pages, in the homepage style (docs/design/HOMEPAGE-STIL.md):
 * every section has an eyebrow with the red line, an H2 that labels it (aria-labelledby), container-x + section-y,
 * and the backgrounds alternate keramik / kalk in the order the blocks appear.
 */

/** Section rhythm (HOMEPAGE-STIL §2): keramik and kalk alternate; `start` continues the count after something in between. */
type Tone = "keramik" | "kalk";
const TONE: Record<Tone, string> = { keramik: "bg-keramik", kalk: "bg-kalk" };
/** Process line in the colour of the trade. */
const TON: Record<"bad" | "heizung" | "haustechnik", Ton> = { bad: "wasser", heizung: "kupfer", haustechnik: "schiefer" };

export type Trade = "bad" | "heizung" | "haustechnik";
type Surface = Tone | "ink";

/** Blocks that always bring their own background; every other block takes the tone that differs from the one before it. */
function fixedSurface(b: Block): Surface | null {
  switch (b.type) {
    case "band":
      return "ink";
    case "cta":
    case "anfrage":
    case "gallery":
    case "stats":
    case "planningTools":
    case "story":
    case "form":
      return "kalk";
    case "ablauf": {
      const l = b.layout ?? (b.accent === "kupfer" ? "zeitleiste" : b.accent === "schiefer" ? "wechsel" : "buehne");
      return l === "buehne" ? "ink" : l === "zeitleiste" ? "kalk" : "keramik";
    }
    default:
      return null;
  }
}

/** Blocks that render no visible section (see Prose and Brands): they must not shift the alternating backgrounds. */
const zeigtNichts = (b: Block) =>
  (b.type === "brands" && b.brands.length < 4) || (b.type === "prose" && !b.heading && b.nodes.every((n) => n.type === "praxis" && !n.text));

/**
 * Page order and section rhythm, computed over the whole page so two neighbouring sections never share a background:
 * fixed-surface blocks keep theirs, the others alternate against their neighbour. Link lists move above the closing CTA,
 * so a page ends on the call to action. The original index stays the anchor (kapitel-n) for the "Auf dieser Seite" list.
 */
function plan(blocks: Block[], prev: Surface) {
  const order = blocks.map((b, i) => ({ b, i }));
  const c = order.findLastIndex((o) => o.b.type === "cta");
  if (c >= 0) {
    const tail = order.splice(c + 1).filter((o) => o.b.type === "related");
    const rest = blocks.map((b, i) => ({ b, i })).slice(c + 1).filter((o) => o.b.type !== "related");
    order.splice(c, 0, ...tail);
    order.push(...rest);
  }
  let last = prev;
  return order.map((o) => {
    if (zeigtNichts(o.b)) return { ...o, tone: "keramik" as Tone };
    const fixed = fixedSurface(o.b);
    const tone: Tone = last === "kalk" ? "keramik" : "kalk";
    last = fixed ?? tone;
    return { ...o, tone };
  });
}

export function Blocks({
  blocks,
  start = 0,
  end,
  prev = "kalk",
  trade = "bad",
}: {
  /** the page's whole block list; start/end pick the part to render (the signature module sits between) */
  blocks: Block[];
  start?: number;
  end?: number;
  /** background of the section right above */
  prev?: Surface;
  trade?: Trade;
}) {
  const items = plan(blocks, prev).filter((o) => o.i >= start && (end === undefined || o.i < end));
  return (
    <>
      {items.map(({ b, i, tone }) => (
        <div key={i} id={`kapitel-${i}`} className="scroll-mt-28">
          <BlockSwitch block={b} index={i} tone={tone} trade={trade} />
        </div>
      ))}
    </>
  );
}

/** The trade's line: water for Bad, copper for Heizung, slate for Haustechnik. */
const LINE: Record<Trade, string> = {
  bad: "from-wasser via-[#4f9399] to-wasser",
  heizung: "from-kupfer via-kupfer to-signal",
  haustechnik: "from-[#8fa3b5] via-schiefer to-[#8fa3b5]",
};

function BlockSwitch({ block, index, tone, trade }: { block: Block; index: number; tone: Tone; trade: Trade }) {
  switch (block.type) {
    case "intro":
      return <Intro block={block} tone={tone} />;
    case "textImage":
      return <TextImage block={block} tone={tone} />;
    case "features":
      return <Features block={block} tone={tone} />;
    case "steps":
      return <Steps block={block} tone={tone} trade={trade} />;
    case "tiles":
      return <Tiles block={block} tone={tone} />;
    case "faq":
      return <Faq block={block} tone={tone} />;
    case "brands":
      return <Brands block={block} tone={tone} />;
    case "cta":
      return <Cta block={block} line={LINE[trade]} />;
    case "gallery":
      return <Gallery block={block} />;
    case "productList":
      return <ProductList block={block} tone={tone} />;
    case "stats":
      return <Stats block={block} />;
    case "story":
      return <PinnedStory variant={block.variant} />;
    case "anfrage":
      return <Anfrage block={block} />;
    case "ablauf":
      return <Ablauf eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} steps={block.steps} accent={block.accent} layout={block.layout} />;
    case "form":
      return <FormBlock form={block.form} heading={block.heading} intro={block.intro} />;
    case "planningTools":
      return <PlanningTools heading={block.heading} exclude={block.exclude} />;
    case "subsidy":
      return <Subsidy block={block} tone={tone} />;
    case "prose":
      return <Prose block={block} tone={tone} />;
    case "foerderBox":
      return <FoerderBox block={block} tone={tone} />;
    case "photoCards":
      return <PhotoCards block={block} tone={tone} />;
    case "band":
      return <Band block={block} line={LINE[trade]} />;
    case "related":
      return <RichNodesSection heading={block.heading} items={block.items} tone={tone} />;
    case "einwaende":
      return <Einwaende block={block} tone={tone} trade={trade} />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive ?? index;
    }
  }
}

type B<T extends Block["type"]> = Extract<Block, { type: T }>;

/** Moving arrow of the inline "more" links (HOMEPAGE-STIL §5, Links). */
function Arrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

/** Answer first: sticky heading left, the answer as the lead paragraph right. */
function Intro({ block, tone }: { block: B<"intro">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Überblick</Eyebrow>
          <h2 id={id} className="mt-3 text-h2 font-bold">
            {block.heading}
          </h2>
        </div>
        <div className="space-y-5 text-lg text-ink-700">
          {block.subheading && <h3 className="text-h3 font-bold text-ink">{block.subheading}</h3>}
          {block.paragraphs.map((p, i) => (
            <p key={p} data-answer-first={i === 0 ? "" : undefined} className={cn(i === 0 && "text-lead text-ink")}>
              <RichText text={p} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function TextImage({ block, tone }: { block: B<"textImage">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className={cn("container-x grid items-center gap-12 lg:gap-20", block.image && "lg:grid-cols-[1.1fr_1fr]")}>
        {block.image && (
          <div className={cn("reveal overflow-hidden rounded-card", block.reverse && "lg:order-2")}>
            <Img image={block.image} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] size-full" />
          </div>
        )}
        <div className={cn(!block.image && "max-w-3xl")}>
          <h2 id={id} className="text-h2 font-bold">
            {block.heading}
          </h2>
          {block.subheading && <h3 className="mt-5 text-h3 font-semibold text-schiefer">{block.subheading}</h3>}
          <div className="mt-6 space-y-4 text-lg text-ink-700">
            {block.paragraphs.map((p) => (
              <p key={p}>
                <RichText text={p} />
              </p>
            ))}
          </div>
          {block.bullets && (
            <ul className="mt-8 border-t border-fuge">
              {block.bullets.map((b) => (
                <li key={b} className="flex gap-4 border-b border-fuge py-3.5 font-medium">
                  <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-chip bg-ink text-keramik">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  <span>
                    <RichText text={b} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          {block.cta && (
            <div className="mt-10">
              <LinkButton href={block.cta.href} arrow>
                {block.cta.label}
              </LinkButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Benefits. With photos: photo cards; on phones the same points as a compact list with the icon, so the page does not
 * repeat one photo stack after another. Without photos: cards with an icon (phones: icon beside the text).
 */
function Features({ block, tone }: { block: B<"features">; tone: Tone }) {
  const id = useId();
  const cols = block.items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  const fotos = block.items.every((it) => it.image);
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Ihre Vorteile" title={block.heading} intro={block.intro} />
        <ul className={cn("rise mt-8 grid max-sm:border-t max-sm:border-fuge sm:mt-14 sm:grid-cols-2", cols, fotos ? "sm:gap-x-6 sm:gap-y-10" : "sm:gap-4")}>
          {block.items.map((it) => (
            <li
              key={it.title}
              className={cn(
                "group/f relative max-sm:grid max-sm:grid-cols-[2.5rem_1fr] max-sm:gap-x-4 max-sm:border-b max-sm:border-fuge max-sm:py-4",
                !fotos && "sm:overflow-hidden sm:rounded-card sm:bg-white sm:p-6 sm:shadow-1 sm:ring-1 sm:ring-fuge sm:transition-[box-shadow] sm:duration-(--duration-short) sm:hover:shadow-2 md:p-7",
              )}
            >
              {it.image && fotos && (
                <Img
                  image={it.image}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="aspect-[4/5] rounded-card max-sm:hidden [&_img]:transition-transform [&_img]:duration-(--duration-scene) [&_img]:ease-(--ease-flow) group-hover/f:[&_img]:scale-[1.04]"
                />
              )}
              {!fotos && (
                <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.2] bg-gradient-to-r from-kupfer to-signal transition-transform duration-(--duration-long) ease-(--ease-flow) group-hover/f:scale-x-100 max-sm:hidden" />
              )}
              <span
                aria-hidden
                className={cn(
                  "grid size-10 place-items-center rounded-chip text-ink",
                  tone === "kalk" ? "max-sm:bg-keramik" : "max-sm:bg-kalk",
                  fotos ? "sm:hidden" : "sm:size-12 sm:bg-kalk",
                )}
              >
                <Icon name={it.icon ?? "check"} className="size-5 sm:size-6" />
              </span>
              <div className={cn(fotos ? "sm:mt-5" : "sm:mt-6")}>
                <h3 className="text-lg font-bold sm:text-xl">{it.title}</h3>
                {it.text && (
                  <p className="mt-1 text-ink-700 sm:mt-2">
                    <RichText text={it.text} />
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A real sequence: the pipe with a numbered joint per step (Schritte.tsx). */
function Steps({ block, tone, trade }: { block: B<"steps">; tone: Tone; trade: Trade }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Ablauf" title={block.heading} intro={block.intro} />
        <Schritte className="mt-8 lg:mt-14" richtung="waagerecht" ton={TON[trade]} items={block.items.map((s) => ({ title: s.title, text: s.text ? <RichText text={s.text} /> : undefined }))} />
      </div>
    </section>
  );
}

/** Photo cards (HOMEPAGE-STIL §5): image 4:3, title, one line and the link by name. Phones: photo beside the text. */
export function Tiles({ block, tone = "keramik" }: { block: B<"tiles">; tone?: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Leistungen" title={block.heading} intro={block.intro} />
        <ul
          className={cn(
            "rise mt-8 grid max-sm:border-t max-sm:border-fuge sm:mt-14 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12",
            block.items.length % 3 === 0 || block.items.length >= 5 ? "lg:grid-cols-3" : "lg:grid-cols-2",
          )}
        >
          {block.items.map((t) => (
            <li key={t.href} className="max-sm:border-b max-sm:border-fuge">
              <Link href={t.href} className="group flex h-full flex-col max-sm:grid max-sm:grid-cols-[6.5rem_1fr] max-sm:gap-x-4 max-sm:py-4">
                {t.image && (
                  <ViewTransition name={vtName(t.href)}>
                    <Img
                      image={t.image}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 104px"
                      className="aspect-[4/3] rounded-card max-sm:aspect-square max-sm:row-span-2 [&_img]:transition-transform [&_img]:duration-(--duration-scene) [&_img]:ease-(--ease-flow) group-hover:[&_img]:scale-[1.05]"
                    />
                  </ViewTransition>
                )}
                <div className="flex flex-1 flex-col">
                  <h3 className="text-lg font-bold sm:mt-5 sm:text-h3">{t.title}</h3>
                  {t.text && <p className="mt-1 flex-1 text-ink-700 sm:mt-2">{t.text}</p>}
                  <MehrZu name={t.title} className="mt-2 sm:mt-5" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Mehr zu <target>" inside a card link: the card title is the target, so the link text names where it leads. */
function MehrZu({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold underline decoration-signal decoration-2 underline-offset-8 max-sm:text-sm", className)}>
      <span>Mehr zu „{name}“</span> <Arrow />
    </span>
  );
}

function Faq({ block, tone }: { block: B<"faq">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <JsonLd data={faqLd(block.items.map((f) => ({ question: f.question, answer: plainText(f.answer) })))} />
      <div className="container-x grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionTitle id={id} eyebrow="Häufige Fragen" title={block.heading} />
          <p className="mt-3 text-ink-700 lg:mt-5">
            Ihre Frage ist nicht dabei?{" "}
            <Link href="/kontakt" className="font-semibold underline decoration-signal decoration-2 underline-offset-4">
              Schreiben Sie uns
            </Link>
            .
          </p>
        </div>
        <Accordion items={block.items.map((f) => ({ title: f.question, content: <RichText text={f.answer} /> }))} />
      </div>
    </section>
  );
}

function Brands({ block, tone }: { block: B<"brands">; tone: Tone }) {
  // a row of two or three names looks unfinished: only shown from four brands
  const id = useId();
  if (block.brands.length < 4) return null;
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <SectionTitle id={id} eyebrow="Marken" title={block.heading} />
        <ul className="flex flex-wrap content-start gap-3">
          {block.brands.map((b) => (
            <li key={b.name}>
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-chip bg-white px-5 py-3 font-semibold ring-1 ring-fuge transition-[box-shadow] duration-(--duration-micro) hover:ring-ink"
              >
                {b.name}
                <Icon name="external" className="size-4 text-schiefer" />
                <span className="sr-only">(externer Link)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Ihr nächster Schritt": a calm band, red only on the primary button. */
export function Cta({ block, line = "from-wasser via-kupfer to-signal" }: { block: B<"cta">; line?: string }) {
  const id = useId();
  if (block.image) {
    return (
      <section className="relative border-t border-fuge bg-kalk" aria-labelledby={id}>
        <span aria-hidden className={cn("leitung-draw absolute inset-x-0 top-0 block h-[3px] bg-gradient-to-r", line)} />
        <div className="container-x grid items-center gap-10 py-12 md:py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="reveal overflow-hidden rounded-card max-sm:hidden">
            <Img image={block.image} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/3]" />
          </div>
          <div>
            <Eyebrow>Ihr nächster Schritt</Eyebrow>
            <h2 id={id} className="mt-3 text-h2 font-bold">
              {block.heading}
            </h2>
            <p className="measure mt-5 text-lead text-ink-700">{block.text}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <LinkButton href={block.primary.href} arrow>
                {block.primary.label}
              </LinkButton>
              {block.secondary && zielOk(block.secondary.href) && (
                <LinkButton href={block.secondary.href} variant="outline">
                  {block.secondary.label}
                </LinkButton>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="relative border-t border-fuge bg-kalk" aria-labelledby={id}>
      <span aria-hidden className={cn("leitung-draw absolute inset-x-0 top-0 block h-[3px] bg-gradient-to-r", line)} />
      <div className="container-x grid gap-8 py-12 md:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <Eyebrow>Ihr nächster Schritt</Eyebrow>
          <h2 id={id} className="mt-3 text-h2 font-bold">
            {block.heading}
          </h2>
          <p className="measure mt-5 text-lead text-ink-700">{block.text}</p>
        </div>
        <div className="flex flex-wrap gap-4 lg:justify-end">
          <LinkButton href={block.primary.href} arrow>
            {block.primary.label}
          </LinkButton>
          {block.secondary && zielOk(block.secondary.href) && (
            <LinkButton href={block.secondary.href} variant="outline">
              {block.secondary.label}
            </LinkButton>
          )}
        </div>
      </div>
    </section>
  );
}

function Gallery({ block }: { block: B<"gallery"> }) {
  return (
    <section className="bg-kalk pt-24 lg:pt-0" aria-label={block.heading}>
      <div className="container-x lg:hidden">
        <SectionTitle eyebrow="Inspiration" title={block.heading} intro={block.intro} />
      </div>
      <HorizontalGallery label={block.heading}>
        <li className="hidden w-[34vw] shrink-0 lg:block">
          <SectionTitle eyebrow="Inspiration" title={block.heading} intro={block.intro} />
        </li>
        {block.items.map((it) => (
          <li key={it.title} data-slide className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-[28vw]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card">
              <Img image={it.image} sizes="(min-width: 1024px) 34vw, 80vw" className="size-full" />
            </div>
            <h3 className="mt-5 text-h3 font-bold">{it.title}</h3>
            {it.text && <p className="mt-2 text-schiefer">{it.text}</p>}
          </li>
        ))}
        <li className="w-8 shrink-0" aria-hidden />
      </HorizontalGallery>
    </section>
  );
}

function ProductList({ block, tone }: { block: B<"productList">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Produkte" title={block.heading} intro={block.intro} />
        <ul className="mt-12 grid border-t border-fuge sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-8">
          {block.items.map((it, i) => (
            <li key={`${it.title}-${i}`} className="border-b border-fuge">
              {it.url ? (
                <a href={it.url} target="_blank" rel="noopener noreferrer" className="group flex h-full min-h-11 items-start justify-between gap-4 py-5">
                  <h3 className="font-semibold underline decoration-transparent underline-offset-4 group-hover:decoration-ink">{it.title}</h3>
                  <Icon name="external" className="size-5 shrink-0 text-schiefer" />
                  <span className="sr-only">(Herstellerseite, externer Link)</span>
                </a>
              ) : (
                <h3 className="py-5 font-semibold">{it.title}</h3>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Stats({ block }: { block: B<"stats"> }) {
  return (
    <section className="border-y border-fuge bg-kalk py-16 md:py-20" aria-label="Kennzahlen">
      <ul className="container-x grid gap-10 sm:grid-cols-3">
        {block.items.map((s) => (
          <li key={s.label} className="border-l-[3px] border-kupfer pl-6">
            <p className="figure text-display leading-none text-ink">
              <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
            </p>
            <p className="mt-3 text-lg font-medium text-schiefer">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Subsidy({ block, tone }: { block: B<"subsidy">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Förderung" title={block.heading} />
        <ul className="mt-8 sm:mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {block.items.map((it) => (
            <li key={it.label} className="relative overflow-hidden rounded-card bg-white p-6 shadow-1 ring-1 ring-fuge">
              <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-kupfer to-signal" />
              <h3>
                <span className="figure block text-4xl text-ink">
                  <RichText text={it.value} />
                </span>
                <span className="mt-3 block text-base font-semibold text-ink-700">
                  <RichText text={it.label} />
                </span>
              </h3>
            </li>
          ))}
        </ul>
        <p className="measure mt-8 text-sm text-schiefer">
          Die tatsächliche Förderhöhe hängt von Heizsystem, Einkommen und Ihrer persönlichen Situation ab. Wir prüfen das für Sie
          individuell.
        </p>
      </div>
    </section>
  );
}

function Prose({ block, tone }: { block: B<"prose">; tone: Tone }) {
  const id = useId();
  // Only an empty "Aus unserer Praxis" placeholder: no visible section (the hidden QA marker stays).
  if (!block.heading && block.nodes.every((n) => n.type === "praxis" && !n.text)) return <RichNodes nodes={block.nodes} />;
  return (
    <section id={block.id} className={cn("section-y scroll-mt-28", TONE[tone])} aria-labelledby={block.heading ? id : undefined}>
      <div className={cn("container-x", block.heading && "grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20")}>
        {block.heading && (
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionTitle id={id} eyebrow="Im Detail" title={block.heading} intro={block.intro} />
          </div>
        )}
        <div className="prose-axtner max-w-3xl">
          <RichNodes nodes={block.nodes} />
        </div>
      </div>
    </section>
  );
}

function FoerderBox({ block, tone }: { block: B<"foerderBox">; tone: Tone }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <div className="relative grid gap-8 overflow-hidden rounded-card bg-white p-5 shadow-2 ring-1 ring-fuge sm:p-8 md:p-12 lg:grid-cols-[1fr_1.3fr]">
          <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-kupfer to-signal" />
          <div>
            <Eyebrow>Förderung</Eyebrow>
            <h2 id={id} className="mt-3 text-h2 font-bold">
              <RichText text={block.heading} />
            </h2>
            <p className="mt-5 text-lg text-ink-700">
              <RichText text={block.text} />
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <LinkButton href={block.primary.href} arrow>
                {block.primary.label}
              </LinkButton>
              {block.secondary && zielOk(block.secondary.href) && (
                <LinkButton href={block.secondary.href} variant="outline">
                  {block.secondary.label}
                </LinkButton>
              )}
            </div>
          </div>
          {block.programs && block.programs.length > 0 && (
            <div className="prose-axtner">
              <RichNodes nodes={[{ type: "programs", ids: block.programs }]} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Photo cards as a mosaic: the first card large (two columns, two rows), the rest in the grid next to it.
 * A card with a published target links to it; otherwise it is a plain card.
 */
function PhotoCards({ block, tone }: { block: B<"photoCards">; tone: Tone }) {
  const id = useId();
  const n = block.items.length;
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow={block.eyebrow ?? "Einblicke"} title={block.heading} intro={block.intro} />
        <ul className={cn("rise mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:mt-14 sm:gap-x-6 sm:gap-y-10", n >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {block.items.map((it, i) => {
            const big = i === 0 && n >= 4 && n % 2 === 1;
            const href = it.href && zielOk(it.href) ? it.href : undefined;
            const inner = (
              <>
                <div className={cn("relative overflow-hidden rounded-card", big && "lg:h-full")}>
                  <Img
                    image={it.image}
                    sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                    className={cn(
                      "[&_img]:transition-transform [&_img]:duration-(--duration-scene) [&_img]:ease-(--ease-flow) group-hover:[&_img]:scale-[1.04]",
                      big ? "aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[28rem]" : "aspect-[4/3]",
                    )}
                  />
                  {big && <span aria-hidden className="absolute inset-0 hidden bg-gradient-to-t from-ink/80 via-ink/10 to-transparent lg:block" />}
                </div>
                <div className={cn(big && "lg:absolute lg:inset-x-0 lg:bottom-0 lg:p-8 lg:text-keramik")}>
                  <h3 className={cn("mt-3 font-bold sm:mt-5", big ? "text-h3 lg:mt-0" : "text-lg leading-snug sm:text-xl")}>{it.title}</h3>
                  <p className={cn("mt-1 text-ink-700 max-sm:text-[0.95rem] max-sm:leading-snug sm:mt-2", big && "lg:max-w-md lg:text-keramik/90")}>
                    <RichText text={it.text} />
                  </p>
                  {href && (
                    <span className="mt-3 inline-block font-semibold underline decoration-signal decoration-2 underline-offset-[6px] max-sm:text-sm sm:mt-4">{zielText(href, it.title)}</span>
                  )}
                </div>
              </>
            );
            return (
              <li key={it.title} className={cn("relative", (big || (n % 2 === 1 && i === 0)) && "max-sm:col-span-2", big && "sm:col-span-2 lg:row-span-2")}>
                {href ? (
                  <Link href={href} className="group relative block h-full">
                    {inner}
                  </Link>
                ) : (
                  <div className="group relative h-full">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Link text of a photo card: what opens behind it, not "Mehr erfahren". */
function zielText(href: string, titel: string) {
  if (href.startsWith("/ratgeber/")) return `Ratgeber: ${titel}`;
  if (href.startsWith("/leistungen/bad/badinspiration")) return `Musterbäder: ${titel}`;
  if (href.startsWith("/leistungen/planungshilfen/3d-planer")) return "Im 3D-Planer öffnen";
  if (href.startsWith("/rechner/")) return `Rechner: ${titel}`;
  return `Mehr zu „${titel}“`;
}

/** "Ihr nächster Schritt" in the middle of a page: one line, one action (on long pages people decide at different points). */
function Band({ block, line }: { block: B<"band">; line: string }) {
  return (
    <aside aria-label="Ihr nächster Schritt" className="relative bg-ink text-keramik">
      <span aria-hidden className={cn("absolute inset-x-0 top-0 block h-[3px] bg-gradient-to-r", line)} />
      <div className="container-x flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between md:py-12">
        <p className="max-w-2xl text-xl font-semibold md:text-2xl">
          <RichText text={block.text} />
        </p>
        <div className="shrink-0">
          <LinkButton href={block.link.href} arrow>
            {block.link.label}
          </LinkButton>
        </div>
      </div>
    </aside>
  );
}

/** Photo for a "further reading" card: the Ratgeber article's own image, or the page image of a few known targets. */
const LINK_IMAGES: Record<string, string> = {
  "/foerderung": "foerderung",
  "/leistungen/planungshilfen/bad-budgetkalkulator": "bad-budget",
  "/leistungen/planungshilfen/3d-planer": "planungshilfen",
  "/leistungen/planungshilfen/elements-plus": "showroom-virtuell",
  "/news/barrierefreies-bad": "news-barrierefrei",
};
function linkImage(href: string) {
  const m = href.match(/^\/ratgeber\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/);
  const name = LINK_IMAGES[href] ?? (m ? (m[2] ? `ratgeber-${m[1]}-${m[2]}` : `ratgeber-${m[1]}`) : null);
  if (!name || !existsSync(path.join(process.cwd(), "public", "images", `${name}.webp`))) return null;
  return img(name, "", "4:3");
}

/** Further reading as link cards with the red underline; with the target's photo where there is one. */
function RichNodesSection({ heading, items, tone }: { heading: string; items: { label: string; href: string; text?: string }[]; tone: Tone }) {
  const id = useId();
  const published = items.filter((l) => zielOk(l.href));
  if (published.length === 0) return null;
  // photos only when every card has one, so the row never mixes photo and text cards
  const photos = published.map((l) => (/^https?:/.test(l.href) ? null : linkImage(l.href)));
  const allPhotos = photos.every(Boolean);
  const n = published.length;
  const cols = n === 1 ? "sm:grid-cols-2" : n === 2 ? "sm:grid-cols-2" : n === 3 || n === 5 || n === 6 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow="Weiterlesen" title={heading} />
        <ul className={cn("rise mt-8 grid gap-3 sm:mt-12 sm:gap-4", cols)}>
          {published.map((l, li) => {
            const external = /^https?:/.test(l.href);
            const photo = allPhotos ? photos[li] : null;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex h-full flex-col overflow-hidden rounded-card bg-white p-4 shadow-1 sm:p-6 ring-1 ring-fuge transition-[box-shadow] duration-(--duration-short) hover:shadow-2 hover:ring-ink"
                >
                  {photo && (
                    <Img
                      image={photo}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="-mx-6 -mt-6 mb-6 aspect-[16/10] max-sm:hidden [&_img]:transition-transform [&_img]:duration-(--duration-scene) [&_img]:ease-(--ease-flow) group-hover:[&_img]:scale-[1.04]"
                    />
                  )}
                  <h3 className="text-lg font-bold underline decoration-signal decoration-2 underline-offset-[6px] sm:text-xl">
                    {l.label}
                    {external && <span className="sr-only"> (externer Link)</span>}
                  </h3>
                  {l.text && <p className="mt-2 text-ink-700">{l.text}</p>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const ANFRAGE_ACCENT = { wasser: "bg-wasser", kupfer: "bg-kupfer", schiefer: "bg-[#8fa3b5]" } as const;

/**
 * Service enquiry (oekovolt-style, our look): left the heading, what happens next and the phone number as one line
 * (sticky on desktop); right the form card with the page's own questions.
 */
function Anfrage({ block }: { block: B<"anfrage"> }) {
  const accent = ANFRAGE_ACCENT[block.accent ?? "wasser"];
  const id = "anfrage-titel";
  return (
    <section id="anfrage" className="section-y scroll-mt-20 bg-kalk" aria-labelledby={id}>
      <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Anfrage</Eyebrow>
          <h2 id={id} className="mt-4 text-h2 font-bold">
            {block.heading}
          </h2>
          {block.intro && <p className="mt-5 text-lead text-ink-700">{block.intro}</p>}
          {block.danach && <Schritte kompakt className="mt-8" ton={block.accent ?? "wasser"} items={block.danach.map((title) => ({ title }))} />}
          <DirektKontakt className="mt-6" />
        </div>
        <div className="relative overflow-hidden rounded-float bg-white p-6 shadow-3 ring-1 ring-fuge sm:p-8 lg:p-10">
          <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1", accent)} />
          <LeistungForm source={/^Wartung/.test(block.thema) ? "wartung" : "leistung"} thema={block.thema} fragen={block.fragen} submit={block.submit} accent={accent} />
        </div>
      </div>
    </section>
  );
}

const QUOTE: Record<Trade, string> = { bad: "border-wasser", heizung: "border-kupfer", haustechnik: "border-[#8fa3b5]" };

/** "Ehrlich gefragt": the objection as a quote on the left, the factual answer and the proof link on the right. Phones: the answers fold out. */
function Einwaende({ block, tone, trade }: { block: B<"einwaende">; tone: Tone; trade: Trade }) {
  const id = useId();
  return (
    <section className={cn("section-y", TONE[tone])} aria-labelledby={id}>
      <div className="container-x">
        <SectionTitle id={id} eyebrow={block.eyebrow ?? "Ehrlich gefragt"} title={block.heading} intro={block.intro} />
        <ul className="rise mt-8 border-t border-fuge lg:mt-12">
          {block.items.map((it) => (
            <li key={it.einwand} className="border-b border-fuge py-5 lg:py-10">
              <KlappZeile
                name={it.einwand}
                className="lg:grid lg:grid-cols-[1fr_1.3fr] lg:gap-20"
                titel={
                  <h3 className={cn("border-l-[3px] pl-5 pr-10 text-lg font-semibold leading-snug [text-wrap:balance] lg:pr-0 lg:text-[1.6rem]", QUOTE[trade])}>„{it.einwand}“</h3>
                }
              >
                <div className="pt-4 text-ink-700 lg:pt-1">
                  <p className="measure">
                    <RichText text={it.antwort} />
                  </p>
                  {it.link && zielOk(it.link.href) && (
                    <p className="mt-3">
                      <Link href={it.link.href} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline decoration-signal decoration-2 underline-offset-4 hover:text-signal">
                        {it.link.label}
                      </Link>
                    </p>
                  )}
                </div>
              </KlappZeile>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
