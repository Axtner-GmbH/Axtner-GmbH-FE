"use client";

import { useState } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import styles from "./karriere.module.css";

/**
 * The section heading set as a band that runs on its own (CSS animation, see karriere.module.css).
 * Because it moves without user action, a pause button is always offered (WCAG 2.2.2).
 * The first item is the real h2; all copies are aria-hidden. With reduced motion it is a static headline without the button.
 */
export function KarriereLaufband({ heading }: { heading: string }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <div>
      <div className="overflow-hidden py-2">
        <div className={cn(styles.track, paused && styles.paused)}>
          <div className={styles.group}>
            <h2 id="karriere-titel" className={styles.item}>
              {heading}
              <span aria-hidden className={styles.joint} />
            </h2>
            <span aria-hidden className={cn(styles.item, styles.outline)}>
              {heading}
              <span className={styles.joint} />
            </span>
          </div>
          <div aria-hidden className={styles.group}>
            <span className={styles.item}>
              {heading}
              <span className={styles.joint} />
            </span>
            <span className={cn(styles.item, styles.outline)}>
              {heading}
              <span className={styles.joint} />
            </span>
          </div>
        </div>
      </div>
      {!reduced && (
        <div className="container-x mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-11 items-center gap-2 rounded-chip border border-white/70 px-3 text-sm font-semibold text-white transition-colors duration-(--duration-short) hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <svg viewBox="0 0 16 16" aria-hidden className="size-3.5 fill-current">
              {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}
            </svg>
            {paused ? "Laufband fortsetzen" : "Laufband anhalten"}
          </button>
        </div>
      )}
    </div>
  );
}
