"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";
import { Marke, Rohr } from "./Schritte";

export type AblaufStep = { title: string; text: string; points: string[]; image: ImageRef };
export type AblaufAccent = "wasser" | "kupfer" | "schiefer";

/** The colour of the trade: water for Bad, copper for Heizung, slate-blue for Haustechnik (HOMEPAGE-STIL). */
const ACCENT: Record<AblaufAccent, { border: string; text: string; bg: string; fade: string }> = {
  wasser: { border: "lg:border-wasser", text: "text-wasser", bg: "bg-wasser", fade: "from-wasser" },
  kupfer: { border: "lg:border-kupfer", text: "text-kupfer", bg: "bg-kupfer", fade: "from-kupfer" },
  schiefer: { border: "lg:border-[#8fa3b5]", text: "text-[#8fa3b5]", bg: "bg-[#8fa3b5]", fade: "from-[#8fa3b5]" },
};

type Props = { eyebrow: string; heading: string; intro: string; steps: AblaufStep[]; accent?: AblaufAccent };
export type AblaufLayout = "buehne" | "zeitleiste" | "wechsel";

/** Each trade tells its process in its own way: Bad on a dark stage, Heizung as a timeline, Haustechnik in alternating rows. */
const DEFAULT_LAYOUT: Record<AblaufAccent, AblaufLayout> = { wasser: "buehne", kupfer: "zeitleiste", schiefer: "wechsel" };

/** Process as a photo story ("So entsteht Ihr Bad", "So kommt Ihre neue Heizung ins Haus", …). */
export function Ablauf({ layout, ...props }: Props & { layout?: AblaufLayout }) {
  const l = layout ?? DEFAULT_LAYOUT[props.accent ?? "wasser"];
  if (l === "zeitleiste") return <Zeitleiste {...props} />;
  if (l === "wechsel") return <Wechsel {...props} />;
  return <Buehne {...props} />;
}

/** Phones: the photo is a small picture beside the text, the pipe with the numbered joint runs down on the left. */
const KLEIN = "max-lg:float-right max-lg:mb-2 max-lg:ml-4 max-lg:w-24 max-lg:rounded-chip sm:max-lg:w-40";

/** Plain ticks on phones, chips from lg. */
function Points({ points, className, check }: { points: string[]; className?: string; check: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 lg:gap-2", className)}>
      {points.map((p) => (
        <li key={p} className="flex items-center gap-2 text-sm lg:rounded-full lg:border lg:border-current/20 lg:px-3 lg:py-1.5">
          <svg viewBox="0 0 16 16" aria-hidden className={cn("size-3.5", check)}>
            <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
          {p}
        </li>
      ))}
    </ul>
  );
}

/*
 * Heizung "Zeitleiste": light section, a copper line with numbered stations runs across the top and the steps hang
 * below it as tall photo cards. Phones and tablets: the same row as a swipe strip (scroll-snap).
 */
