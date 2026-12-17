"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { useTier } from "@/lib/motion/tier";

/**
 * The one animation loop of the site: `gsap.ticker` drives Lenis, Lenis reports every scroll to ScrollTrigger,
 * so smooth scroll, scrubbed timelines and tweens share one requestAnimationFrame.
 * Off for reduced motion and in the low tier ("Reduziert", save-data): native scrolling then, ScrollTrigger
 * listens to the native scroll event by itself. Loaded lazily. Anchor links are handled by Lenis (`anchors`).
 */
/** How long a hash target is kept in place after a page change. */
const SETTLE_MS = 2000;

type LenisLike = { resize: () => void; scrollTo: (y: number, o: object) => void };

/** The element a hash points to. Next.js keeps left pages hidden in the document: only one that is shown counts. */
function hashTarget() {
  let id = window.location.hash.slice(1);
  if (!id) return null;
  try {
    id = decodeURIComponent(id);
  } catch {
    // a broken escape in the address: take it as it is
  }
  return [...document.querySelectorAll<HTMLElement>(`#${CSS.escape(id)}`)].find((el) => el.checkVisibility()) ?? null;
}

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
      const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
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

  const first = useRef(true);
  const history = useRef(false);
  useEffect(() => {
    const onPop = () => {
      history.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Route change: Next.js has already put the page where it belongs (top, hash target, or the old position on back and
  // forward). Lenis only has to take that position over, otherwise a scroll still easing out drags the new page along.
  useEffect(() => {
    const viaHistory = history.current;
    history.current = false;
    if (first.current) {
      first.current = false;
      return;
    }
    const takeOver = () => {
      const lenis = (window as Window & { __lenis?: LenisLike }).__lenis;
      const y = window.scrollY;
      lenis?.resize(); // it still knows the height of the page before and would cut the position off there
      lenis?.scrollTo(y, { immediate: true, force: true });
    };
    takeOver();
    if (viaHistory || !window.location.hash) return;
    // parts of the new page that settle late (pinned heroes, tools) still change heights above the target: line it up
    // again for a moment, until the visitor does something or a form has taken the focus.
    // scroll-padding-top (globals.css) keeps the target clear of the sticky header.
    const settle = new ResizeObserver(() => {
      if (document.activeElement?.closest("main form")) return stop();
      hashTarget()?.scrollIntoView({ block: "start", behavior: "instant" });
      takeOver();
    });
    const input = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const stop = () => {
      clearTimeout(timer);
      settle.disconnect();
      input.forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = window.setTimeout(stop, SETTLE_MS);
    input.forEach((type) => window.addEventListener(type, stop, { passive: true }));
    settle.observe(document.body);
    return stop;
  }, [pathname]);

  return null;
}
