import Link from "next/link";
import type { CSSProperties } from "react";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import { HeroLavabo } from "./HeroLavabo";
import type { ImageRef, OpeningHours } from "@/lib/data/types";
import s from "./bad.module.css";

/** wall tiles, laid as a diagonal wave from the top left to the bottom right: a tile's delay is (column + row) × STEP.
    The grid has 24 columns (12 on phones), so each tile gets a delay for both layouts: --d (24 columns) and --m (12 columns),
    in ms. Rows below the visible wall share the last visible row's delay. */
const COUNT = 720;
const STEP = 30;
const tileDelay = (i: number, cols: number, rows: number) => ((i % cols) + Math.min(Math.floor(i / cols), rows - 1)) * STEP;
const TILES = Array.from({ length: COUNT }, (_, i) => ({ d: tileDelay(i, 24, 16), m: tileDelay(i, 12, 26) }));
/** the content appears once the wave has reached the bottom right corner */
const AFTER = (24 - 1 + 16 - 1) * STEP + 400;

export type HeroEinstieg = {
  id: "bad" | "heizung";
  label: string;
  title: string;
  text: string;
  image: ImageRef;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

/**
 * Homepage hero set in a bathroom (drawn in CSS, see bad.module.css): tiled wall, stone floor, daylight from the left. Left the message
 * ("Ihr neues BAD und Ihre HEIZUNG"), the H1 and the phone; in the middle a 3D washbasin (WebGL, turns slowly); right two tilted photo prints, bath and heating, which are the two entry
 * points. Red only as an accent.
 */
export function HeroZwei({
  h1,
  label,
  einstiege,
  phone,
  phoneHref,
  hours,
}: {
  h1: string;
  label: string;
  einstiege: HeroEinstieg[];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  return (
    <div className="relative isolate min-h-svh overflow-hidden">
      {/* backdrop: a tiled bathroom wall, daylight from the left, a stone tile floor in perspective */}
      <div aria-hidden className={`${s.wall} absolute inset-0 -z-30 overflow-hidden`}>
        <div className={s.tiles}>
          {TILES.map((tl, i) => (
            <span key={i} className={s.tile} style={{ "--d": tl.d, "--m": tl.m } as CSSProperties} />
          ))}
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-20 h-[20%] overflow-hidden border-t-4 border-[#e9e2d7]">
        <div className={`${s.floor} absolute -inset-x-1/2 top-0 h-[400%]`} />
        <div className="absolute inset-0 bg-linear-to-b from-[#6b5235]/20 to-transparent" />
      </div>
      <div aria-hidden className={`${s.light} absolute inset-0 -z-10`} />

      <div className="container-x grid min-h-svh items-center gap-10 pb-12 pt-36 text-ink lg:grid-cols-[1.1fr_0.85fr_0.85fr] lg:gap-8 lg:pb-[6svh] lg:pt-40">
        {/* message */}
        <div className={`${s.enter} relative z-10`} style={{ "--e": AFTER } as CSSProperties}>
          <p className="label flex items-center gap-3 text-schiefer">
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
            {label}
          </p>
          <p aria-hidden className="mt-4 leading-none">
            <span className="block font-serif text-[clamp(2.4rem,1.4rem+3vw,4.25rem)] italic">Ihr neues</span>
            <span className="-mt-1 block text-[clamp(5.5rem,2rem+11vw,11.5rem)] font-bold uppercase leading-[0.82] tracking-[-0.05em]">
              Bad
            </span>
            <span className="mt-4 inline-block bg-ink px-4 py-2 text-[clamp(1.35rem,0.9rem+1.5vw,2.25rem)] uppercase tracking-[0.04em] text-keramik">
              und Ihre <b className="font-bold">Heizung</b>
            </span>
          </p>
          <h1 className="mt-6 max-w-md text-base font-semibold leading-snug text-ink/85 md:text-lg">{h1}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
            <a href={phoneHref} className="figure inline-flex min-h-11 items-center gap-3 text-lg font-semibold tracking-[0.22em] tabular-nums underline decoration-transparent underline-offset-4 hover:decoration-ink">
              <Icon name="phone" className="size-5 text-signal" /> {phone}
            </a>
            <OpenStatus hours={hours} className="text-sm font-semibold" />
          </div>
        </div>

        {/* 3D washbasin: sways gently, can be turned by dragging */}
        <div aria-hidden className={`${s.enter} relative z-20 hidden justify-center self-end sm:flex`} style={{ "--e": AFTER + 300 } as CSSProperties}>
          <HeroLavabo />
        </div>

        {/* two photo prints: the entry points */}
        <div className={`${s.enter} relative z-10 grid grid-cols-2 gap-4 lg:block lg:pl-4`} style={{ "--e": AFTER + 600 } as CSSProperties}>
          {einstiege.map((e, i) => (
            <Link
              key={e.id}
              href={e.primary.href}
              className={`group relative block bg-white p-2.5 pb-3 text-ink shadow-3 transition-transform duration-(--duration-medium) ease-(--ease-spring) hover:z-10 hover:rotate-0 hover:scale-[1.04] focus-visible:z-10 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink motion-reduce:transition-none sm:p-3.5 sm:pb-4 lg:w-[19rem] ${
                i === 0 ? "rotate-[4deg] lg:ml-auto" : "-rotate-[3deg] lg:-mt-6"
              }`}
            >
              <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-[-4deg] bg-kalk/90 shadow-1" />
              <Img image={e.image} sizes="(min-width: 1024px) 19rem, 45vw" className="aspect-[4/3] bg-kalk" />
              <span className="mt-3 block font-serif text-xl italic leading-tight sm:text-2xl">{e.title}</span>
              <span className="mt-1 flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.12em] text-signal-700 sm:text-sm">
                {e.primary.label}
                <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0 transition-transform duration-(--duration-short) group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
