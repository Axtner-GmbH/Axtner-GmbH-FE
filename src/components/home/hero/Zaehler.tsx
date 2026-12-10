"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * A number shown like the roller counter of a water or gas meter: every digit is a strip 0–9 that rolls to its
 * value once the number comes into view (or on load when animateOnLoad is true), the left digits a little later
 * than the right ones (like a real meter).
 * The server HTML shows the final value; screen readers get the plain number; with reduced motion nothing rolls.
 */
export function Zaehler({
  value,
  className,
  animateOnLoad = false,
  delayMs = 0,
}: {
  value: number;
  className?: string;
  animateOnLoad?: boolean;
  delayMs?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  // "ready": the strips sit at 0 and wait; "go": they roll to the value; "done": static (server HTML, no JS, reduced motion)
  const [phase, setPhase] = useState<"done" | "ready" | "go">("done");
  const digits = String(value).split("").map(Number);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.dataset.quality === "reduziert") return;
    const r = el.getBoundingClientRect();
    const visibleNow = r.top < window.innerHeight && r.bottom > 0;
    if (visibleNow && !animateOnLoad) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let raf2: number | undefined;
    const raf = requestAnimationFrame(() => {
      setPhase("ready");
      if (visibleNow) {
        timer = setTimeout(() => {
          raf2 = requestAnimationFrame(() => setPhase("go"));
        }, delayMs);
      }
    });

    if (visibleNow) {
      return () => {
        cancelAnimationFrame(raf);
        if (raf2) cancelAnimationFrame(raf2);
        if (timer) clearTimeout(timer);
      };
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        raf2 = requestAnimationFrame(() => setPhase("go"));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      if (raf2) cancelAnimationFrame(raf2);
      io.disconnect();
    };
  }, [animateOnLoad, delayMs]);

  return (
    <span ref={ref} className={cn("inline-flex", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {digits.map((d, i) => (
          <span key={i} className="relative inline-block h-[1em] overflow-hidden leading-none" style={{ width: d === 1 ? "0.42em" : "0.6em" }}>
            <span
              className="absolute inset-x-0 top-0 flex flex-col text-center"
              style={{
                transform: `translateY(${phase === "ready" ? 0 : -d}em)`,
                transition: phase === "go" ? `transform 1400ms cubic-bezier(0.16, 1, 0.3, 1) ${(digits.length - 1 - i) * 160}ms` : "none",
              }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1em] leading-none">
                  {n}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
}
