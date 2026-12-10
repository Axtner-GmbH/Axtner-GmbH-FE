"use client";

import { useEffect, useRef } from "react";
import s from "./wartung.module.css";

const C = 200; // centre of the 400 × 400 drawing
const r2 = (n: number) => Math.round(n * 100) / 100;
/** Point on a circle; 0° is the top, clockwise. Rounded so server and client print the same numbers. */
function polar(radius: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: r2(C + radius * Math.cos(a)), y: r2(C + radius * Math.sin(a)) };
}

const ticks = Array.from({ length: 12 }, (_, i) => ({ a: polar(158, i * 30), b: polar(170, i * 30) }));
const FLAME = "M0 0 C-21 0 -29 -17 -21 -34 C-17 -43 -8 -48 -7 -64 C7 -55 14 -45 12 -33 C17 -37 19 -42 19 -47 C30 -32 29 0 0 0 Z";

/**
 * Decorative 12-month dial. It stands still: the months are upright and readable, nothing follows the scroll.
 * When the dial comes into view the red year ring is drawn once around, the service mark appears at the top and
 * the flame on the radiator lights. Without JavaScript and with reduced motion the finished state is shown.
 */
export function WartungDial({ months, className }: { months: string[]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    el.dataset.on = "false";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.on = "true";
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.on;
    };
  }, []);

  return (
    <div ref={root} aria-hidden className={`${s.dial} ${className ?? ""}`}>
      <svg viewBox="0 0 400 400" className="h-auto w-full overflow-visible" focusable="false">
        {/* the year: a quiet ring, the red ring is drawn over it once */}
        <circle cx={C} cy={C} r="170" fill="none" stroke="var(--color-keramik)" strokeOpacity="0.25" strokeWidth="2" />
        <circle
          cx={C}
          cy={C}
          r="170"
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="0"
          transform={`rotate(-90 ${C} ${C})`}
          className={s.year}
        />
        <circle cx={C} cy={C} r="104" fill="none" stroke="var(--color-keramik)" strokeOpacity="0.2" strokeWidth="1" />
        {ticks.map((t, i) => (
          <line key={i} x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} stroke="var(--color-keramik)" strokeOpacity="0.7" strokeWidth="2" />
        ))}
        {months.map((m, i) => {
          const p = polar(132, i * 30 + 15);
          return (
            <text
              key={m}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--color-keramik)"
              fontSize="15"
              fontWeight="600"
              className={s.month}
              style={{ fontFamily: "var(--font-display)", ["--i" as string]: i }}
            >
              {m}
            </text>
          );
        })}

        {/* service mark at the top: once a year */}
        <g className={s.point}>
          <circle cx={C} cy="30" r="15" fill="var(--color-keramik)" />
          <path d="M193 30 l5 5 l9 -10" fill="none" stroke="var(--color-signal)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* radiator in the middle */}
        <g fill="none" stroke="var(--color-keramik)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M148 222 h104 M148 266 h104" />
          {[156, 176, 196, 216, 236].map((x) => (
            <rect key={x} x={x} y="214" width="12" height="60" rx="6" />
          ))}
          <path d="M252 222 h10 v-9 M258 213 h8" />
          <path d="M160 274 v8 M240 274 v8" />
        </g>
        <g fill="var(--color-keramik)" fillOpacity="0.85" className={s.glow}>
          {[156, 176, 196, 216, 236].map((x) => (
            <rect key={x} x={x} y="214" width="12" height="60" rx="6" />
          ))}
        </g>

        <g transform="translate(200 204)">
          <g className={s.flame}>
            <g className={s.flicker}>
              <path d={FLAME} fill="var(--color-signal)" />
              <path d="M1 -4 C-9 -4 -13 -13 -8 -22 C-5 -27 0 -30 1 -38 C9 -29 13 -4 1 -4 Z" fill="var(--color-keramik)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
