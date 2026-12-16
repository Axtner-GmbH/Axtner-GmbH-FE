"use client";

import { useEffect, useRef } from "react";

/**
 * Drives the Leistungen hero dive: writes the scroll progress through the pinned section as `--p` (0…1) on the section.
 * Once the visitor has scrolled a quarter of the way (the word looks half-dived by then), the dive finishes on its own (~700 ms) without further scrolling;
 * back at the top it resets. Only switches the tall, pinned layout on (`data-zoom="on"`) when motion is allowed,
 * so without JavaScript, with reduced motion or with "Reduziert" the still first view stays. Also still below 1024 px:
 * on phones and tablets the dive cost a whole extra screen of scrolling before the page said anything new.
 */
export function WortZoom() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>("[data-zoom]");
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !window.matchMedia("(min-width: 1024px)").matches || document.documentElement.dataset.quality === "reduziert") return;
    section.dataset.zoom = "on";

    const DURATION = 1500; // long enough for the final scene to build up piece by piece
    const FINISH_FROM = 0.25;
    let frame = 0;
    let done = false; // past half: finishing on its own
    let tweenFrom = 0;
    let tweenStart = 0;
    let shown = 0;

    const scrollProgress = () => {
      const r = section.getBoundingClientRect();
      // the pinned frame is lower than the screen: the dive runs over what is left of the section
      const range = r.height - (section.firstElementChild?.nextElementSibling as HTMLElement).offsetHeight;
      return range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 0;
    };
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      frame = 0;
      const sp = scrollProgress();
      // the stone is half faded at about a quarter of the scroll: from there the dive finishes on its own
      if (!done && sp >= FINISH_FROM) {
        done = true;
        tweenFrom = shown;
        tweenStart = now;
      }
      if (done && sp < 0.02) done = false; // back at the top: start over
      let p = sp;
      if (done) {
        const t = Math.min(1, (now - tweenStart) / DURATION);
        p = Math.max(sp, tweenFrom + (1 - tweenFrom) * ease(t));
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      shown = p;
      section.style.setProperty("--p", p.toFixed(4));
      section.toggleAttribute("data-deep", p > 0.2);
      section.toggleAttribute("data-open", p >= 0.6);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      section.dataset.zoom = "";
      section.removeAttribute("data-deep");
      section.removeAttribute("data-open");
      section.style.removeProperty("--p");
    };
  }, []);

  return <span ref={ref} hidden />;
}
