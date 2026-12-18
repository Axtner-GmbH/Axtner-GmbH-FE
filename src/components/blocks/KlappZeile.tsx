"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A row that is folded on phones and always open from lg on. The content is in the server HTML either way
 * (search engines, no JavaScript on desktop); only the height changes. Parent: an <li>.
 */
export function KlappZeile({ name, titel, children, offen = false, className }: { /** names the button for screen readers */ name: string; titel: ReactNode; children: ReactNode; offen?: boolean; className?: string }) {
  const [auf, setAuf] = useState(offen);
  const id = useId();
  return (
    <div className={className}>
      <div className="relative">
        {titel}
        {/* the whole title row is the button on phones; the text itself stays a normal heading for desktop and screen readers */}
        <button
          type="button"
          aria-expanded={auf}
          aria-controls={id}
          onClick={() => setAuf(!auf)}
          className="absolute -inset-y-3 inset-x-0 flex items-center justify-end lg:hidden"
        >
          <span className="sr-only">{auf ? "Zuklappen" : "Mehr lesen"}: {name}</span>
          <svg viewBox="0 0 16 16" aria-hidden className={cn("size-4 transition-transform duration-(--duration-medium) ease-snap motion-reduce:transition-none", auf && "rotate-45")}>
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.75" />
          </svg>
        </button>
      </div>
      <div
        id={id}
        className={cn(
          "grid transition-[grid-template-rows] duration-(--duration-medium) ease-settle motion-reduce:transition-none lg:grid-rows-[1fr]",
          auf ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className={cn("overflow-hidden lg:visible", !auf && "invisible")}>{children}</div>
      </div>
    </div>
  );
}
