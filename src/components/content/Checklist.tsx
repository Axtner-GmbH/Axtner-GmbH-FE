"use client";

import { usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Tickable checklist for the guides: the ticks stay in this browser (localStorage, nothing is sent),
 * a pipe shows the progress, and the list can be printed for the appointment.
 * The items are rendered on the server and passed in as nodes.
 */
const EVENT = "axtner:checklist";

function read(key: string) {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function Checklist({ id, title, items }: { id: string; title?: string; items: { key: string; node: ReactNode }[] }) {
  const pathname = usePathname();
  const key = `axtner_checkliste:${pathname}:${id}`;
  const subscribe = useCallback((cb: () => void) => {
    window.addEventListener("storage", cb);
    window.addEventListener(EVENT, cb);
    return () => {
      window.removeEventListener("storage", cb);
      window.removeEventListener(EVENT, cb);
    };
  }, []);
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => "",
  );
  const done = new Set(raw ? raw.split(",").map(Number) : []);
  const count = items.filter((_, i) => done.has(i)).length;
  const write = (next: Set<number>) => {
    try {
      if (next.size) window.localStorage.setItem(key, [...next].join(","));
      else window.localStorage.removeItem(key);
    } catch {
      /* private mode: the ticks simply do not persist */
    }
    window.dispatchEvent(new Event(EVENT));
  };
  const all = count === items.length;

  return (
    <div className="not-prose rounded-card border border-schiefer/40 bg-keramik p-6 font-sans md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        {title && <p className="font-display text-lg font-bold text-ink">{title}</p>}
        <p className="text-sm font-semibold tabular-nums text-schiefer" aria-live="polite">
          {all ? "Alles erledigt" : `${count} von ${items.length} erledigt`}
        </p>
      </div>
      <div aria-hidden className="mt-3 h-[3px] bg-fuge">
        <div className="h-full origin-left bg-wasser transition-transform duration-(--duration-medium) ease-(--ease-flow)" style={{ transform: `scaleX(${items.length ? count / items.length : 0})` }} />
      </div>
      <ul className="mt-5 space-y-1">
        {items.map((it, i) => {
          const on = done.has(i);
          return (
            <li key={it.key}>
              <label className="group/c -mx-2 flex cursor-pointer gap-3 rounded-chip px-2 py-2 transition-colors duration-(--duration-micro) hover:bg-kalk has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => {
                    const next = new Set(done);
                    if (on) next.delete(i);
                    else next.add(i);
                    write(next);
                  }}
                  className="sr-only"
                />
                <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-chip border-2 transition-[background-color,border-color,transform] duration-(--duration-short) ease-(--ease-snap) group-active/c:scale-90", on ? "border-wasser bg-wasser text-white" : "border-ink text-transparent")}>
                  <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5">
                    <path d="M4 12l5 5L20 6" />
                  </svg>
                </span>
                <span className={cn("transition-colors duration-(--duration-short)", on && "text-schiefer line-through decoration-schiefer/50")}>{it.node}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div data-noprint className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-fuge pt-4 text-sm font-semibold">
        <button type="button" onClick={() => window.print()} className="text-wasser underline underline-offset-4 hover:decoration-2">
          Liste drucken
        </button>
        {count > 0 && (
          <button type="button" onClick={() => write(new Set())} className="text-schiefer underline underline-offset-4 hover:text-ink">
            Zurücksetzen
          </button>
        )}
        <span className="text-xs font-normal text-schiefer sm:ml-auto">Ihre Haken bleiben nur in diesem Browser gespeichert.</span>
      </div>
    </div>
  );
}
