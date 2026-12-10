"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";
import styles from "./leistungen.module.css";

type Particle = { x: number; y: number; speed: number; size: number; phase: number; alpha: number; vx: number; vy: number };

/** Small seeded generator: the particle field is the same on every visit (no Math.random in render or effects). */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How long the air keeps drifting on its own after the panel came into view (under the 5 s of WCAG 2.2.2) */
const DRIFT_MS = 4500;
/** Radius of the obstacle the pointer forms in the stream, in px */
const RADIUS = 64;

/**
 * Haustechnik: air particles on a 2D canvas over a stone texture. They drift from left to right and flow around the pointer
 * like around a round obstacle. The loop runs while the panel is hovered / focused, or for a few seconds after it
 * scrolled into view; it stops off-screen. Reduced motion: one still frame.
 */
export function LuftPartikel() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>("[data-gewerk]");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const rand = mulberry32(0x1975);
    const particles: Particle[] = Array.from({ length: fine ? 84 : 44 }, () => {
      const speed = 16 + rand() * 30;
      return { x: rand(), y: rand(), speed, size: 0.7 + rand() * 1.5, phase: rand() * Math.PI * 2, alpha: 0.22 + rand() * 0.4, vx: speed, vy: (rand() - 0.5) * speed * 0.3 };
    });

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let visible = false;
    let hovered = false;
    let driftUntil = 0;
    let energy = 0;
    // pointer in canvas px, eased; `presence` fades the obstacle in and out
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let presence = 0;
    let resizeTimer = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";
      for (const p of particles) {
        const len = 0.14 + p.size * 0.05;
        ctx.strokeStyle = `rgb(248 247 244 / ${p.alpha})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x * w - p.vx * len, p.y * h - p.vy * len);
        ctx.lineTo(p.x * w, p.y * h);
        ctx.stroke();
      }
    };

    const step = (dt: number, time: number) => {
      const r2 = RADIUS * RADIUS * presence;
      for (const p of particles) {
        const x = p.x * w;
        const y = p.y * h;
        // base stream: to the right, with a slow sway
        let vx = p.speed;
        let vy = Math.sin(time * 0.0006 + p.phase + x * 0.008) * p.speed * 0.22;
        if (r2 > 1) {
          // potential flow around a cylinder at the pointer
          const dx = x - px;
          const dy = y - py;
          const d2 = Math.max(dx * dx + dy * dy, r2 * 0.6);
          if (d2 < r2 * 16) {
            const k = r2 / (d2 * d2);
            vx = p.speed * (1 - k * (dx * dx - dy * dy));
            vy += -p.speed * k * 2 * dx * dy;
            if (d2 < r2) {
              // inside the obstacle: push out
              const d = Math.sqrt(d2) || 1;
              vx += (dx / d) * p.speed * 1.5;
              vy += (dy / d) * p.speed * 1.5;
            }
          }
        }
        p.vx = vx;
        p.vy = vy;
        let nx = x + vx * dt * energy;
        let ny = y + vy * dt * energy;
        if (nx > w + 12) nx = -12;
        else if (nx < -12) nx = w + 12;
        if (ny > h + 12) ny = -12;
        else if (ny < -12) ny = h + 12;
        p.x = nx / w;
        p.y = ny / h;
      }
    };

    const frame = (time: number) => {
      raf = 0;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      const want = visible && (hovered || time < driftUntil) ? 1 : 0;
      energy += (want - energy) * Math.min(1, dt * 2.5);
      presence += ((hovered ? 1 : 0) - presence) * Math.min(1, dt * 5);
      px += (tx - px) * Math.min(1, dt * 9);
      py += (ty - py) * Math.min(1, dt * 9);
      if (w > 0 && h > 0) {
        step(dt, time);
        draw();
      }
      if (visible && (want === 1 || energy > 0.02)) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || reduced || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (w > 0 && h > 0) draw();
    };
    // the panel changes width while it expands: the canvas stretches with CSS and is re-measured once it rests
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });
    ro.observe(host);
    resize();

    if (reduced) {
      return () => {
        ro.disconnect();
        window.clearTimeout(resizeTimer);
      };
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was) {
          driftUntil = performance.now() + DRIFT_MS;
          start();
        } else if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.2 },
    );
    io.observe(host);

    const aim = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim(e);
      px = tx;
      py = ty;
      hovered = true;
      start();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aim(e);
      if (!hovered) {
        hovered = true;
        start();
      }
    };
    const onLeave = () => {
      hovered = false;
    };
    // keyboard: the air moves for a few seconds when the panel receives focus
    const onFocus = () => {
      driftUntil = performance.now() + DRIFT_MS;
      start();
    };
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("focusin", onFocus);
    return () => {
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      if (raf) cancelAnimationFrame(raf);
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("focusin", onFocus);
    };
  }, [reduced, fine]);

  return (
    <div aria-hidden className={`${styles.layer} ${styles.stein}`}>
      <canvas ref={ref} className={styles.luft} />
    </div>
  );
}
