"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";

/** Counts up when in view (1.6 s, expo-out). Server renders the final value (no layout shift, good for SEO). */
export function Counter({ value, prefix = "", suffix = "", from }: { value: number; prefix?: string; suffix?: string; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const start = from ?? (value > 1000 ? value - 60 : 0);

  useEffect(() => {
    if (reduced || !ref.current) return;
    const el = ref.current;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1600;
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / dur);
          const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
          setDisplay(Math.round(start + (value - start) * eased));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        setDisplay(start);
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced, start, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value >= 1000 && value < 2100 ? display : display.toLocaleString("de-DE")}
      {suffix}
    </span>
  );
}
