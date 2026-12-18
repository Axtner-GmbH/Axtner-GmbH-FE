"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";

const WORD = "pointer-events-none absolute select-none font-display font-extrabold uppercase leading-[0.8] tracking-[-0.04em] text-[clamp(4rem,1rem+15vw,17rem)] lg:text-[clamp(4rem,1rem+12vw,14rem)]";

/**
 * Badmodernisierung hero stage: the whole banner is the comparison. Left of the handle the bath as it is today
 * (with the huge word HEUTE), right of it the new bath (NEU); dragging swaps one for the other.
 * A real range input lies over the picture (keyboard, touch, screen readers); the visible handle follows it.
 * On load the handle sweeps once so the visitor sees it can be moved; with reduced motion it simply sits still.
 * Without a real "before" photo the after photo is shown aged (desaturated, warm cast, small dated tiles).
 */
export function VorherNachher({
  before,
  after,
  aged,
  caption = "Ein Bad vor und nach der Modernisierung",
  className,
}: {
  before: ImageRef;
  after: ImageRef;
  aged: boolean;
  caption?: string;
  className?: string;
}) {
  const [pos, setPos] = useState(56);
  const touched = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.quality === "reduziert") return;
    // one guided sweep: 56 → 24 → 78 → 56, stops as soon as the visitor takes over
    const keys = [
      [0, 56],
      [800, 24],
      [1900, 78],
      [2700, 56],
    ];
    const start = performance.now() + 1100;
    let raf = 0;
    const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const tick = (now: number) => {
      if (touched.current) return;
      const t = now - start;
      if (t >= 0) {
        const i = keys.findIndex(([k]) => k > t);
        if (i === -1) return setPos(56);
        const [t0, v0] = keys[i - 1];
        const [t1, v1] = keys[i];
        setPos(v0 + (v1 - v0) * ease((t - t0) / (t1 - t0)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <figure
      className={cn("relative overflow-hidden bg-ink has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-4 has-[input:focus-visible]:outline-signal", className)}
      style={{ "--pos": `${pos}%` } as CSSProperties}
    >
      {/* after: the full picture, the word NEU bottom right */}
      <Img image={after} priority sizes="100vw" className="absolute inset-0" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/70 to-transparent" />
      <span aria-hidden className={cn(WORD, "bottom-24 right-[4%] text-keramik lg:bottom-[4%]")}>
        Neu
      </span>

      {/* before: clipped to the left of the handle, with HEUTE bottom left */}
      <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--pos))_0_0)]">
        <Img
          image={before}
          sizes="100vw"
          className="absolute inset-0"
          imgClassName={cn(aged && "[filter:grayscale(0.8)_sepia(0.4)_contrast(0.85)_brightness(0.92)]")}
        />
        {aged && (
          <div
            aria-hidden
            className="absolute inset-0 opacity-40 mix-blend-multiply [background-image:linear-gradient(to_right,rgb(120_110_95/0.6)_1px,transparent_1px),linear-gradient(to_bottom,rgb(120_110_95/0.6)_1px,transparent_1px)] [background-size:22px_22px]"
          />
        )}
        <span aria-hidden className="absolute inset-0 bg-ink/35" />
        <span aria-hidden className={cn(WORD, "left-[4%] top-16 text-transparent lg:top-auto [-webkit-text-stroke:2px_rgb(255_255_255/0.85)] lg:bottom-[4%]")}>
          Heute
        </span>
      </div>

      {/* the handle: a pipe with a joint */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-(--pos) w-0">
        <span className="absolute inset-y-0 -left-[1.5px] w-[3px] bg-keramik shadow-[0_0_0_1px_rgb(7_6_4/0.2)]" />
        <span className="absolute left-1/2 top-[62%] grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-keramik text-ink shadow-3 ring-4 ring-wasser/70 lg:top-1/2">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onPointerDown={() => (touched.current = true)}
        onKeyDown={() => (touched.current = true)}
        onChange={(e) => {
          touched.current = true;
          setPos(Number(e.target.value));
        }}
        aria-label="Vergleich: Bad heute und nach der Modernisierung"
        aria-valuetext={`${Math.round(pos)} % Bad heute`}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />

      <figcaption className="pointer-events-none absolute right-4 top-4 max-w-[60%] rounded-chip bg-ink/70 px-3 py-1.5 text-right text-xs font-semibold text-keramik backdrop-blur-sm lg:right-6 lg:top-6">
        {aged ? "Beispielhafte Darstellung" : caption}<span className="hidden sm:inline"> · Regler ziehen</span>
      </figcaption>
    </figure>
  );
}
