"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { haus, type HausFlow, type HausTeilId } from "@/content/home/haus";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import { HausZeichnung } from "./HausZeichnung";
import { nearViewport, type GsapModule } from "./naheBereich";
import styles from "./haus.module.css";

/**
 * Home section 4 "So arbeitet Ihre Haustechnik".
 * Server render and reduced motion: the finished house plus the list (native <details>, readable and usable without JS).
 * With motion: the house assembles once, layer by layer, when it comes into view (no pinning, no scroll-jacking).
 * Scrolling through the section opens the items one after another (until the visitor clicks one).
 * Selecting a part lights it up, the connected pipes carry heat or water, the rest steps back.
 */

const BADGE_ON: Record<HausFlow, string> = { waerme: "border-kupfer bg-kupfer text-keramik", wasser: "border-wasser bg-wasser text-keramik" };

function buildAssembly({ gsap, ScrollTrigger }: GsapModule, root: HTMLElement, track: HTMLElement, state: { played: boolean }) {
  const q = gsap.utils.selector(root);

  /** the floor is there from the start; walls are set down, pipes are drawn, then the devices are put in place one after another */
  const assemble = (hold: number) => {
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.from(q("[data-wall]"), { y: -64, opacity: 0, duration: 0.4, stagger: 0.06 }, 0)
      .fromTo(q("[data-pipe]"), { strokeDashoffset: 1.02, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, duration: 0.35, stagger: 0.04, ease: "none" }, "-=0.15")
      .from(q("[data-device]"), { y: -40, opacity: 0, duration: 0.35, stagger: 0.16, ease: "back.out(1.5)" }, "-=0.05")
      .from(q("[data-marker]"), { opacity: 0, duration: 0.2, stagger: 0.16 }, "<0.15");
    const built = tl.duration();
    if (hold > 0) tl.to({}, { duration: hold });
    const ratio = built / tl.duration();
    tl.eventCallback("onUpdate", () => {
      root.dataset.assembled = String(tl.progress() >= ratio - 0.001);
    });
    return tl;
  };

  const mm = gsap.matchMedia();
  mm.add("all", () => {
    if (state.played) return;
    root.dataset.assembled = "false";
    const tl = assemble(0);
    tl.eventCallback("onComplete", () => {
      state.played = true;
    });
    ScrollTrigger.create({ trigger: q("[data-zeichnung]")[0] ?? root, start: "top 85%", once: true, animation: tl });
    return () => {
      root.dataset.assembled = "true";
    };
  });

  return () => {
    mm.revert();
    root.dataset.assembled = "true";
  };
}

export function HausTechnik() {
  const [active, setActive] = useState<HausTeilId | null>(haus.items[0]?.id ?? null);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || reduced) return;
    const state = { played: false };
    return nearViewport(
      root,
      (mod) => buildAssembly(mod, root, track, state),
      (near) => {
        root.dataset.near = String(near);
      },
    );
  }, [reduced]);

  // While scrolling through the section the items open one after another (1 to 6), each lighting up its part of the
  // house. A click on an item hands control to the visitor and stops this.
  const manual = useRef(false);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const n = haus.items.length;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (manual.current) return;
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.7 - r.top) / Math.max(1, r.height - vh * 0.2);
      if (p < 0 || p > 1) return;
      const id = haus.items[Math.min(n - 1, Math.floor(p * n))]?.id;
      if (id) setActive((cur) => (cur === id ? cur : id));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="haus-titel" data-assembled="true" data-near="false" className={cn("section-y bg-keramik", styles.root)}>
      <div ref={trackRef} className={styles.track}>
        <div className={styles.stage}>
          <div className="container-x grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start xl:gap-x-16">
            <header data-anim="right" className="lg:col-start-2 lg:row-start-1">
              <h2 id="haus-titel" className="text-h2 font-bold">
                {haus.title}
              </h2>
              <p className="measure mt-3 text-ink-700">{haus.intro}</p>
            </header>

            <figure data-zeichnung className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
              <HausZeichnung items={haus.items} active={active} onSelect={(id) => {
                  manual.current = true;
                  setActive(id);
                }} label={haus.drawingAlt} className={cn("block h-auto w-full", styles.drawing)} />
              <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-schiefer">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-1 w-6 rounded-full bg-linear-to-r from-kupfer to-signal" /> Wärme
                </span>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-1 w-6 rounded-full bg-wasser" /> Wasser
                </span>
                <span className="basis-full lg:basis-auto">{haus.note}</span>
              </figcaption>
            </figure>

            <ul className="border-t border-fuge lg:col-start-2 lg:row-start-2">
              {haus.items.map((it, i) => {
                const on = active === it.id;
                return (
                  <li key={it.id} className="border-b border-fuge">
                    <details
                      name="haus-teil"
                      open={on}
                      onToggle={(e) => {
                        const open = e.currentTarget.open;
                        setActive((cur) => (open ? it.id : cur === it.id ? null : cur));
                      }}
                      className="group"
                    >
                      <summary
                        onClick={() => {
                          manual.current = true;
                        }}
                        className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
                        <span
                          aria-hidden
                          className={cn(
                            "figure grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] text-xs",
                            on ? BADGE_ON[it.flow] : "border-ink bg-keramik text-ink",
                          )}
                        >
                          {i + 1}
                        </span>
                        <span className="grow text-lg leading-tight font-bold">{it.label}</span>
                        <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 text-schiefer transition-transform duration-(--duration-short) ease-(--ease-settle) group-open:rotate-180">
                          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </summary>
                      <div className="pr-6 pb-4 pl-10">
                        <p className="text-ink-700">{it.text}</p>
                        <Link href={it.href} className="mt-1 inline-flex min-h-11 items-center font-semibold text-wasser underline decoration-1 underline-offset-4 hover:decoration-2">
                          {it.link}
                        </Link>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
      <div className="container-x mt-6 lg:mt-8">
        <p className="text-lg text-ink-700">{haus.services.text}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {haus.services.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="group flex min-h-12 items-center justify-between gap-3 rounded-card bg-white px-5 py-3 sm:min-h-14 font-bold shadow-1 ring-1 ring-fuge transition-shadow duration-(--duration-short) hover:shadow-2 hover:ring-ink">
                {l.label}
                <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className="size-4 shrink-0 text-signal transition-transform duration-(--duration-short) group-hover:translate-x-1">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
