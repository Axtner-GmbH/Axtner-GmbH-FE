"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";
import { useTier } from "@/lib/motion/tier";
import { cn } from "@/lib/utils";

/**
 * Context cursor (mouse only). A small dot follows the pointer next to the native cursor; over an element
 * with `data-cursor-label` it opens into a disc with that word:
 *
 *   <ul data-cursor-label="Ziehen">…</ul>      drag (arrows left and right)
 *   <a data-cursor-label="Ansehen">…</a>       open / look at
 *   <button data-cursor-label="Abspielen">…    play (triangle)
 *
 * Any other short German word works too (the news cards use "Lesen"). The typed names are `cursorLabel` in
 * `@/lib/motion/tokens`. Not mounted for touch, reduced motion or the low tier ("Reduziert").
 * Decorative only: `aria-hidden`, no pointer events, the native cursor stays.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const tier = useTier();
  if (!fine || reduced || tier === "low") return null;
  return <CursorDisc />;
}

const follow = { stiffness: 520, damping: 42, mass: 0.5 };

function CursorDisc() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, follow);
  const sy = useSpring(y, follow);
  const [label, setLabel] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const host = e.target instanceof Element ? e.target.closest("[data-cursor-label]") : null;
      setLabel(host?.getAttribute("data-cursor-label") || null);
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("blur", onLeave);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("blur", onLeave);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y]);

  const scale = label ? (pressed ? 0.88 : 1) : pressed ? 0.07 : 0.1;
  return (
    <motion.div aria-hidden data-noprint style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-[180]">
      <div
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        className={cn(
          "grid size-[5.5rem] place-items-center rounded-full bg-ink text-keramik transition-[transform,opacity,box-shadow] duration-(--duration-medium) ease-(--ease-spring)",
          visible ? "opacity-100" : "opacity-0",
          // dot state: a light ring (10 px × 0.1 = 1 px) keeps the dot readable on dark surfaces
          label ? "shadow-2" : "shadow-[0_0_0_10px_rgb(248_247_244_/_0.7)]",
        )}
      >
        <span className={cn("flex items-center gap-1.5 text-[0.8125rem] font-semibold transition-opacity duration-(--duration-micro)", label ? "opacity-100 delay-100" : "opacity-0")}>
          {label === "Ziehen" && <Arrow />}
          {label === "Abspielen" && (
            <svg viewBox="0 0 10 10" className="size-2.5 fill-current">
              <path d="M2 1l7 4-7 4z" />
            </svg>
          )}
          {label}
          {label === "Ziehen" && <Arrow flip />}
        </span>
      </div>
    </motion.div>
  );
}

function Arrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 6 10" className={cn("h-2.5 w-1.5 fill-none stroke-current", flip && "rotate-180")} strokeWidth="1.5">
      <path d="M5 1L1 5l4 4" />
    </svg>
  );
}
