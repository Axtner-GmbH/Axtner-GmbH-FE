"use client";

import { motion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/motion/hooks";
import { ease, spring } from "@/lib/motion/tokens";

/**
 * Celebratory finish: drops & tiles burst out (canvas, 1.2 s, exaggeration + arcs),
 * then a check mark draws itself. Reduced motion: just the message.
 */
export function Celebration({ title, children }: { title: string; children?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !canvas.current) return;
    const c = canvas.current;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.offsetWidth, h = c.offsetHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#cb241e", "#6fa8c7", "#e7e0d6", "#070604", "#f7c35f"];
    const parts = Array.from({ length: 90 }, () => {
      const a = Math.random() * Math.PI * 2;
      const v = 4 + Math.random() * 9;
      return {
        x: w / 2, y: h / 2.4,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
        s: 5 + Math.random() * 8,
        drop: Math.random() > 0.5,
        c: colors[(Math.random() * colors.length) | 0],
      };
    });
    let raf = 0;
    const t0 = performance.now();
    const loop = (t: number) => {
      const life = (t - t0) / 1600;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.vy += 0.32;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.drop) {
          ctx.beginPath();
          ctx.moveTo(0, -p.s);
          ctx.quadraticCurveTo(p.s * 0.8, p.s * 0.3, 0, p.s * 0.7);
          ctx.quadraticCurveTo(-p.s * 0.8, p.s * 0.3, 0, -p.s);
          ctx.fill();
        } else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
        ctx.restore();
      }
      if (life < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div role="status" aria-live="polite" className="relative overflow-hidden rounded-float border-t-[3px] border-wasser bg-kalk px-6 py-16 text-center text-ink">
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <motion.div
        initial={{ scale: 0.4, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ ...spring, delay: 0.15 }}
        className="relative mx-auto grid size-24 place-items-center rounded-full bg-wasser text-white"
      >
        <svg viewBox="0 0 24 24" className="size-12">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: ease.out, delay: 0.45 }}
          />
        </svg>
      </motion.div>
      <motion.h3
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: ease.out, delay: 0.6 }}
        className="relative mt-8 text-h2 font-bold"
      >
        {title}
      </motion.h3>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="relative mx-auto mt-4 max-w-md text-ink-700">
        {children}
      </motion.div>
    </div>
  );
}
