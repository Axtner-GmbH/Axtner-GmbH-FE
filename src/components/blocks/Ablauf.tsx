"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export type AblaufStep = { title: string; text: string; points: string[]; image: ImageRef };
export type AblaufAccent = "wasser" | "kupfer" | "schiefer";

/** The colour of the trade: water for Bad, copper for Heizung, slate-blue for Haustechnik (HOMEPAGE-STIL). */
const ACCENT: Record<AblaufAccent, { stroke: string; border: string; text: string; bg: string; ring: string; fade: string; label: string }> = {
  wasser: { stroke: "[-webkit-text-stroke:1.5px_var(--color-wasser)]", border: "lg:border-wasser", text: "text-wasser", bg: "bg-wasser", ring: "ring-wasser", fade: "from-wasser", label: "text-wasser" },
  kupfer: { stroke: "[-webkit-text-stroke:1.5px_var(--color-kupfer)]", border: "lg:border-kupfer", text: "text-kupfer", bg: "bg-kupfer", ring: "ring-kupfer", fade: "from-kupfer", label: "text-kupfer" },
  schiefer: { stroke: "[-webkit-text-stroke:1.5px_#8fa3b5]", border: "lg:border-[#8fa3b5]", text: "text-[#8fa3b5]", bg: "bg-[#8fa3b5]", ring: "ring-[#8fa3b5]", fade: "from-[#8fa3b5]", label: "text-schiefer" },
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

const pad = (n: number) => String(n).padStart(2, "0");

function Points({ points, className, check }: { points: string[]; className?: string; check: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {points.map((p) => (
        <li key={p} className="flex items-center gap-2 rounded-full border border-current/20 px-3 py-1.5 text-sm">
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
        className="mx-auto mt-12 flex max-w-[90rem] snap-x snap-mandatory scroll-px-[clamp(1.25rem,4vw,4rem)] gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] pb-4 lg:mt-16 lg:grid lg:snap-none lg:gap-6 lg:overflow-visible lg:pb-0"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s, i) => (
          <li key={s.title} className="group relative w-[78%] shrink-0 snap-start pt-10 sm:w-[46%] lg:w-auto">
            {/* the line with the station */}
            <span aria-hidden className={cn("absolute left-0 right-[-1.25rem] top-[0.6rem] h-[3px] lg:right-[-1.5rem]", i === steps.length - 1 ? cn("bg-gradient-to-r to-transparent", a.fade) : a.bg)} />
            <span aria-hidden className={cn("absolute left-0 top-0 grid size-[1.4rem] place-items-center rounded-full border-[3px] border-kalk ring-2", a.ring, a.bg)} />
            <p className={cn("figure text-sm font-bold", a.label)}>Schritt {pad(i + 1)}</p>
            <div className="mt-4 overflow-hidden rounded-card shadow-2">
              <Img image={s.image} className="aspect-[4/5]" imgClassName="transition-transform duration-700 ease-(--ease-flow) group-hover:scale-105" sizes="(min-width: 1024px) 25vw, 80vw" />
            </div>
            <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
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
 * a large outlined number marks each row. Phones: photo on top, text below.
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
        <ol className="relative mt-14 grid gap-14 lg:mt-20 lg:gap-24">
          <span aria-hidden className={cn("absolute bottom-0 left-1/2 top-0 hidden w-px opacity-40 lg:block", a.bg)} />
          {steps.map((s, i) => (
            <li key={s.title} className="relative grid items-center gap-8 lg:grid-cols-2 lg:gap-24">
              <span aria-hidden className={cn("absolute left-1/2 top-1/2 hidden size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-8 ring-keramik lg:block", a.bg)} />
              <div className={cn("overflow-hidden rounded-card", i % 2 && "lg:order-2")}>
                <Img image={s.image} className="aspect-[4/3]" sizes="(min-width: 1024px) 45vw, 100vw" />
              </div>
              <div className={cn(i % 2 && "lg:order-1 lg:text-right")}>
                <p aria-hidden className={cn("figure text-[clamp(3.5rem,2.5rem+3vw,6rem)] font-bold leading-none text-transparent", a.stroke)}>
                  {pad(i + 1)}
                </p>
                <h3 className="mt-4 text-h3 font-bold lg:text-3xl">
                  <span className="sr-only">Schritt {i + 1}: </span>
                  {s.title}
                </h3>
                <p className={cn("mt-4 max-w-md text-lg text-ink-700", i % 2 && "lg:ml-auto")}>{s.text}</p>
                <Points points={s.points} className={cn("mt-6 text-ink-700", i % 2 && "lg:justify-end")} check={a.text} />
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
 * active step; a line in the colour of the trade shows the progress. Phone/tablet: every step is a card with its own photo.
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

  const total = String(steps.length).padStart(2, "0");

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

        <div className="mt-12 grid gap-6 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-20">
          <ol className="grid gap-6 lg:gap-0">
            {steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                data-index={i}
                className={cn(
                  "overflow-hidden rounded-float bg-keramik/[0.06] ring-1 ring-keramik/10 lg:flex lg:min-h-[78svh] lg:flex-col lg:justify-center lg:rounded-none lg:bg-transparent lg:ring-0",
                  "lg:border-l-2 lg:pl-10 lg:transition-[border-color,opacity] lg:duration-(--duration-short)",
                  active === i ? cn(a.border, "lg:opacity-100") : "lg:border-keramik/15 lg:opacity-45",
                )}
              >
                {/* phone/tablet: every step carries its own photo */}
                <div className="relative lg:hidden">
                  <Img image={s.image} className="aspect-[4/3]" sizes="(min-width: 640px) 90vw, 100vw" />
                  <span className="figure absolute left-4 top-4 rounded-full bg-ink/80 px-3 py-1 text-sm text-keramik backdrop-blur">
                    {String(i + 1).padStart(2, "0")} / {total}
                  </span>
                </div>
                <div className="p-6 sm:p-8 lg:p-0">
                  <p className="figure hidden text-sm text-keramik/60 lg:block">
                    {String(i + 1).padStart(2, "0")} / {total}
                  </p>
                  <h3 className="text-h3 font-bold lg:mt-4 lg:text-[clamp(2.25rem,1.5rem+2vw,3.5rem)] lg:leading-tight">{s.title}</h3>
                  <p className="mt-4 max-w-md text-lg text-keramik/80">{s.text}</p>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2 rounded-full border border-keramik/20 px-3 py-1.5 text-sm text-keramik/90">
                        <svg viewBox="0 0 16 16" aria-hidden className={cn("size-3.5", a.text)}>
                          <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" />
                        </svg>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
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
                  <div className="flex items-end justify-between gap-6">
                    <p className="text-2xl font-bold">{steps[active].title}</p>
                    <p className="figure text-sm text-keramik/75">
                      {String(active + 1).padStart(2, "0")} / {total}
                    </p>
                  </div>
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
