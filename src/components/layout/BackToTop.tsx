"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Back to top. On click the button "pours" upward: a water drop squashes, shoots up out of the button
 * and stretches on the way (keyframes `btt-drop` / `btt-arrow` in globals.css). No drop with reduced motion.
 */
export function BackToTop() {
  const [show, setShow] = useState(false);
  const [pouring, setPouring] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      aria-label="Nach oben scrollen"
      tabIndex={show ? 0 : -1}
      onClick={() => {
        if (!reduced) setPouring(true);
        const lenis = (window as Window & { __lenis?: { scrollTo: (y: number) => void } }).__lenis;
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        document.getElementById("inhalt")?.focus({ preventScroll: true });
      }}
      className={cn(
        "fixed bottom-20 right-4 z-40 md:bottom-4 grid size-12 place-items-center rounded-chip border border-ink bg-keramik text-ink shadow-2 transition-[transform,opacity] duration-(--duration-medium) ease-(--ease-snap) hover:bg-ink hover:text-keramik",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <Icon name="arrow-up" className={cn("size-5", pouring && "btt-arrow")} />
      {pouring && (
        <span aria-hidden onAnimationEnd={() => setPouring(false)} className="btt-drop pointer-events-none absolute left-1/2 top-1/2 text-wasser">
          <svg viewBox="0 0 24 24" className="size-6 fill-current">
            <path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" />
          </svg>
        </span>
      )}
    </button>
  );
}
