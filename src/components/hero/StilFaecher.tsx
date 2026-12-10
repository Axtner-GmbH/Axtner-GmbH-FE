"use client";

import { useState, type ReactNode } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";

export type Stil = { title: string; text?: string; image: ImageRef };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Badinspiration hero "Das Titelblatt": a dark magazine cover. The page text is the first panel of the fan; next to it
 * the bath styles stand as narrow photo strips with their names set upright. Pointing at, focusing or tapping a strip
 * opens it wide, and the cover's big number follows it. Buttons with aria-pressed (keyboard, screen readers).
 * Below lg: the cover on top, the styles as a swipe row of cards.
 */
export function StilFaecher({ items, cover, label = "Badstile" }: { items: Stil[]; cover: ReactNode; label?: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-2 lg:h-[calc(100svh-4rem)] lg:max-h-[60rem] lg:min-h-[40rem] lg:flex-row lg:p-2">
      {/* the cover */}
      <div className="relative flex shrink-0 flex-col justify-end overflow-hidden px-[var(--gutter,1.25rem)] pb-8 pt-8 lg:w-[38%] lg:rounded-card lg:bg-[#12100c] lg:p-10 xl:p-12">
        <span
          aria-hidden
          className="figure pointer-events-none absolute -right-2 -top-6 hidden select-none text-[clamp(8rem,4rem+10vw,15rem)] font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.22)] lg:block"
        >
          {pad(active + 1)}
        </span>
        <p aria-hidden className="absolute left-10 top-10 hidden text-xs font-bold uppercase tracking-[0.16em] text-keramik/60 lg:block xl:left-12 xl:top-12">
          {pad(active + 1)} / {pad(items.length)} · {items[active]?.title}
        </p>
        <div className="relative">{cover}</div>
      </div>

      {/* lg and up: the fan */}
      <div role="group" aria-label={label} className="hidden min-w-0 flex-1 gap-2 lg:flex">
        {items.map((it, i) => {
          const on = i === active;
          return (
            <button
              key={it.title}
              type="button"
              aria-pressed={on}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={cn(
                "group relative min-w-0 overflow-hidden rounded-card text-left text-keramik transition-[flex-grow] duration-(--duration-long) ease-(--ease-flow) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                on ? "grow-[7]" : "grow",
              )}
              style={{ flexBasis: 0 }}
            >
              <Img
                image={{ ...it.image, alt: "" }}
                priority={i < 2}
                sizes="(min-width: 1024px) 45vw, 80vw"
                className="absolute inset-0"
                imgClassName={cn("transition-[transform,filter] duration-(--duration-scene) ease-(--ease-flow)", on ? "scale-100" : "scale-110 brightness-75")}
              />
              <span aria-hidden className={cn("absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent transition-opacity duration-(--duration-medium)", on ? "opacity-100" : "opacity-80")} />
              {/* closed: number and upright name */}
              <span
                aria-hidden
                className={cn(
                  "absolute bottom-5 left-1/2 -translate-x-1/2 rotate-180 whitespace-nowrap text-lg font-bold [writing-mode:vertical-rl] transition-opacity duration-(--duration-short)",
                  on ? "opacity-0" : "opacity-100",
                )}
              >
                <span className="figure mb-3 text-sm text-keramik/70">{pad(i + 1)}</span>
                {it.title}
              </span>
              {/* open: name and line */}
              <span className={cn("absolute inset-x-0 bottom-0 p-6 transition-[opacity,transform] duration-(--duration-medium) ease-(--ease-settle) md:p-8", on ? "translate-y-0 opacity-100 delay-200" : "translate-y-4 opacity-0")}>
                <span className="mb-3 block h-0.5 w-8 bg-signal" />
                <span className="block text-h3 font-bold">{it.title}</span>
                {it.text && <span className="mt-2 block max-w-md text-keramik/90">{it.text}</span>}
              </span>
              <span className="sr-only">{on ? "" : `${it.title} ansehen`}</span>
            </button>
          );
        })}
      </div>

      {/* below lg: swipe row */}
      <ul aria-label={label} className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter,1.25rem)] pb-12 lg:hidden">
        {items.map((it, i) => (
          <li key={it.title} className="relative w-[78vw] max-w-[22rem] shrink-0 snap-start overflow-hidden rounded-card text-keramik">
            <Img image={{ ...it.image, alt: "" }} priority={i === 0} sizes="80vw" className="aspect-[4/5]" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-5">
              <span className="figure block text-xs text-keramik/70">
                {pad(i + 1)} / {pad(items.length)}
              </span>
              <span className="block text-xl font-bold">{it.title}</span>
              {it.text && <span className="mt-1 block text-sm text-keramik/90">{it.text}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
