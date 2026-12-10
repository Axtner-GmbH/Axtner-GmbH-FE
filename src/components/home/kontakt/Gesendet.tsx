"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import s from "./kontakt.module.css";

const BEADS = [
  { dx: -46, dy: -30, r: 4 },
  { dx: -26, dy: -44, r: 3 },
  { dx: -8, dy: -52, r: 2.5 },
  { dx: 14, dy: -50, r: 3.5 },
  { dx: 32, dy: -40, r: 2.5 },
  { dx: 50, dy: -26, r: 4 },
];

/** Success state for the dark contact section: a water splash that forms a check mark. Focus moves to the message. */
export function Gesendet({ title = "Anfrage gesendet", children }: { title?: string; children?: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div role="status" className="grid min-h-[24rem] place-content-center justify-items-center py-8 text-center text-keramik">
      <svg viewBox="0 0 160 160" aria-hidden className="size-36 overflow-visible">
        <g className={s.water}>
          <path className={s.drop} d="M80 22c0 0-11 15-11 24a11 11 0 0 0 22 0c0-9-11-24-11-24z" fill="currentColor" />
          <ellipse className={s.ring} cx="80" cy="96" rx="58" ry="20" fill="none" stroke="currentColor" strokeWidth="3" />
          {BEADS.map((b) => (
            <circle key={b.dx} className={s.bead} cx="80" cy="92" r={b.r} fill="currentColor" style={{ "--dx": `${b.dx}px`, "--dy": `${b.dy}px` } as CSSProperties} />
          ))}
        </g>
        <path className={s.check} d="M48 86l22 22 44-50" pathLength={1} fill="none" stroke="var(--color-keramik)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className={s.text}>
        <h3 ref={heading} tabIndex={-1} className="mt-6 text-h2 font-bold outline-none">
          {title}
        </h3>
        {children && <div className="mx-auto mt-3 max-w-md text-lg text-keramik/85">{children}</div>}
      </div>
    </div>
  );
}
