"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";
import { spring } from "@/lib/motion/tokens";
import { useTier } from "@/lib/motion/tier";
import { cn } from "@/lib/utils";

/**
 * Magnetic wrapper: follows the cursor up to `strength` px (spring, ≤ 6 px per DESIGN-PLAN §7).
 * The press squash & stretch lives on the button itself (`.btn-squash` in globals.css: squash on press,
 * spring back with a slight stretch on release), so it also works for buttons without this wrapper.
 * Off for touch, reduced motion and the low tier.
 */
export function Magnetic({ children, strength = 6, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const tier = useTier();
  const active = fine && !reduced && tier !== "low";

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!active || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        x.set(dx * strength);
        y.set(dy * strength * 0.6);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      transition={spring}
    >
      {children}
    </motion.div>
  );
}
