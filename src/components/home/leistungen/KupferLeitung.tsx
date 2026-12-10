"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import styles from "./leistungen.module.css";

const PIPE = "M-20 40H150a28 28 0 0 1 28 28V92a28 28 0 0 0 28 28H500a28 28 0 0 0 28-28V76a28 28 0 0 1 28-28H1120";
/** Press fittings next to the four bends: [x, y, width, height] */
const FITTINGS: [number, number, number, number][] = [
  [126, 29, 10, 22],
  [167, 75, 22, 10],
  [212, 109, 10, 22],
  [482, 109, 10, 22],
  [517, 79, 22, 10],
  [562, 37, 10, 22],
];
/** The glow is three dashes of different length on the same centre: wide and faint, to short and hot. */
const HEAT: { l: number; width: number; stroke: string; opacity: number }[] = [
  { l: 0.2, width: 24, stroke: "#ff7a2f", opacity: 0.22 },
  { l: 0.12, width: 9, stroke: "#ffb24d", opacity: 0.85 },
  { l: 0.05, width: 3.5, stroke: "#fff1c9", opacity: 0.95 },
];

/**
 * Heizung: a copper pipe drawn across the panel. On hover / focus the pipe warms up (gradient stroke fades in)
 * and a heat glow travels along it; on touch it does two passes when the panel scrolls into view.
 * Pure SVG + CSS (leistungen.module.css). Reduced motion: the static pipe, it only changes colour.
 */
export function KupferLeitung() {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId();
  const warm = `${id}-warm`;

  useEffect(() => {
    const svg = ref.current;
    const host = svg?.closest<HTMLElement>("[data-gewerk]");
    if (!svg || !host) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) svg.dataset.inview = String(entry.isIntersecting);
      },
      { threshold: 0.5 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  return (
    <div aria-hidden className={styles.layer}>
      <svg ref={ref} className={styles.rohr} width="1100" height="160" viewBox="0 0 1100 160" fill="none" focusable="false">
        <defs>
          <linearGradient id={warm} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="620" y2="0">
            <stop offset="0" stopColor="#cb241e" />
            <stop offset="0.55" stopColor="#e2622b" />
            <stop offset="1" stopColor="#c98a5c" />
          </linearGradient>
        </defs>
        {/* shadow, body, highlight (light from the top left) */}
        <path d={PIPE} stroke="#070604" strokeOpacity="0.35" strokeWidth="16" transform="translate(3 5)" />
        <path d={PIPE} stroke="#6f3d1f" strokeWidth="14" />
        <path d={PIPE} stroke="#b46a3c" strokeWidth="10" />
        <path d={PIPE} stroke={`url(#${warm})`} strokeWidth="10" className={styles.warm} />
        <path d={PIPE} stroke="#f0c39c" strokeOpacity="0.7" strokeWidth="2.5" transform="translate(-2 -2.5)" />
        {FITTINGS.map(([x, y, w, h]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width={w} height={h} rx="2" fill="#8a4d29" />
            <rect x={x + 1.5} y={y + 1.5} width={w > h ? w - 3 : 2.5} height={w > h ? 2.5 : h - 3} rx="1" fill="#f0c39c" fillOpacity="0.6" />
          </g>
        ))}
        {HEAT.map((g) => (
          <path
            key={g.l}
            d={PIPE}
            pathLength={1}
            stroke={g.stroke}
            strokeOpacity={g.opacity}
            strokeWidth={g.width}
            strokeLinecap="round"
            className={styles.heat}
            style={{ "--l": g.l } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}
