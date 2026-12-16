"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { HomeContent } from "@/content/home";
import { cn } from "@/lib/utils";
import { Img } from "@/components/ui/Img";
import { FotoMotiv, FotoPlatz } from "./FotoPlatz";
import { Pruefen } from "./Pruefen";
import s from "./chronik.module.css";

export type ChronikItem = HomeContent["story"]["milestones"][number];

/** Must stay identical to the media query in chronik.module.css. */
const KINETIC = "(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

/** Parallax depth per photo position (share of the viewport width the photo drifts against the track). */
const DEPTH = [0.06, -0.05, 0.11];

type LenisWindow = Window & { __lenis?: { scrollTo: (y: number) => void } };

/**
 * Company story. Desktop with motion: a sticky stage that moves sideways while you scroll; the years are giant type
 * that slides and scales, each photo slot sits at its own depth and turns from black-and-white to colour at the centre.
 * Mobile, reduced motion, no script: a plain vertical list. Unconfirmed years and missing photos stay marked [PRÜFEN].
 * The animations exist only while the section is near the viewport.
 */
export function Chronik({ items, label = "Stationen der Firmengeschichte" }: { items: ChronikItem[]; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const n = items.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia(KINETIC);
    let near = false;
    let token = 0;
    let revert: (() => void) | null = null;

    const sync = async () => {
      if (!(near && mq.matches)) {
        token++;
        revert?.();
        revert = null;
        return;
      }
      if (revert) return;
      const mine = ++token;
      const { gsap } = await import("@/lib/motion/gsap");
      if (mine !== token || revert) return;

      const view = el.querySelector<HTMLElement>("[data-view]");
      const track = el.querySelector<HTMLElement>("[data-track]");
      if (!view || !track) return;
      view.scrollLeft = 0;
      el.setAttribute("data-live", "");
      const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
      let current = -1;
      const mark = (progress: number) => {
        const i = Math.round(progress * (stops.length - 1));
        if (i === current) return;
        current = i;
        stops.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      };

      let progress = 0;
      const ctx = gsap.context(() => {
        const range = { trigger: el, start: "top top", end: "bottom bottom", invalidateOnRefresh: true };
        const move = gsap.to(track, {
          x: () => -(track.scrollWidth - view.clientWidth),
          ease: "none",
          scrollTrigger: { ...range, scrub: 0.5, onUpdate: (st) => mark(st.progress) },
        });
        progress = move.scrollTrigger?.progress ?? 0;
        gsap.fromTo(el.querySelector("[data-fill]"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { ...range, scrub: 0.9 } });

        el.querySelectorAll<HTMLElement>("[data-item]").forEach((item, i) => {
          const year = item.querySelector("[data-year]");
          const photo = item.querySelector<HTMLElement>("[data-photo]");
          const sw = item.querySelector("[data-sw]");
          const across = { trigger: item, containerAnimation: move, start: "left right", end: "right left", scrub: true };
          if (year) gsap.fromTo(year, { xPercent: 20, scale: 1.2 }, { xPercent: -20, scale: 0.8, ease: "none", scrollTrigger: across });
          if (photo) {
            const drift = () => DEPTH[i % DEPTH.length] * window.innerWidth;
            gsap.fromTo(photo, { x: () => drift() }, { x: () => -drift(), ease: "none", scrollTrigger: { ...across, invalidateOnRefresh: true } });
          }
          if (photo && sw) gsap.fromTo(sw, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: photo, containerAnimation: move, start: "left 82%", end: "center 55%", scrub: true } });
        });
      }, el);
      mark(progress);

      revert = () => {
        ctx.revert();
        el.removeAttribute("data-live");
        stops.forEach((b) => b.removeAttribute("aria-current"));
      };
    };

    const io = new IntersectionObserver(
      (entries) => {
        near = entries.some((e) => e.isIntersecting);
        void sync();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    const onChange = () => void sync();
    mq.addEventListener("change", onChange);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onChange);
      token++;
      revert?.();
      revert = null;
    };
  }, []);

  /** Rail buttons: scroll the page to the point where milestone i is centred. */
  const go = (i: number) => {
    const el = root.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + (n > 1 ? i / (n - 1) : 0) * (el.offsetHeight - window.innerHeight);
    const lenis = (window as LenisWindow).__lenis;
    if (lenis) lenis.scrollTo(y);
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={root} className={s.root} style={{ "--n": n } as CSSProperties}>
      <div
        data-view
        className={s.view}
        onScroll={(e) => {
          // Focus or find-in-page can scroll the clipped stage sideways: keep it at 0 while the script drives it.
          if (root.current?.hasAttribute("data-live") && e.currentTarget.scrollLeft !== 0) e.currentTarget.scrollLeft = 0;
        }}
      >
        <ol data-track data-no-anim aria-label={label} className={s.track}>
          {items.map((m, i) => (
            <li key={m.title} data-item data-pos={i % 3} className={s.item}>
              <div className={s.yearBox}>
                <p data-year className={cn(s.year, !m.year && s.open)}>
                  {m.year ?? "Jahr offen"}
                </p>
                {!m.year && (
                  <p className={s.note}>
                    <Pruefen>{m.pruefen ?? "Jahr"}</Pruefen>
                  </p>
                )}
              </div>
              <div className={s.body}>
                <h3 className="text-h3 font-bold">{m.title}</h3>
                <p className="mt-3 text-lg text-ink-700">{m.text}</p>
                {m.year && m.pruefen && (
                  <p className={s.note}>
                    <Pruefen>{m.pruefen}</Pruefen>
                  </p>
                )}
              </div>
              <div data-photo className={s.photo}>
                {m.image ? (
                  <div className="relative isolate size-full overflow-hidden rounded-card bg-kalk">
                    <Img image={m.image} sizes="(min-width: 1024px) 28vw, 90vw" className="absolute inset-0" />
                    <div data-sw aria-hidden className={s.sw}>
                      <Img image={{ ...m.image, alt: "" }} sizes="(min-width: 1024px) 28vw, 90vw" className="absolute inset-0" imgClassName="grayscale" />
                    </div>
                  </div>
                ) : (
                  <FotoPlatz motif={i} className="size-full">
                    <div data-sw aria-hidden className={s.sw}>
                      <FotoMotiv motif={i} />
                    </div>
                  </FotoPlatz>
                )}
              </div>
            </li>
          ))}
        </ol>

        <nav aria-label="Zu einer Station springen" className={s.rail}>
          <div className="relative">
            <span aria-hidden className="absolute inset-x-0 top-[0.4375rem] h-[3px] -translate-y-1/2 bg-fuge" />
            <span data-fill aria-hidden className="absolute inset-x-0 top-[0.4375rem] h-[3px] origin-left -translate-y-1/2 bg-kupfer" style={{ transform: "scaleX(0)" }} />
            <ol className="relative flex justify-between">
              {items.map((m, i) => (
                <li key={m.title} className="flex">
                  <button
                    type="button"
                    data-stop
                    onClick={() => go(i)}
                    aria-label={`${m.year ?? "Jahr offen"}: ${m.title}`}
                    className={cn(
                      "group/stop flex min-h-11 min-w-11 flex-col gap-2 text-schiefer aria-[current]:text-ink",
                      i === 0 ? "items-start" : i === n - 1 ? "items-end" : "items-center",
                    )}
                  >
                    <span
                      aria-hidden
                      className="size-3.5 rounded-full border-2 border-schiefer bg-keramik transition-[transform,background-color,border-color] duration-(--duration-short) ease-(--ease-snap) group-hover/stop:scale-125 group-aria-[current]/stop:border-kupfer group-aria-[current]/stop:bg-kupfer"
                    />
                    <span aria-hidden className="figure text-sm">
                      {m.year ?? "Jahr offen"}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      </div>
    </div>
  );
}