function Zeitleiste({ eyebrow, heading, intro, steps, accent = "kupfer" }: Props) {
  const a = ACCENT[accent];
  const titleId = useId();
  return (
    <section className="section-y overflow-hidden bg-kalk text-ink" aria-labelledby={titleId}>
      <div className="container-x">
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 id={titleId} className="mt-4 text-h2 font-bold">
            {heading}
          </h2>
          <p className="mt-5 text-lead text-ink-700">{intro}</p>
        </div>
      </div>
      <ol
        className="mx-auto mt-8 flex max-w-[90rem] snap-x snap-mandatory scroll-px-[clamp(1.25rem,4vw,4rem)] gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] pb-4 lg:mt-16 lg:grid lg:snap-none lg:gap-6 lg:overflow-visible lg:pb-0"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s, i) => (
          <li key={s.title} className="group relative w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
            {/* the line with the station */}
            <span aria-hidden className={cn("absolute left-9 right-[-1.25rem] top-[1.0625rem] h-[2px] lg:right-[-1.5rem]", i === steps.length - 1 ? cn("bg-gradient-to-r to-transparent", a.fade) : a.bg)} />
            <Marke nr={i + 1} ton={accent} />
            <div className="mt-5 overflow-hidden rounded-card shadow-2">
              <Img image={s.image} className="aspect-[4/3] lg:aspect-[4/5]" imgClassName="transition-transform duration-700 ease-(--ease-flow) group-hover:scale-105" sizes="(min-width: 1024px) 25vw, 80vw" />
            </div>
            <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
            <p className="mt-3 text-ink-700">{s.text}</p>
            <Points points={s.points} className="mt-5 text-ink-700" check={a.text} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/*
 * Haustechnik "Wechsel": photo and text change sides from row to row, held together by a thin slate line;
 * the numbered joint sits on the line. Phones: compact rows with a small photo.
 */
function Wechsel({ eyebrow, heading, intro, steps, accent = "schiefer" }: Props) {
  const a = ACCENT[accent];
  const titleId = useId();
  return (
    <section className="section-y bg-keramik text-ink" aria-labelledby={titleId}>
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id={titleId} className="mt-4 text-h2 font-bold">
              {heading}
            </h2>
          </div>
          <p className="max-w-xl text-lead text-ink-700">{intro}</p>
        </div>
        <ol className="relative mt-10 grid lg:mt-20 lg:gap-24">
          <span aria-hidden className={cn("absolute bottom-0 left-1/2 top-0 hidden w-px opacity-40 lg:block", a.bg)} />
          {steps.map((s, i) => (
            <li key={s.title} className="relative pl-[3.25rem] max-lg:pb-8 max-lg:last:pb-0 lg:grid lg:grid-cols-2 lg:items-center lg:gap-24 lg:pl-0">
              {i < steps.length - 1 && <Rohr ton={accent} className="lg:hidden" />}
              <Marke nr={i + 1} ton={accent} className="absolute left-0 top-0 lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2" />
              <div className={cn("overflow-hidden rounded-card", KLEIN, i % 2 && "lg:order-2")}>
                <Img image={s.image} className="aspect-square lg:aspect-[4/3]" sizes="(min-width: 1024px) 45vw, 10rem" />
              </div>
              <div className={cn(i % 2 && "lg:order-1 lg:text-right")}>
                <h3 className="pt-1 text-xl font-bold lg:pt-0 lg:text-3xl">{s.title}</h3>
                <p className={cn("mt-2 max-w-md text-ink-700 lg:mt-4 lg:text-lg", i % 2 && "lg:ml-auto")}>{s.text}</p>
                <Points points={s.points} className={cn("mt-3 text-ink-700 lg:mt-6", i % 2 && "lg:justify-end")} check={a.text} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/*
 * Bad "Bühne": dark stage.
 * Desktop (lg): steps scroll on the left, the photo column on the right stays sticky and crossfades to the
 * active step; a line in the colour of the trade shows the progress. Phone/tablet: compact rows on the pipe, each with a small photo.
 * Without JS (or before hydration) step 1 is active, and every step still has its photo on small screens.
 */
function Buehne({ eyebrow, heading, intro, steps, accent = "wasser" }: Props) {
  const a = ACCENT[accent];
  const [active, setActive] = useState(0);
  const titleId = useId();
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      // a step counts as active while it crosses the middle band of the viewport
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="section-y bg-ink text-keramik" aria-labelledby={titleId}>
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-20">
          <div>
            <Eyebrow light>{eyebrow}</Eyebrow>
            <h2 id={titleId} className="mt-4 text-h2 font-bold">
              {heading}
            </h2>
          </div>
          <p className="max-w-xl text-lead text-keramik/75">{intro}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
          <ol className="grid">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className={cn(
                  "relative pl-[3.25rem] max-lg:pb-8 max-lg:last:pb-0 lg:flex lg:min-h-[78svh] lg:flex-col lg:justify-center",
                  "lg:border-l-2 lg:pl-10 lg:transition-[border-color,opacity] lg:duration-(--duration-short)",
                  active === i ? cn(a.border, "lg:opacity-100") : "lg:border-keramik/15 lg:opacity-45",
                )}
              >
                {i < steps.length - 1 && <Rohr ton={accent} className="lg:hidden" />}
                <Marke nr={i + 1} ton={accent} dunkel className="absolute left-0 top-0 lg:static" />
                {/* phone/tablet: every step carries its own photo */}
                <div className={cn("overflow-hidden lg:hidden", KLEIN)}>
                  <Img image={s.image} className="aspect-square" sizes="10rem" />
                </div>
                <h3 className="pt-1 text-xl font-bold lg:mt-4 lg:pt-0 lg:text-[clamp(2.25rem,1.5rem+2vw,3.5rem)] lg:leading-tight">{s.title}</h3>
                <p className="mt-2 max-w-md text-keramik/80 lg:mt-4 lg:text-lg">{s.text}</p>
                <Points points={s.points} className="mt-3 text-keramik/90 lg:mt-6" check={a.text} />
              </li>
            ))}
          </ol>

          {/* desktop: sticky photo stage */}
          <div aria-hidden className="hidden lg:block">
            <div className="sticky top-24 h-[calc(100svh-8rem)] max-h-[52rem]">
              <div className="relative size-full overflow-hidden rounded-float">
                {steps.map((s, i) => (
                  <Img
                    key={s.title}
                    image={s.image}
                    sizes="50vw"
                    className={cn(
                      "absolute inset-0 transition-[opacity,scale] duration-700 ease-(--ease-flow)",
                      active === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0",
                    )}
                  />
                ))}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent p-8 pt-24">
                  <p className="text-2xl font-bold">{steps[active].title}</p>
                  <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
                    {steps.map((s, i) => (
                      <span key={s.title} className={cn("h-1 rounded-full transition-colors duration-500", i <= active ? a.bg : "bg-keramik/25")} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
