"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

/** Size and visibility of a chart box: the SVG is drawn in real pixels, and motion starts only once it is on screen. */
export function useChartBox(fallbackWidth = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallbackWidth);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    resize.observe(el);
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        visible.disconnect();
      },
      { threshold: 0.35 },
    );
    visible.observe(el);
    return () => {
      resize.disconnect();
      visible.disconnect();
    };
  }, []);

  return { ref, width, seen };
}

/**
 * A number whose digits roll into place like a meter counter. Only transform is animated.
 * `roll` false (reduced motion, server render): plain text. `armed` false: digits wait at 0 until the box is seen.
 * Screen readers get the plain text.
 */
export function Odometer({ text, roll, armed = true, className }: { text: string; roll: boolean; armed?: boolean; className?: string }) {
  if (!roll) return <span className={className}>{text}</span>;
  const chars = Array.from(text);
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex h-[1.1em] overflow-hidden align-bottom leading-[1.1em]">
        {chars.map((c, i) => {
          const digit = /\d/.test(c) ? Number(c) : null;
          // keyed from the right, so the ones digit stays the ones digit when the number gets longer
          const key = chars.length - i;
          if (digit === null) return <span key={key}>{c}</span>;
          return (
            <span key={key} className="inline-block h-[1.1em]">
              <span
                className="block transition-transform duration-(--duration-medium) ease-(--ease-settle) will-change-transform"
                style={{ transform: `translateY(${(armed ? digit : 0) * -10}%)` }}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1.1em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export type Scrub = { i: number; via: "key" | "pointer" } | null;

/**
 * Transparent layer over a chart that reads one position along the x axis:
 * hover with a mouse, drag with a finger (vertical page scrolling stays free), arrow keys when focused.
 * It is a slider for assistive technology; `valueText` is what gets read for the current position.
 */
export function ScrubLayer({
  count,
  index,
  toIndex,
  onScrub,
  label,
  valueText,
}: {
  count: number;
  index: number;
  /** x in pixels inside the layer → index */
  toIndex: (x: number) => number;
  onScrub: (s: Scrub) => void;
  label: string;
  valueText: string;
}) {
  const clamp = (i: number) => Math.max(0, Math.min(count - 1, i));
  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onScrub({ i: clamp(toIndex(e.clientX - box.left)), via: "pointer" });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 3, PageDown: -3 };
    let next: number | null = null;
    if (e.key in step) next = clamp(index + step[e.key]);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = count - 1;
    else if (e.key === "Escape") {
      onScrub(null);
      return;
    }
    if (next === null) return;
    e.preventDefault();
    onScrub({ i: next, via: "key" });
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={count - 1}
      aria-valuenow={index}
      aria-valuetext={valueText}
      className="absolute inset-0 cursor-crosshair touch-pan-y rounded-chip"
      onPointerDown={fromPointer}
      onPointerMove={(e) => {
        // a mouse reads on hover; touch and pen read while pressed
        if (e.pointerType === "mouse" || e.buttons > 0 || e.pressure > 0) fromPointer(e);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") onScrub(null);
      }}
      onFocus={(e) => {
        // keyboard focus shows the marker at once; a click already set it through pointerdown
        if (e.currentTarget.matches(":focus-visible")) onScrub({ i: index, via: "key" });
      }}
      onKeyDown={onKey}
    />
  );
}

/**
 * The line under a chart that names the value at the scrubbed position.
 * Keyboard users hear it through the slider's value text; for pointer and touch exploration
 * the same sentence is announced through a polite live region.
 */
export function Readout({
  scrub,
  hint,
  label,
  value,
  unit,
  sentence,
  roll,
  className,
}: {
  scrub: Scrub;
  hint: string;
  label: string;
  value: string;
  unit: string;
  sentence: string;
  roll: boolean;
  className?: string;
}) {
  return (
    <div className={cn("min-h-11 text-sm text-schiefer", className)}>
      {scrub ? (
        <p className="text-base text-ink">
          {label}{" "}
          <Odometer text={value} roll={roll} className="figure" /> <span className="figure">{unit}</span>
        </p>
      ) : (
        <p>{hint}</p>
      )}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {scrub?.via === "pointer" ? sentence : ""}
      </p>
    </div>
  );
}
