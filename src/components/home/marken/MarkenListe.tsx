"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { useFinePointer, useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import styles from "./marken.module.css";

export type MarkenTrade = "bad" | "heizung" | "haustechnik";
export type MarkenBrands = Record<MarkenTrade, { name: string; href: string }[]>;

const TRADES: { id: MarkenTrade; label: string; swatch: string }[] = [
  { id: "bad", label: "Bad", swatch: styles.keramik },
  { id: "heizung", label: "Heizung", swatch: styles.kupfer },
  { id: "haustechnik", label: "Haustechnik", swatch: styles.stein },
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Home › Marken: brand names as large type, grouped by trade; each links to the service page where the brand is used.
 * Mouse: the letters spread slightly and a material swatch (ceramic / copper / stone) trails the pointer with lag.
 * Touch: the swatch sits beside the trade name. Reduced motion: underline only.
 */
export function MarkenListe({ brands }: { brands: MarkenBrands }) {
  const wrap = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const fine = useFinePointer();

  useEffect(() => {
    const root = wrap.current;
    const sw = trail.current;
    if (!root || !sw || reduced || !fine) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let active = false;
    let placed = false;

    const tick = () => {
      const dx = tx - x;
      const dy = ty - y;
      x += dx * 0.14;
      y += dy * 0.14;
      sw.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${clamp(dx * 0.05, -7, 7).toFixed(2)}deg)`;
      raf = active || Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4 ? requestAnimationFrame(tick) : 0;
    };
    /** clientX / clientY of the point the swatch follows */
    const aim = (cx: number, cy: number) => {
      const r = root.getBoundingClientRect();
      tx = clamp(cx - r.left + 22, 0, Math.max(0, r.width - sw.offsetWidth));
      ty = cy - r.top + 26;
      if (!placed) {
        x = tx;
        y = ty;
        placed = true;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const linkOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLAnchorElement>("a[data-trade]") : null);
    const show = (a: HTMLAnchorElement) => {
      sw.dataset.trade = a.dataset.trade ?? "";
      sw.dataset.on = "true";
      active = true;
    };
    const hide = () => {
      active = false;
      sw.dataset.on = "false";
    };

    const onOver = (e: PointerEvent) => {
      const a = linkOf(e.target);
      if (!a || e.pointerType !== "mouse") return;
      show(a);
      aim(e.clientX, e.clientY);
    };
    const onMove = (e: PointerEvent) => {
      if (active && e.pointerType === "mouse") aim(e.clientX, e.clientY);
    };
    const onOut = (e: PointerEvent) => {
      const a = linkOf(e.target);
      if (!a || (e.relatedTarget instanceof Node && a.contains(e.relatedTarget))) return;
      hide();
    };
    const onFocus = (e: FocusEvent) => {
      const a = linkOf(e.target);
      if (!a || !a.matches(":focus-visible")) return;
      const r = a.getBoundingClientRect();
      show(a);
      aim(r.left + r.width / 2, r.bottom - 12);
    };
    const onBlur = (e: FocusEvent) => {
      if (linkOf(e.target)) hide();
    };

    root.addEventListener("pointerover", onOver);
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerout", onOut);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("focusout", onBlur);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerout", onOut);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("focusout", onBlur);
      sw.dataset.on = "false";
    };
  }, [reduced, fine]);

  return (
    <div ref={wrap} className="relative">
      <dl className="border-t border-ink">
        {TRADES.map((t) =>
          brands[t.id].length === 0 ? null : (
            <div key={t.id} className="grid gap-2 border-b border-fuge py-4 lg:grid-cols-[12rem_1fr] lg:items-baseline">
              <dt className="label flex items-center gap-3 text-schiefer">
                <span aria-hidden className={cn(styles.inline, t.swatch)} />
                {t.label}
              </dt>
              <dd className="flex flex-wrap items-baseline text-[clamp(1.15rem,0.9rem+1.15vw,1.9rem)] font-bold leading-snug tracking-[-0.01em]">
                {brands[t.id].map((br, i) => {
                  const chars = Array.from(br.name);
                  return (
                    <span key={br.name} className="inline-flex items-baseline">
                      <Link href={br.href} data-trade={t.id} className={cn(styles.link, "inline-flex min-h-11 items-center whitespace-nowrap")}>
                        <span className="sr-only">{br.name}</span>
                        <span aria-hidden>
                          {chars.map((c, n) => (
                            <span key={n} className={styles.char} style={{ "--d": n - (chars.length - 1) / 2 } as CSSProperties}>
                              {c}
                            </span>
                          ))}
                        </span>
                      </Link>
                      {i < brands[t.id].length - 1 && (
                        <span aria-hidden className="mx-2 font-normal text-fuge sm:mx-3">
                          /
                        </span>
                      )}
                    </span>
                  );
                })}
              </dd>
            </div>
          ),
        )}
      </dl>
      <div ref={trail} aria-hidden className={styles.trail} data-on="false">
        <div className={styles.trailInner}>
          <span className={styles.keramik} />
          <span className={styles.kupfer} />
          <span className={styles.stein} />
        </div>
      </div>
    </div>
  );
}
