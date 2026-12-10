"use client";

import { useEffect, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import type { ImageRef, OpeningHours } from "@/lib/data/types";
import type { HeroEinstieg } from "./HeroZwei";

/**
 * Homepage hero "Ventil": the two trades side by side, Bad (water) left and Heizung (heat) right, split by one pipe
 * with a red valve handle. Dragging the handle (or the arrow keys on it) turns the valve and opens more of one side;
 * that side's message comes forward. On desktop the split also leans gently towards the mouse. On load the valve
 * turns once a little each way, so the visitor sees it can be moved (anticipation, then settle).
 * Motion runs in one rAF loop that writes CSS variables (no React re-render per frame); with reduced motion the
 * split jumps instead of easing and does not follow the mouse. Phones get the two sides stacked, without the valve.
 * Everything is server-rendered: without JS the split stays at 50 %.
 */
const MIN = 18;
const MAX = 82;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Seite = { image: ImageRef; wort: string; satz: string; einstieg: HeroEinstieg };

function Valve() {
  // a handwheel seen from the front: rim, four spokes, hub
  return (
    <svg viewBox="0 0 48 48" className="size-9" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <circle cx="24" cy="24" r="18" />
      <path d="M24 6v36M6 24h36" strokeWidth="2.5" />
      <circle cx="24" cy="24" r="5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Text({ s, side }: { s: Seite; side: "l" | "r" }) {
  const w = side === "l" ? "var(--wl)" : "var(--wr)";
  return (
    <div
      className={side === "l" ? "max-w-[36%] text-left" : "ml-auto max-w-[36%] text-right"}
      style={{ opacity: `calc(0.28 + 0.72 * ${w})`, transform: `translateY(calc((1 - ${w}) * 14px))` } as CSSProperties}
    >
      <p aria-hidden className="text-[clamp(4rem,1rem+8vw,9.5rem)] font-bold leading-[0.85] tracking-[-0.05em]">
        {s.wort}
      </p>
      <p className="mt-4 text-[clamp(1.25rem,0.9rem+1vw,1.75rem)] font-semibold leading-tight">{s.satz}</p>
      <p className="mt-2 text-keramik/75">{s.einstieg.text}</p>
      <div className={`mt-6 flex flex-wrap gap-3 ${side === "r" ? "justify-end" : ""}`}>
        <LinkButton href={s.einstieg.primary.href} magnetic={false}>
          {s.einstieg.primary.label}
        </LinkButton>
        <LinkButton href={s.einstieg.secondary.href} variant="outline-light">
          {s.einstieg.secondary.label}
        </LinkButton>
      </div>
    </div>
  );
}

function Panel({ s }: { s: Seite }) {
  return (
    <div className="relative isolate flex min-h-[70svh] flex-col justify-end overflow-hidden px-5 pb-10 pt-24">
      <Img image={s.image} sizes="100vw" className="absolute inset-0 -z-20" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink/90 via-ink/45 to-ink/20" />
      <p aria-hidden className="text-[clamp(3.5rem,16vw,6rem)] font-bold leading-[0.85] tracking-[-0.05em]">{s.wort}</p>
      <p className="mt-3 text-xl font-semibold leading-tight">{s.satz}</p>
      <p className="mt-2 text-keramik/75">{s.einstieg.text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton href={s.einstieg.primary.href} magnetic={false}>
          {s.einstieg.primary.label}
        </LinkButton>
        <LinkButton href={s.einstieg.secondary.href} variant="outline-light">
          {s.einstieg.secondary.label}
        </LinkButton>
      </div>
    </div>
  );
}

export function HeroVentil({
  label,
  h1,
  bad,
  heizung,
  phone,
  phoneHref,
  hours,
}: {
  label: string;
  h1: string;
  bad: Seite;
  heizung: Seite;
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const target = useRef(50);
  const current = useRef(50);
  const dragging = useRef(false);
  const settled = useRef(false); // set once the visitor has moved the valve on purpose: the mouse lean stops
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.quality === "reduziert";
    let raf = 0;
    const write = (x: number) => {
      const el = root.current;
      if (!el) return;
      el.style.setProperty("--x", `${x}%`);
      el.style.setProperty("--wl", String(smooth(32, 56, x)));
      el.style.setProperty("--wr", String(smooth(32, 56, 100 - x)));
      el.style.setProperty("--turn", `${(x - 50) * 5}deg`);
      const v = Math.round(x);
      handle.current?.setAttribute("aria-valuenow", String(v));
      handle.current?.setAttribute("aria-valuetext", `Bad ${v} Prozent, Heizung ${100 - v} Prozent`);
    };
    const tick = () => {
      const t = target.current;
      const c = current.current;
      const next = reduced.current || dragging.current ? t : c + (t - c) * 0.1;
      if (Math.abs(next - c) > 0.01) {
        current.current = next;
        write(next);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // the hint: turn a little towards Heizung, then Bad, then back to the middle
    const timers: number[] = [];
    if (!reduced.current) {
      [
        [900, 40],
        [1500, 60],
        [2100, 50],
      ].forEach(([ms, x]) => timers.push(window.setTimeout(() => !settled.current && (target.current = x), ms)));
    }
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  const percentAt = (clientX: number) => {
    const r = root.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * 100;
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) {
      target.current = clamp(percentAt(e.clientX));
      return;
    }
    if (e.pointerType !== "mouse" || settled.current || reduced.current) return;
    // lean: the split follows the mouse at a third of the distance
    target.current = clamp(50 + (percentAt(e.clientX) - 50) * 0.33);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 4;
    const map: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
    if (e.key in map) target.current = clamp(target.current + map[e.key]);
    else if (e.key === "Home") target.current = MIN;
    else if (e.key === "End") target.current = MAX;
    else return;
    e.preventDefault();
    settled.current = true;
  };

  return (
    <>
      {/* desktop and tablet: the split with the valve */}
      <div
        ref={root}
        onPointerMove={onMove}
        onPointerLeave={() => !dragging.current && !settled.current && (target.current = 50)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ "--x": "50%", "--wl": 1, "--wr": 1, "--turn": "0deg" } as CSSProperties}
        className="relative isolate hidden min-h-svh flex-col overflow-hidden bg-ink text-keramik md:flex"
      >
        {/* Heizung: the base layer, shifted right so its subject sits in the right half */}
        <div aria-hidden className="absolute inset-y-0 -right-[20%] left-[20%] -z-30">
          <Img image={heizung.image} sizes="100vw" className="h-full w-full" />
          <div className="absolute inset-0 bg-ink/55" />
        </div>
        {/* Bad: on top, clipped at the valve; shifted left so the tub sits in the left half */}
        <div aria-hidden className="absolute inset-0 -z-20 [clip-path:inset(0_calc(100%_-_var(--x))_0_0)]">
          <div className="absolute inset-y-0 -left-[22%] right-[22%]">
            <Img image={bad.image} priority sizes="100vw" className="h-full w-full bg-ink" />
            <div className="absolute inset-0 bg-ink/35" />
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-ink/85 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-1/3 bg-linear-to-b from-ink/70 to-transparent" />

        {/* the pipe and the valve */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-(--x) z-10 w-[3px] -translate-x-1/2 bg-keramik/85" />
        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          aria-label="Bild zwischen Bad und Heizung verschieben"
          aria-orientation="horizontal"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={50}
          aria-valuetext="Bad 50 Prozent, Heizung 50 Prozent"
          onPointerDown={(e) => {
            dragging.current = true;
            settled.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={onMove}
          onPointerUp={() => (dragging.current = false)}
          onKeyDown={onKey}
          className="absolute left-(--x) top-[58%] z-20 grid size-[4.5rem] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full bg-signal text-white shadow-3 ring-4 ring-keramik/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-keramik active:cursor-grabbing"
        >
          <span className="rotate-(--turn)">
            <Valve />
          </span>
          <span aria-hidden className="absolute -left-7 text-xl text-keramik/80">‹</span>
          <span aria-hidden className="absolute -right-7 text-xl text-keramik/80">›</span>
        </div>

        {/* the company line: centred under the header */}
        <div className="container-x relative z-0 pt-32 text-center lg:pt-36">
          <p className="inline-flex items-center gap-3 text-sm font-semibold text-keramik/80">
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
            {label}
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
          </p>
          <h1 className="mx-auto mt-4 max-w-2xl text-lg font-semibold leading-snug text-keramik/90 lg:text-xl">{h1}</h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <a href={phoneHref} className="figure inline-flex min-h-11 items-center gap-2.5 font-semibold tabular-nums underline decoration-transparent underline-offset-4 hover:decoration-keramik">
              <Icon name="phone" className="size-4 text-signal" /> {phone}
            </a>
            <OpenStatus hours={hours} className="text-sm font-semibold text-keramik/80" />
          </div>
        </div>

        {/* the two messages */}
        <div className="container-x relative z-0 mt-auto flex items-end justify-between gap-8 pb-12 lg:pb-16">
          <Text s={bad} side="l" />
          <Text s={heizung} side="r" />
        </div>
      </div>

      {/* phones: the company line, then Bad and Heizung stacked */}
      <div className="bg-ink text-keramik md:hidden">
        <div className="px-5 pb-8 pt-28">
          <p className="flex items-center gap-3 text-sm font-semibold text-keramik/80">
            <span aria-hidden className="h-0.5 w-8 bg-signal" />
            {label}
          </p>
          <p className="mt-3 text-lg font-semibold leading-snug">{h1}</p>
          <a href={phoneHref} className="figure mt-4 inline-flex min-h-11 items-center gap-2.5 font-semibold tabular-nums">
            <Icon name="phone" className="size-4 text-signal" /> {phone}
          </a>
          <OpenStatus hours={hours} className="text-sm font-semibold text-keramik/80" />
        </div>
        <Panel s={bad} />
        <div aria-hidden className="h-[3px] bg-keramik/85" />
        <Panel s={heizung} />
      </div>
    </>
  );
}
