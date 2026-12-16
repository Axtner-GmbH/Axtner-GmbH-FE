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
    // in the page margin (from xl on) it can stay; on narrower screens it would lie on the text, so it only comes
    // when the visitor scrolls back up, and goes again as soon as they read on
    const margin = window.matchMedia("(min-width: 1280px)");
    let last = window.scrollY;
    let up = false;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) > 8) {
        up = y < last;
        last = y;
      }
      setShow(y > 900 && (margin.matches || up));
    };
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
        "fixed bottom-20 right-4 z-40 grid size-11 place-items-center rounded-card border md:bottom-4 xl:right-1.5 min-[100rem]:right-4 border-ink bg-keramik text-ink shadow-2 transition-[transform,opacity] duration-(--duration-medium) ease-(--ease-snap) hover:bg-ink hover:text-keramik",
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
