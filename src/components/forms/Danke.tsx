"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Celebration } from "./Celebration";

/**
 * Thank-you message that takes the place of a sent form. The form is longer than the message, so without this the
 * visitor would end up looking at the section below: the message scrolls into view (below the sticky header; Lenis
 * keeps its own scroll position) and takes the focus, so it is also the next thing a screen reader reads.
 */
export function Danke({ title, children }: { title: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    el.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={box} tabIndex={-1} className="outline-none">
      <Celebration title={title}>{children}</Celebration>
    </div>
  );
}
