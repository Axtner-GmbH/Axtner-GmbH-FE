"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

const MAX_DEG = 5;

/**
 * Tilts its content a few degrees in 3D towards the cursor. Mouse only (fine pointer), off for reduced motion.
 * Only custom properties change per frame; the transform itself lives in the class (transform only, no layout).
 */
export function Kippbild({ children, className }: { children: ReactNode; className?: string }) {
  const inner = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const active = fine && !reduced;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const set = (rx: number, ry: number) => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      inner.current?.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      inner.current?.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    });
  };

  return (
    <div
      className={cn("[perspective:900px]", className)}
      onPointerMove={(e) => {
        if (!active || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        set(-dy * 2 * MAX_DEG, dx * 2 * MAX_DEG);
      }}
      onPointerLeave={() => {
        if (active) set(0, 0);
      }}
    >
      <div
        ref={inner}
        className="size-full transition-transform duration-(--duration-short) ease-(--ease-settle) [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]"
      >
        {children}
      </div>
    </div>
  );
}
