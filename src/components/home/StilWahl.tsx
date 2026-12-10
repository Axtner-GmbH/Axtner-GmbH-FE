"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import type { ImageRef } from "@/lib/data/types";
import { cn } from "@/lib/utils";

type Stil = { title: string; text?: string; image: ImageRef; merkmale?: string[]; views?: ImageRef[] };

/** Where a photo stands in the stack, counted from the chosen one: 0 = front, 1 and 2 = behind it, last = just left the front. */
const PLACE = [
  "z-30 opacity-100 [transform:translate3d(0,0,0)_rotateY(0deg)]",
  "z-20 opacity-80 [transform:translate3d(var(--step),0,-140px)_rotateY(-16deg)]",
  "z-10 opacity-50 [transform:translate3d(calc(var(--step)*1.9),0,-280px)_rotateY(-22deg)]",
  "z-0 opacity-0 [transform:translate3d(calc(var(--step)*-1.6),0,-120px)_rotateY(20deg)] pointer-events-none",
];

/**
 * Home › Badstile: the styles are a list to choose from (tabs), the photos stand as a stack in space.
 * Choosing a style brings its photo to the front; the stack leans slightly towards the pointer.
 * Real photos only. With reduced motion the photo changes without movement and nothing leans.
 */
export function StilWahl({ items, planHref, planLabel, allHref, allLabel, children }: { items: Stil[]; planHref: string; planLabel: string; allHref: string; allLabel: string; children: ReactNode }) {
  const id = useId();
  const [active, setActiveRaw] = useState(0);
  /** which photo of the chosen style is in front: 0 = the main photo, then the further views */
  const [view, setView] = useState(0);
  const setActive = (i: number) => {
    setActiveRaw(i);
    setView(0);
  };
  const stack = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = items.length;
  const current = items[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  // lean towards the pointer (mouse only); written straight to CSS variables, no re-render
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = stack.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    el.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2)}deg`);
  };
  const onLeave = () => {
    stack.current?.style.setProperty("--ry", "0deg");
    stack.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div className="container-x grid gap-x-16 gap-y-10 lg:grid-cols-[0.82fr_1.3fr] lg:items-center">
      <div>
        {children}

        <div role="tablist" aria-label="Badstile" aria-orientation="vertical" className="mt-8 grid gap-2">
          {items.map((it, i) => {
            const on = i === active;
            return (
              <button
                key={it.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={cn(
                  "group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-3 rounded-card border px-4 py-3 text-left transition-colors duration-(--duration-short) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal sm:px-5 sm:py-4",
                  on ? "border-ink bg-ink text-keramik shadow-2" : "border-ink/15 bg-white text-ink hover:border-ink",
                )}
              >
                <span aria-hidden className={cn("figure text-xl tabular-nums", on ? "text-signal" : "text-schiefer")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-lg font-bold leading-snug">{it.title}</span>
                  {it.text && <span className={cn("mt-0.5 block text-sm", on ? "text-keramik/85" : "text-ink-700")}>{it.text}</span>}
                </span>
                <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className={cn("size-5 transition-transform duration-(--duration-short)", on ? "translate-x-0 text-signal" : "-translate-x-1 text-ink/30 group-hover:translate-x-0 group-hover:text-ink")}>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <LinkButton href={planHref}>
            {planLabel}
            <span className="sr-only">: {current?.title}</span>
          </LinkButton>
          <LinkButton href={allHref} variant="outline">
            {allLabel}
          </LinkButton>
        </div>
      </div>

      {/* The stack: real photos standing behind each other in space */}
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative h-[28rem] [--step:7%] [perspective:1600px] sm:h-[36rem] sm:[--step:12%] lg:h-[44rem] lg:max-h-[84svh]"
      >
        <div
          ref={stack}
          className="relative h-full [transform-style:preserve-3d] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] transition-transform duration-300 ease-out motion-reduce:[transform:none] motion-reduce:transition-none"
        >
          {items.map((it, i) => {
            const d = (i - active + n) % n;
            const front = d === 0;
            const photos = [it.image, ...(it.views ?? [])];
            const shown = front ? (photos[view] ?? it.image) : it.image;
            return (
              <button
                key={it.title}
                type="button"
                tabIndex={-1}
                aria-hidden={!front}
                onClick={() => setActive(i)}
                className={cn(
                  "absolute left-0 top-0 block aspect-[4/5] h-full max-w-[88%] origin-left overflow-hidden rounded-card bg-ink shadow-3 transition-[transform,opacity] duration-(--duration-scene) ease-(--ease-settle) motion-reduce:transition-none sm:max-w-none",
                  PLACE[Math.min(d, 2) === d ? d : d === n - 1 ? 3 : 2],
                  front ? "cursor-default" : "cursor-pointer",
                )}
              >
                <Img image={front ? shown : { ...shown, alt: "" }} sizes="(min-width: 1024px) 40rem, 88vw" className="h-full w-full" />
                <span aria-hidden className={cn("absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-transparent p-5 pt-24 text-left sm:p-7 sm:pt-28 text-keramik transition-opacity duration-(--duration-medium)", front ? "opacity-100" : "opacity-0")}>
                  <span className="block text-2xl font-bold leading-tight sm:text-3xl">{it.title}</span>
                  {it.merkmale && (
                    <span className="mt-3 flex flex-wrap gap-2">
                      {it.merkmale.map((m) => (
                        <span key={m} className="rounded-chip border border-keramik/40 bg-ink/55 px-2.5 py-1 text-sm font-semibold backdrop-blur-sm">
                          {m}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        {current && (current.views?.length ?? 0) > 0 && (
          <div role="group" aria-label={`Weitere Ansichten: ${current.title}`} className="absolute right-0 top-0 z-40 grid gap-2">
            {[current.image, ...(current.views ?? [])].map((ph, i) => (
              <button
                key={ph.src}
                type="button"
                aria-pressed={i === view}
                aria-label={`Ansicht ${i + 1}: ${ph.alt}`}
                onClick={() => setView(i)}
                className={cn("size-16 overflow-hidden rounded-card border-2 shadow-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal sm:size-20", i === view ? "border-signal" : "border-white hover:border-ink")}
              >
                <Img image={{ ...ph, alt: "" }} sizes="5rem" className="h-full w-full" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
