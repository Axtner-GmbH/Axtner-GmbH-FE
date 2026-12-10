"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import styles from "./leistungen.module.css";

const COLS = 16;
const ROWS = 9;
const TILES = Array.from({ length: COLS * ROWS }, (_, i) => i);
/** ms per tile of distance: how fast the wave spreads */
const SPREAD = 55;
const FLIP = 640;
const FLIP_FRAMES: Keyframe[] = [
  { transform: "rotateY(0deg)", opacity: 0 },
  { opacity: 0.8, offset: 0.2 },
  { opacity: 0.8, offset: 0.8 },
  { transform: "rotateY(180deg)", opacity: 0 },
];

/**
 * Bad: a ceramic tile grid over the photo. Tiles flip in a wave that spreads from the pointer
 * (whole panel on enter and on tap, a small ripple while moving). Reduced motion: only the grout lines.
 */
export function FliesenWelle() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const grid = ref.current;
    const host = grid?.closest<HTMLElement>("[data-gewerk]");
    if (!grid || !host || reduced || typeof grid.animate !== "function") return;
    const tiles = Array.from(grid.children) as HTMLElement[];
    const busyUntil = new Float64Array(tiles.length);
    let lastCell = -1;

    /** cx, cy in client px; radius in tiles */
    const wave = (cx: number, cy: number, radius: number) => {
      const g = grid.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      const t = g.width / COLS;
      if (t <= 0) return -1;
      const px = (cx - g.left) / t;
      const py = (cy - g.top) / t;
      const maxCol = Math.min(COLS, Math.ceil(h.width / t));
      const maxRow = Math.min(ROWS, Math.ceil(h.height / t));
      const now = performance.now();
      for (let row = 0; row < maxRow; row++) {
        for (let col = 0; col < maxCol; col++) {
          const d = Math.hypot(col + 0.5 - px, row + 0.5 - py);
          if (d > radius) continue;
          const i = row * COLS + col;
          const start = now + d * SPREAD;
          if (busyUntil[i] > start) continue;
          busyUntil[i] = start + FLIP;
          tiles[i].animate(FLIP_FRAMES, { duration: FLIP, delay: d * SPREAD, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" });
        }
      }
      return Math.floor(py) * COLS + Math.floor(px);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") lastCell = wave(e.clientX, e.clientY, Infinity);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const g = grid.getBoundingClientRect();
      const t = g.width / COLS;
      const cell = Math.floor((e.clientY - g.top) / t) * COLS + Math.floor((e.clientX - g.left) / t);
      if (cell === lastCell) return;
      lastCell = cell;
      wave(e.clientX, e.clientY, 2.3);
    };
    const onDown = (e: PointerEvent) => {
      wave(e.clientX, e.clientY, Infinity);
    };
    // one wave when the panel first scrolls into view (the only effect on touch besides the tap)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const h = host.getBoundingClientRect();
        wave(h.left + h.width * 0.3, h.top + h.height * 0.25, Infinity);
      },
      { threshold: 0.45 },
    );
    io.observe(host);
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      io.disconnect();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      for (const tile of tiles) for (const a of tile.getAnimations()) a.cancel();
    };
  }, [reduced]);

  return (
    <div aria-hidden className={`${styles.layer} ${styles.fade}`}>
      <div ref={ref} className={styles.fliesen}>
        {TILES.map((i) => (
          <span key={i} className={styles.fliese} />
        ))}
      </div>
    </div>
  );
}
