import Link from "next/link";
import type { CSSProperties } from "react";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import type { ImageRef, OpeningHours } from "@/lib/data/types";
import { HeroBuehne } from "./HeroBuehne";
import { Zaehler } from "./Zaehler";
import s from "./typenschild.module.css";

/**
 * Homepage hero "Typenschild".
 * Left: who we are and what we do (keyword line + a two-line promise in one H1), a short text, two actions,
 * three facts and the phone. Right: a tall photo with Axtner's "rating plate" screwed on, like the plate on a
 * boiler or heat pump, listing the company's data. At the bottom a slow strip with every service as a real link.
 * The numbers band (ZahlenBand) follows directly under the hero.
 */
export type Typenschild = { label: string; value: string }[];

/** a promise line split into words (kept whole for natural line breaks) and letters (each rises on its own) */
export function Split({ text, offset }: { text: string; offset: number }) {
  let c = offset;
  return (
    <span aria-hidden>
      {text.split(" ").map((w, i, all) => (
        <span key={i}>
          <span className={s.word}>
            {Array.from(w).map((ch, j) => (
              <span
                key={j}
                className={s.char}
                style={{ "--c": c++ } as CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
          {i < all.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

const line = (i: number) => ({
  className: s.line,
  style: { "--i": i } as CSSProperties,
});

export function HeroTypenschild({
  keyword,
  promise,
  text,
  points,
  primary,
  secondary,
  image,
  plate,
  services,
  phone,
  phoneHref,
  hours,
}: {
  keyword: string;
  promise: [string, string];
  text: string;
  points: string[];
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  image: ImageRef;
  plate: Typenschild;
  services: { label: string; href: string }[];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  return (
    <HeroBuehne className="relative isolate overflow-hidden bg-keramik text-ink">
      <div className="container-x grid items-center gap-14 pb-14 pt-32 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-12 lg:pt-36">
        {/* who we are, what we do */}
        <div>
          <h1>
            <span
              {...line(0)}
              className={`${s.line} flex items-center gap-3 text-base font-semibold text-ink-700`}
            >
              <span aria-hidden className="h-0.5 w-8 bg-signal" />
              {keyword}
            </span>
            <span className="sr-only">{` ${promise[0]} ${promise[1]}`}</span>
            <span className="mt-6 block text-[clamp(2.6rem,1.2rem+4.4vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.04em]">
              <Split text={promise[0]} offset={0} />
            </span>
            <span className="block text-[clamp(2.6rem,1.2rem+4.4vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.04em] text-schiefer">
              <Split text={promise[1]} offset={promise[0].length + 4} />
            </span>
          </h1>
          <p
            {...line(3)}
            className={`${s.line} mt-7 max-w-xl text-lg text-ink-700`}
          >
            {text}
          </p>
          <div
            {...line(4)}
            className={`${s.line} mt-8 flex flex-wrap items-center gap-3`}
          >
            <LinkButton href={primary.href}>{primary.label}</LinkButton>
            <LinkButton href={secondary.href} variant="outline">
              {secondary.label}
            </LinkButton>
          </div>
          <ul
            {...line(5)}
            className={`${s.line} mt-8 grid gap-2.5 text-sm font-semibold text-ink sm:text-base`}
          >
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className="mt-1 size-4 shrink-0 text-wasser"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 8.5l3.5 3.5 7.5-8" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
          <div
            {...line(6)}
            className={`${s.line} mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-fuge pt-5`}
          >
            <a
              href={phoneHref}
              className="figure inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tabular-nums underline decoration-transparent underline-offset-4 hover:decoration-ink"
            >
              <Icon name="phone" className="size-5 text-signal" /> {phone}
            </a>
            <OpenStatus
              hours={hours}
              className="text-sm font-semibold text-ink-700"
            />
          </div>
        </div>

        {/* the photo with the rating plate */}
        <div className="relative lg:pl-6">
          <div className={s.sink}>
            <div
              className={`${s.photo} relative overflow-hidden rounded-float`}
            >
              <div className={s.view}>
                <Img
                  image={image}
                  priority
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="aspect-[4/3] lg:aspect-[4/5]"
                  imgClassName="object-[70%_center]"
                />
              </div>
              <div aria-hidden className={s.glow} />
            </div>
          </div>
          <div
            className={`${s.lift} relative z-10 -mt-16 ml-4 mr-auto w-[min(23rem,calc(100%-2rem))] lg:absolute lg:-left-10 lg:bottom-10 lg:m-0`}
          >
            <div className={s.plate}>
              <div
                className={`${s.tilt} ${s.metal} relative rounded-card border border-ink/15 p-5 shadow-3`}
              >
                <span aria-hidden className={s.sheen} />
                {(["tl", "tr", "bl", "br"] as const).map((c, i) => (
                  <span
                    key={c}
                    aria-hidden
                    className={`${s.screw} absolute ${c[0] === "t" ? "top-2" : "bottom-2"} ${c[1] === "l" ? "left-2" : "right-2"}`}
                    style={
                      { "--r": `${[35, -20, 80, 10][i]}deg` } as CSSProperties
                    }
                  />
                ))}
                <div className="rounded-chip border border-ink/25 px-4 py-3">
                  <p className="flex items-baseline justify-between gap-4 border-b border-ink/25 pb-2">
                    <span className="text-lg font-extrabold tracking-[-0.03em]">
                      AXTNER<span className="text-signal">.</span>
                    </span>
                    <span className="text-xs font-semibold text-ink-700">
                      Typenschild
                    </span>
                  </p>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                    {plate.map((r) => (
                      <div key={r.label} className="contents">
                        <dt className="text-ink-700">{r.label}</dt>
                        <dd className="font-semibold tabular-nums">
                          {r.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* every service, as a slow strip of real links (pauses on hover and focus; wraps when motion is reduced) */}
      <nav
        aria-label="Unsere Leistungen"
        className="group/strip border-y border-fuge bg-white py-4"
      >
        <div className="flex w-max gap-10 motion-safe:animate-[strip_60s_linear_infinite] group-hover/strip:[animation-play-state:paused] group-focus-within/strip:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:px-5">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              aria-hidden={copy === 1}
              className={`flex shrink-0 gap-10 ${copy === 1 ? "motion-reduce:hidden" : ""}`}
            >
              {services.map((sv) => (
                <li key={sv.href} className="flex items-center gap-10">
                  <Link
                    href={sv.href}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="whitespace-nowrap text-lg font-semibold underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-signal"
                  >
                    {sv.label}
                  </Link>
                  <span aria-hidden className="size-1.5 rotate-45 bg-fuge" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </nav>
    </HeroBuehne>
  );
}

/** Numbers band under the hero: only figures Axtner can stand behind, each with what it means, and the "Stand". */
export function ZahlenBand({
  lead,
  items,
  note,
}: {
  lead: string;
  items: { value: number; unit?: string; label: string }[];
  note: string;
}) {
  return (
    <section
      aria-labelledby="zahlen-titel"
      className="bg-keramik py-16 md:py-20"
    >
      <div className="container-x">
        <h2
          id="zahlen-titel"
          className="max-w-2xl text-2xl font-bold leading-tight md:text-3xl"
        >
          {lead}
        </h2>
        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-card bg-fuge ring-1 ring-fuge lg:grid-cols-4">
          {items.map((it) => (
            <div
              key={it.label}
              className="flex flex-col-reverse justify-end gap-3 bg-keramik p-6 md:p-8"
            >
              <dt className="max-w-[16rem] text-sm text-ink-700 md:text-base">
                {it.label}
              </dt>
              <dd className="flex items-baseline gap-2 text-[clamp(3rem,1.8rem+4vw,5.5rem)] font-bold leading-none tracking-[-0.04em]">
                <Zaehler value={it.value} />
                {it.unit && (
                  <span className="whitespace-nowrap text-[0.3em] font-semibold tracking-normal text-ink-700 [hyphens:none]">
                    {it.unit}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-ink-700">{note}</p>
      </div>
    </section>
  );
}
