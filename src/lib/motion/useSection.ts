"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "./hooks";

type Cleanup = () => void;
type Setup<T extends Element> = (el: T) => void | Cleanup | Promise<void | Cleanup>;

export type SectionOptions = {
  /** Also run when the visitor asked for reduced motion (default false: the static markup stays as it is). */
  reducedMotion?: boolean;
  /** Set up when the section is within this many viewport heights (default 0.5). */
  near?: number;
  /** Clean up when the section is further away than this many viewport heights (default 2). */
  far?: number;
  /** false switches the section off without unmounting it (default true). */
  enabled?: boolean;
};

/**
 * One entry point for section animations: `setup(el)` runs when the section comes within half a viewport,
 * its cleanup runs when the section is more than two viewports away (and on unmount). It can run again later.
 * `setup` may be async, so heavy code is only loaded when the section is close:
 *
 *   const root = useRef<HTMLElement>(null);
 *   useSection(root, async (el) => {
 *     const { gsap } = await import("@/lib/motion/gsap");
 *     const ctx = gsap.context(() => {
 *       gsap.from("[data-line]", { yPercent: 100, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 70%" } });
 *     }, el);
 *     return () => ctx.revert();
 *   });
 *   return <section ref={root}>…</section>;
 *
 * Never runs with reduced motion unless `{ reducedMotion: true }` is passed. The latest `setup` is always
 * used; changing it does not restart a running section.
 */
export function useSection<T extends Element>(ref: RefObject<T | null>, setup: Setup<T>, options: SectionOptions = {}) {
  const { reducedMotion = false, near = 0.5, far = 2, enabled = true } = options;
  const reduced = useReducedMotion();
  const latest = useRef(setup);
  useEffect(() => {
    latest.current = setup;
  });

  const off = !enabled || (reduced && !reducedMotion);
  useEffect(() => {
    const el = ref.current;
    if (off || !el || typeof IntersectionObserver === "undefined") return;

    let run = 0; // every start gets a number; an async setup that resolves after its stop cleans up at once
    let active = false;
    let cleanup: void | Cleanup;

    const start = () => {
      if (active) return;
      active = true;
      const id = ++run;
      try {
        const result = latest.current(el);
        if (result instanceof Promise) {
          result.then(
            (fn) => {
              if (id === run && active) cleanup = fn;
              else fn?.();
            },
            (error) => console.error("useSection: setup failed", error),
          );
        } else cleanup = result;
      } catch (error) {
        console.error("useSection: setup failed", error);
      }
    };
    const stop = () => {
      if (!active) return;
      active = false;
      run++;
      const fn = cleanup;
      cleanup = undefined;
      fn?.();
    };

    const nearIo = new IntersectionObserver(([entry]) => entry.isIntersecting && start(), { rootMargin: `${near * 100}% 0px` });
    const farIo = new IntersectionObserver(([entry]) => !entry.isIntersecting && stop(), { rootMargin: `${far * 100}% 0px` });
    nearIo.observe(el);
    farIo.observe(el);
    return () => {
      nearIo.disconnect();
      farIo.disconnect();
      stop();
    };
  }, [ref, off, near, far]);
}
