"use client";

import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

/** Scroll-snap slider with "Vorheriger Slide" / "Nächster Slide" buttons (keyboard + touch friendly). */
export function NewsSlider({ children, label }: { children: ReactNode; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 24), behavior: "smooth" });
  };
  return (
    <div>
      <div className="mb-8 flex justify-end gap-3">
        <button type="button" aria-label="Vorheriger Slide" onClick={() => scroll(-1)} className="grid size-12 place-items-center rounded-chip border border-ink transition-colors hover:bg-ink hover:text-keramik">
          <Icon name="arrow-up" className="size-5 -rotate-90" />
        </button>
        <button type="button" aria-label="Nächster Slide" onClick={() => scroll(1)} className="grid size-12 place-items-center rounded-chip border border-ink transition-colors hover:bg-ink hover:text-keramik">
          <Icon name="arrow-up" className="size-5 rotate-90" />
        </button>
      </div>
      <ul
        ref={track}
        aria-label={label}
        data-lenis-prevent-wheel
        className="-mx-[clamp(1.25rem,4vw,4rem)] flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-[clamp(1.25rem,4vw,4rem)] px-[clamp(1.25rem,4vw,4rem)] pb-4 [scrollbar-width:none]"
      >
        {children}
      </ul>
    </div>
  );
}
