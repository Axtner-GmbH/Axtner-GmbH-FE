import Link from "next/link";
import type { CSSProperties } from "react";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import type { ImageRef, OpeningHours } from "@/lib/data/types";
import { Split } from "./HeroTypenschild";
import { Zaehler } from "./Zaehler";
import s from "./typenschild.module.css";

/**
 * Homepage hero, "bold editorial": set like a magazine opener.
 * 1. Keyword line, then the promise across the full width, first line left, second line pushed right.
 * 2. A wide panorama strip that opens from the left and drifts with the scroll.
 * 3. A 12-column grid: the text, actions, facts and phone on the left; the four numbers on the right between
 *    hairlines, each rolling in like a meter, with the "Stand" under them.
 * 4. The slow strip of every service as real links.
 * Earlier heroes (HeroTypenschild, HeroVentil, HeroAbend, HeroZwei) stay in this folder.
 */
const line = (i: number) => ({ className: s.line, style: { "--i": i } as CSSProperties });

export function HeroEditorial({
  keyword,
  promise,
  text,
  points,
  primary,
  secondary,
  image,
  numbers,
  note,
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
  numbers: { value: number; unit: string; label: string }[];
  note: string;
  services: { label: string; href: string }[];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  // on large screens the headline is sized by width and height, so the whole banner fits one screen
  const display = "text-[clamp(3rem,0.6rem+8.2vw,10rem)] lg:text-[min(7.2vw,10.5svh)] font-bold leading-[0.9] tracking-[-0.055em]";
  return (
    <div className="bg-keramik text-ink lg:flex lg:h-[calc(100svh-2.75rem)] lg:min-h-[40rem] lg:flex-col">
      {/* 1 the promise */}
      <div className="container-x shrink-0 pt-32 lg:pt-[7.5rem]">
        <h1>
          <span {...line(0)} className={`${s.line} flex items-center gap-3 text-base font-semibold text-ink-700`}>
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
            {keyword}
          </span>
          <span className="sr-only">{` ${promise[0]} ${promise[1]}`}</span>
          <span className={`mt-6 block lg:mt-4 ${display}`}>
            <Split text={promise[0]} offset={0} />
          </span>
          <span className={`block text-schiefer md:text-right ${display}`}>
            <Split text={promise[1]} offset={promise[0].length + 4} />
          </span>
        </h1>
      </div>

      {/* 2 the panorama (left, fills the remaining height on large screens) and the text (right) */}
      <div className="container-x mt-8 grid gap-10 md:mt-10 lg:mt-6 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-10">
        <div className={`${s.pano} relative overflow-hidden rounded-card lg:col-span-8 lg:h-full`}>
          <div className="aspect-[4/3] sm:aspect-[16/7] lg:aspect-auto lg:h-full">
            <div className={`${s.drift} absolute inset-0`}>
              <Img image={image} priority sizes="(min-width: 1024px) 62vw, 100vw" className="h-full w-full" imgClassName="object-[62%_center]" />
            </div>
          </div>
          <p className="absolute bottom-4 left-4 rounded-chip bg-keramik/90 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur-sm md:bottom-6 md:left-6">
            Planung, Einbau, Wartung: alles aus einer Hand
          </p>
        </div>

        <div className="flex flex-col lg:col-span-4 lg:justify-end">
          <p {...line(3)} className={`${s.line} text-lg text-ink-700 md:text-xl md:leading-relaxed lg:text-base xl:text-lg`}>
            {text}
          </p>
          <div {...line(4)} className={`${s.line} mt-8 flex flex-wrap items-center gap-3 lg:mt-6`}>
            <LinkButton href={primary.href}>{primary.label}</LinkButton>
            <LinkButton href={secondary.href} variant="outline">
              {secondary.label}
            </LinkButton>
          </div>
          {/* on large screens the top bar already carries the phone and the opening status */}
          <ul className="mt-8 grid gap-2.5 text-sm font-semibold sm:text-base lg:hidden">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <svg aria-hidden viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-wasser" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 8.5l3.5 3.5 7.5-8" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-fuge pt-5 lg:hidden">
            <a href={phoneHref} className="figure inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tabular-nums underline decoration-transparent underline-offset-4 hover:decoration-ink">
              <Icon name="phone" className="size-5 text-signal" /> {phone}
            </a>
            <OpenStatus hours={hours} className="text-sm font-semibold text-ink-700" />
          </div>
        </div>
      </div>

      {/* 3 the numbers: 2 × 2 on small screens, one row on large screens */}
      <div className="container-x shrink-0 py-12 md:py-16 lg:pb-5 lg:pt-6">
        <dl className="grid grid-cols-2 border-t-2 border-ink lg:grid-cols-4">
          {numbers.map((n, i) => (
            <div
              key={n.label}
              className={`flex flex-col-reverse justify-end gap-3 border-b border-fuge py-6 md:py-8 lg:gap-2 lg:border-b-0 lg:py-4 ${i % 2 === 1 ? "border-l pl-5 md:pl-8" : "pr-5 md:pr-8"} ${i === 2 ? "lg:border-l lg:pl-8" : ""}`}
            >
              <dt className="max-w-[17rem] text-sm text-ink-700 md:text-base lg:text-sm">{n.label}</dt>
              <dd className="flex flex-wrap items-baseline gap-x-2 text-[clamp(3.2rem,1.6rem+4.6vw,6.5rem)] font-bold leading-none tracking-[-0.05em] lg:text-[min(4vw,6.5svh)]">
                <Zaehler value={n.value} />
                <span className="whitespace-nowrap text-[0.3em] font-semibold tracking-normal text-ink-700 [hyphens:none]">{n.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-ink-700 lg:mt-1">{note}</p>
      </div>

      {/* 4 every service */}
      <nav aria-label="Unsere Leistungen" className="group/strip shrink-0 overflow-hidden border-y border-fuge bg-white py-4">
        <div className="flex w-max gap-10 motion-safe:animate-[strip_60s_linear_infinite] group-hover/strip:[animation-play-state:paused] group-focus-within/strip:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:px-5">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className={`flex shrink-0 gap-10 ${copy === 1 ? "motion-reduce:hidden" : ""}`}>
              {services.map((sv) => (
                <li key={sv.href} className="flex items-center gap-10">
                  <Link href={sv.href} tabIndex={copy === 1 ? -1 : undefined} className="whitespace-nowrap text-lg font-semibold underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-signal">
                    {sv.label}
                  </Link>
                  <span aria-hidden className="size-1.5 rotate-45 bg-fuge" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </nav>
    </div>
  );
}
