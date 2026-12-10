"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";

/** Horizontal style gallery: native swipe with snap points, mouse drag, arrow keys and two buttons. Images open as they slide in. */
export function StilGalerie({ items, cta, href, label, action, children }: { items: { title: string; text?: string; image: ImageRef }[]; cta: string; href: string; label: string; action?: ReactNode; children?: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const step = (d: number) => list.current?.scrollBy({ left: d * (list.current.clientWidth * 0.7), behavior: "smooth" });
  return (
    <div>
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">{children}</div>
        <div className="flex flex-wrap items-center gap-3">
          {action}
            <div className="flex gap-2">
              {([-1, 1] as const).map((d) => (
                <button key={d} type="button" onClick={() => step(d)} aria-label={d < 0 ? "Vorherige Stile" : "Weitere Stile"} className="grid size-12 place-items-center rounded-chip border border-ink transition-colors duration-(--duration-short) hover:bg-ink hover:text-keramik active:scale-[0.94]">
                  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : undefined }}>
                    <path d="M1 8h13M9 3l5 5-5 5" />
                  </svg>
                </button>
              ))}
            </div>
        </div>
      </div>
      <div className="container-x">
      <ul
        ref={list}
        tabIndex={0}
        aria-label={label}
        className="mt-10 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-4 [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") (e.preventDefault(), step(1));
          if (e.key === "ArrowLeft") (e.preventDefault(), step(-1));
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !list.current) return;
          drag.current = { x: e.clientX, left: list.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !list.current) return;
          if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
          if (d.moved) {
            list.current.style.scrollSnapType = "none";
            list.current.scrollLeft = d.left - (e.clientX - d.x);
          }
        }}
        onPointerUp={() => {
          if (list.current) list.current.style.scrollSnapType = "";
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerLeave={() => {
          if (list.current) list.current.style.scrollSnapType = "";
          drag.current = null;
        }}
        onClickCapture={(e) => {
          // a drag is not a click on the link under the pointer
          if (drag.current?.moved) (e.preventDefault(), e.stopPropagation());
        }}
      >
        {items.map((it) => (
          <li key={it.title} className="relative w-[74vw] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]">
            <div className="reveal-x overflow-hidden rounded-card">
              <Img image={it.image} sizes="(min-width: 1024px) 24rem, 74vw" className="pointer-events-none aspect-[4/5] select-none" />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <p className="text-h3 font-bold">{it.title}</p>
              <Link href={href} draggable={false} className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                {cta}
                <span className="sr-only">: {it.title}</span>
              </Link>
            </div>
            {it.text && <p className="mt-1 text-schiefer">{it.text}</p>}
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}
