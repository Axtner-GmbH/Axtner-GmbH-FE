"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Pointer stage for the homepage hero: writes the eased pointer position as CSS variables on its root
 * (--px, --py from -1 to 1, and --on from 0 to 1 while the pointer is over the hero). The children react in CSS
 * (typenschild.module.css): the photo shifts like a view into the room, a warm light follows, the rating plate tilts
 * and its metal catches the light. One rAF loop, no React re-render. Off for touch, reduced motion and "Reduziert".
 */
export function HeroBuehne({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches || document.documentElement.dataset.quality === "reduziert") return;
    const target = { x: 0, y: 0, on: 0 };
    const cur = { x: 0, y: 0, on: 0 };
    let raf = 0;
    let running = false;

    const tick = () => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      cur.on += (target.on - cur.on) * 0.06;
      el.style.setProperty("--px", cur.x.toFixed(4));
      el.style.setProperty("--py", cur.y.toFixed(4));
      el.style.setProperty("--on", cur.on.toFixed(3));
      const still = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) + Math.abs(target.on - cur.on) < 0.001;
      if (still) running = false;
      else raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      target.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      target.on = 1;
      wake();
    };
    const leave = () => {
      target.x = 0;
      target.y = 0;
      target.on = 0;
      wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className={className} style={{ ["--px" as string]: 0, ["--py" as string]: 0, ["--on" as string]: 0 }}>
      {children}
    </div>
  );
}
