"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { ablauf } from "@/content/home/ablauf";
import { cn } from "@/lib/utils";
import { AblaufIcon } from "./AblaufIcon";
import styles from "./ablauf.module.css";

/**
 * Home section "Vom ersten Anruf bis zum fertigen Bad".
 * Large screens: the photo of the current step stays in view on the left (position: sticky, normal scrolling, no pinning),
 * the six steps scroll past on the right; the step in the middle of the screen is the current one and its photo fades in.
 * Small screens: the six steps are a swipe row of cards, each with its own photo.
 * Without JavaScript and with reduced motion every step is fully readable; photos then switch without a fade.
 */
export function Ablauf() {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const total = ablauf.steps.length;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const steps = [...root.querySelectorAll<HTMLElement>("[data-schritt]")];
    root.dataset.ready = "true";
    // the step that crosses the middle band of the screen becomes the current one
    const current = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-46% 0px -46% 0px" },
    );
    // each step rises into view once
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.seen = "true";
          seen.unobserve(e.target);
        }
      },
      { threshold: 0.2 },
    );
    for (const li of steps) {
      li.dataset.seen = "false";
      current.observe(li);
      seen.observe(li);
    }
    return () => {
      current.disconnect();
      seen.disconnect();
      delete root.dataset.ready;
      for (const li of steps) delete li.dataset.seen;
    };
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="ablauf-titel" className="group/ablauf section-y relative bg-kalk">
      <div aria-hidden className={styles.raster} />
      <div className="container-x relative">
        <h2 id="ablauf-titel" data-anim="up" className="max-w-3xl text-h2 font-bold">
          {ablauf.title}
        </h2>
        <p data-anim="up" style={{ "--i": 1 } as CSSProperties} className="measure mt-3 text-lg text-ink-700">{ablauf.intro}</p>

        <div className="mt-6 grid gap-x-16 lg:mt-10 lg:grid-cols-[1fr_1fr]">
          {/* Photo stage (large screens): stays in view while the steps scroll past */}
          <div aria-hidden className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-ink shadow-3">
                {ablauf.steps.map((step, i) => (
                  <Img
                    key={step.title}
                    image={{ ...step.image, alt: "" }}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className={cn(
                      "!absolute inset-0 transition-[opacity,scale] duration-(--duration-scene) ease-(--ease-flow) motion-reduce:transition-none",
                      i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
                    )}
                  />
                ))}
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink/85 to-transparent" />
                <p className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-keramik">
                  <span className="text-xl font-bold leading-tight">{ablauf.steps[active]?.title}</span>
                  <span className="figure shrink-0 text-5xl leading-none tabular-nums">
                    {active + 1}
                    <span className="text-xl text-keramik/70"> / {total}</span>
                  </span>
                </p>
              </div>
              {/* progress: one segment per step */}
              <div className="mt-4 flex gap-1.5">
                {ablauf.steps.map((step, i) => (
                  <span key={step.title} className={cn("h-1 flex-1 rounded-full transition-colors duration-(--duration-medium)", i <= active ? "bg-signal" : "bg-fuge")} />
                ))}
              </div>
            </div>
          </div>

          <ol className="wisch relative min-w-0 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-1 lg:gap-0">
            {ablauf.steps.map((step, i) => (
              <li
                key={step.title}
                data-schritt
                data-index={i}
                data-on={i === active}
                className={cn(
                  "group relative flex flex-col transition-[opacity,translate] duration-(--duration-scene) ease-(--ease-settle) max-lg:rounded-card max-lg:bg-white max-lg:p-4 max-lg:ring-1 max-lg:ring-fuge lg:justify-center lg:border-l-2 lg:py-5 lg:pl-10 motion-reduce:transition-none",
                  "data-[seen=false]:translate-y-8 data-[seen=false]:opacity-0 motion-reduce:data-[seen=false]:translate-y-0 motion-reduce:data-[seen=false]:opacity-100",
                  i <= active ? "lg:border-ink" : "lg:border-fuge",
                  "lg:group-data-[ready=true]/ablauf:data-[on=false]:opacity-45 motion-reduce:lg:group-data-[ready=true]/ablauf:data-[on=false]:opacity-100",
                )}
              >
                {/* photo with the step (small screens) */}
                <Img image={step.image} sizes="100vw" className="mb-4 aspect-[16/10] rounded-chip lg:hidden" />
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full border-[1.5px] transition-colors duration-(--duration-medium) lg:absolute lg:-left-[21px] lg:top-1/2 lg:-translate-y-1/2",
                      i <= active ? "border-ink bg-ink text-keramik" : "border-ink/40 bg-keramik text-schiefer",
                      i === active && "lg:border-signal lg:bg-signal",
                    )}
                  >
                    <AblaufIcon name={step.icon} />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-schiefer">
                    Schritt {i + 1} von {total}
                  </p>
                </div>
                <h3 className="mt-3 text-xl font-bold leading-tight tracking-tight lg:mt-1 lg:text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-xl text-ink-700">{step.text}</p>
                {step.link && (
                  <p className="mt-auto pt-1">
                    <Link href={step.link.href} className="inline-flex min-h-11 items-center gap-2 font-bold">
                      <span className="underline decoration-signal decoration-2 underline-offset-8">{step.link.label}</span>
                      <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-signal">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
