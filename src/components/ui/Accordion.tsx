"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/** Accessible accordion (button per question, aria-expanded/controls). Height via grid rows 0fr→1fr. */
export function Accordion({ items, defaultOpen = 0, dark }: { items: { title: string; content: React.ReactNode }[]; defaultOpen?: number | null; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const id = useId();
  return (
    <ul className={cn("divide-y border-y", dark ? "divide-keramik/15 border-keramik/15" : "divide-fuge border-fuge")}>
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={it.title}>
            <h3>
              <button
                type="button"
                id={`${id}-b${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold"
              >
                {it.title}
                <span
                  aria-hidden
                  className={cn(
                    "grid size-8 shrink-0 place-items-center transition-transform duration-[var(--duration-medium)] ease-snap",
                    isOpen && "rotate-45",
                    dark ? "text-keramik" : "text-ink",
                  )}
                >
                  <svg viewBox="0 0 16 16" className="size-4">
                    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.75" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={`${id}-p${i}`}
              role="region"
              aria-labelledby={`${id}-b${i}`}
              className={cn("grid transition-[grid-template-rows] duration-[var(--duration-medium)] ease-settle", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
            >
              <div className={cn("overflow-hidden", !isOpen && "invisible")}>
                <div className={cn("measure pb-6 pr-14 leading-relaxed", dark ? "text-keramik/80" : "text-ink")}>{it.content}</div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
