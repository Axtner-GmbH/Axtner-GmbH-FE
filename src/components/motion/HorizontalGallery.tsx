"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Pinned horizontal scroll (desktop, motion allowed). Children are the slides.
 * Slides reveal with clip-path, their images move at 0.85× (parallax depth).
 * Fallback: native horizontal scroll-snap list.
 */
export function HorizontalGallery({ children, label }: { children: ReactNode; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth + 64;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.6,
            pin: true,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(el.querySelectorAll("[data-slide]")).forEach((slide) => {
          gsap.from(slide, {
            clipPath: "inset(0 0 0 100%)",
            ease: "power4.inOut",
            scrollTrigger: { trigger: slide, containerAnimation: tween, start: "left 95%", end: "left 55%", scrub: true },
          });
          const imgEl = slide.querySelector("[data-parallax]");
          if (imgEl)
            gsap.fromTo(imgEl, { xPercent: -8 }, {
              xPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: slide, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-hidden">
      <ul
        ref={track}
        aria-label={label}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] pb-6 lg:overflow-visible lg:pb-0 lg:pt-[12vh] lg:min-h-svh lg:items-center"
      >
        {children}
      </ul>
    </div>
  );
}
