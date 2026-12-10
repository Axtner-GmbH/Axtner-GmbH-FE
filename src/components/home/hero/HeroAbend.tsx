import Link from "next/link";
import type { CSSProperties } from "react";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import type { ImageRef, OpeningHours } from "@/lib/data/types";
import type { HeroEinstieg } from "./HeroZwei";
import s from "./abend.module.css";

/**
 * Homepage hero "Abend": one real-looking evening bathroom (stone, freestanding tub, warm niche light), full bleed.
 * The text sits in the dark left half of the photo; on load the room "switches on" (a veil lifts, the photo settles),
 * then the lines rise one after the other. At the bottom a quiet strip: phone with live opening status, and the two
 * ways in (Bad, Heizung) as plain links. The earlier hero (HeroZwei, tiled wall + 3D washbasin) stays available.
 */
export function HeroAbend({
  image,
  label,
  h1,
  text,
  primary,
  secondary,
  einstiege,
  phone,
  phoneHref,
  hours,
}: {
  image: ImageRef;
  label: string;
  h1: string;
  text: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  einstiege: HeroEinstieg[];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  const line = (i: number) => ({ className: s.line, style: { "--i": i } as CSSProperties });

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-keramik">
      {/* the room */}
      <div className="absolute inset-0 -z-20">
        <div className={`${s.photo} absolute inset-0`}>
          <Img image={image} priority sizes="100vw" className="h-full w-full bg-ink" imgClassName="object-[68%_center] lg:object-center" />
        </div>
      </div>
      {/* legibility: the left half and the bottom edge get darker (the photo is already dark there), phones get more */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/45 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/70 lg:via-ink/25 lg:to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-linear-to-t from-ink/80 to-transparent" />
      <div aria-hidden className={`${s.veil} pointer-events-none absolute inset-0 -z-10 bg-ink`} />

      {/* the message */}
      <div className="container-x flex flex-1 items-center pb-10 pt-32 lg:pt-36">
        <div className="max-w-2xl">
          <p {...line(0)} className={`${s.line} flex items-center gap-3 text-sm font-semibold text-keramik/80`}>
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
            {label}
          </p>
          <p aria-hidden {...line(1)} className={`${s.line} mt-6 text-[clamp(2.6rem,1.4rem+4.2vw,5.5rem)] font-bold leading-[0.98] tracking-[-0.035em]`}>
            Ein Bad zum Ankommen.
          </p>
          <p aria-hidden {...line(2)} className={`${s.line} mt-2 text-[clamp(1.6rem,1rem+2.2vw,3rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-keramik/75`}>
            Eine Heizung, die einfach läuft.
          </p>
          <h1 {...line(3)} className={`${s.line} mt-8 max-w-xl text-base font-semibold leading-snug text-keramik/90 md:text-lg`}>
            {h1}
          </h1>
          <p {...line(4)} className={`${s.line} mt-3 max-w-lg text-keramik/75`}>
            {text}
          </p>
          <div {...line(5)} className={`${s.line} mt-8 flex flex-wrap items-center gap-3`}>
            <LinkButton href={primary.href}>{primary.label}</LinkButton>
            <LinkButton href={secondary.href} variant="outline-light">
              {secondary.label}
            </LinkButton>
          </div>
        </div>
      </div>

      {/* the strip: phone and the two ways in */}
      <div {...line(6)} className={`${s.line} border-t border-keramik/20`}>
        <div className="container-x grid gap-px py-5 sm:grid-cols-3 sm:gap-8 sm:py-6">
          <div className="py-2 sm:py-0">
            <a href={phoneHref} className="figure inline-flex min-h-11 items-center gap-3 text-lg font-semibold tabular-nums underline decoration-transparent underline-offset-4 hover:decoration-keramik">
              <Icon name="phone" className="size-5 text-signal" /> {phone}
            </a>
            <OpenStatus hours={hours} className="text-sm font-semibold text-keramik/80" />
          </div>
          {einstiege.map((e) => (
            <Link key={e.id} href={e.primary.href} className="group flex items-center justify-between gap-4 border-t border-keramik/15 py-3 sm:border-l sm:border-t-0 sm:py-0 sm:pl-8">
              <span>
                <span className="block text-sm text-keramik/70">{e.title}</span>
                <span className="mt-0.5 block font-semibold underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-(--duration-short) group-hover:decoration-keramik">
                  {e.primary.label}
                </span>
              </span>
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border border-keramik/40 transition-[transform,background-color,color] duration-(--duration-medium) ease-(--ease-settle) group-hover:translate-x-1 group-hover:bg-keramik group-hover:text-ink motion-reduce:transition-none">
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M1 8h13M9 3l5 5-5 5" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
