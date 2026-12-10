"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Large headline of the dark closing section. Its lines rise out of a mask when the headline scrolls into view.
 * The text is plain server HTML. The script prepares the lines only while the headline is still below the viewport
 * (so nothing visible ever blinks), plays once, then restores the original markup. Reduced motion: no script work.
 */
export function KontaktTitel({ text, id, className }: { text: string; id?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const below = () => el.getBoundingClientRect().top >= window.innerHeight;
    if (!below()) return;

    let dead = false;
    let cleanup = () => {};
    let play: IntersectionObserver | undefined;

    // 1) near the viewport: load GSAP, split into masked lines, park them below their masks
    const prepare = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        prepare.disconnect();
        const { gsap, SplitText } = await import("@/lib/motion/gsap");
        await document.fonts.ready;
        if (dead || !below()) return; // already on screen: leave the text alone
        const split = SplitText.create(el, { type: "lines", mask: "lines" });
        // room for descenders inside the masks, without changing the line height
        gsap.set(split.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
        const tween = gsap.from(split.lines, {
          yPercent: 112,
          rotate: 2.5,
          transformOrigin: "0% 100%",
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.09,
          paused: true,
          onComplete: () => split.revert(),
        });
        cleanup = () => {
          tween.kill();
          split.revert();
        };
        // 2) entering the viewport: play once
        play = new IntersectionObserver(
          (es) => {
            if (!es.some((e) => e.isIntersecting)) return;
            play?.disconnect();
            tween.play();
          },
          { rootMargin: "0px 0px -12% 0px" },
        );
        play.observe(el);
      },
      { rootMargin: "80% 0px" },
    );
    prepare.observe(el);

    return () => {
      dead = true;
      prepare.disconnect();
      play?.disconnect();
      cleanup();
    };
  }, []);

  return (
    <h2 ref={ref} id={id} className={cn("text-[clamp(2.4rem,1.4rem+4vw,5rem)] font-bold leading-[0.95] tracking-[-0.035em] text-keramik", className)}>
      {text}
    </h2>
  );
}
