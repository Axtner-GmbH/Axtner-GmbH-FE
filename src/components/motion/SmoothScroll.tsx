"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { useTier } from "@/lib/motion/tier";

/**
 * The one animation loop of the site: `gsap.ticker` drives Lenis, Lenis reports every scroll to ScrollTrigger,
 * so smooth scroll, scrubbed timelines and tweens share one requestAnimationFrame.
 * Off for reduced motion and in the low tier ("Reduziert", save-data): native scrolling then, ScrollTrigger
 * listens to the native scroll event by itself. Loaded lazily. Anchor links are handled by Lenis (`anchors`).
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const low = useTier() === "low";
  const pathname = usePathname();

  useEffect(() => {
    if (reduced || low) return;
    let destroyed = false;
    let cleanup = () => {};
    (async () => {
      const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("@/lib/motion/gsap"),
      ]);
      if (destroyed) return;
      const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: -96 } });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      (window as Window & { __lenis?: typeof lenis }).__lenis = lenis;
      cleanup = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33); // GSAP default again for native scrolling
        lenis.off("scroll", ScrollTrigger.update);
        lenis.destroy();
        delete (window as Window & { __lenis?: typeof lenis }).__lenis;
      };
    })();
    return () => {
      destroyed = true;
      cleanup();
    };
  }, [reduced, low]);

  // Jump to top on route change (Lenis keeps its own scroll position).
  useEffect(() => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
