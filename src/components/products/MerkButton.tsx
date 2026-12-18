"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { MerkEintrag } from "@/lib/produkte/merkeintrag";
import { merken, MERKLISTE_MAX, useMerkliste } from "@/lib/produkte/merkliste";
import { cn } from "@/lib/utils";

/** A tag on a string, as it hangs on goods put aside for a customer. Filled = on the list. */
export function MerkIcon({ voll, className }: { voll?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round">
      <path d="M6 3.5h12v17l-6-4.6-6 4.6z" fill={voll ? "currentColor" : "none"} />
    </svg>
  );
}

/**
 * Puts a product on the Merkliste or takes it off again. `kompakt`: the 44 px button on product cards; otherwise the
 * button with text on the product page, followed by the way to the list.
 */
export function MerkButton({ produkt, kompakt = false }: { produkt: MerkEintrag; kompakt?: boolean }) {
  const liste = useMerkliste();
  const drauf = liste.some((e) => e.slug === produkt.slug);
  const [voll, setVoll] = useState(false);
  const klick = () => setVoll(!merken(produkt));
  const meldung = (
    <span role="status" className={kompakt ? "absolute right-2 top-14 z-10 max-w-40 rounded-chip bg-ink px-2 py-1 text-xs text-keramik empty:hidden" : "basis-full text-sm font-semibold text-signal empty:hidden"}>
      {voll && `Ihre Merkliste ist voll (${MERKLISTE_MAX} Produkte).`}
    </span>
  );

  if (kompakt)
    return (
      <>
        <button
          type="button"
          onClick={klick}
          aria-pressed={drauf}
          aria-label={`${produkt.name} merken`}
          title={drauf ? "Von der Merkliste nehmen" : "Merken"}
          className={cn(
            "absolute right-1.5 top-1.5 z-10 grid size-11 place-items-center rounded-card border transition-[color,background-color,transform] duration-(--duration-micro) ease-(--ease-snap) active:scale-90",
            drauf ? "border-ink bg-ink text-keramik" : "border-fuge bg-keramik/95 text-ink hover:border-ink",
          )}
        >
          <MerkIcon voll={drauf} />
        </button>
        {meldung}
      </>
    );

  return (
    <>
      <button type="button" onClick={klick} className={buttonClass(drauf ? "dark" : "outline")}>
        <MerkIcon voll={drauf} className="size-4" />
        {drauf ? "Gemerkt" : "Merken"}
        {drauf && <span className="sr-only">, von der Merkliste nehmen</span>}
      </button>
      {liste.length > 0 && (
        <Link href="/produkte/merkliste" className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
          Merkliste ansehen ({liste.length})
        </Link>
      )}
      {meldung}
    </>
  );
}

/** Link to the list with the number of products. `immer`: also while the list is empty. */
export function MerklisteLink({ immer = false, className }: { immer?: boolean; className?: string }) {
  const n = useMerkliste().length;
  if (!n && !immer) return null;
  return (
    <Link href="/produkte/merkliste" className={cn("inline-flex min-h-11 items-center gap-2 font-semibold", className)}>
      <MerkIcon voll={n > 0} />
      Merkliste
      <span className="tabular-nums">
        <span aria-hidden>({n})</span>
        <span className="sr-only">, {n === 1 ? "1 Produkt" : `${n} Produkte`}</span>
      </span>
    </Link>
  );
}

/** Stays at the bottom edge while its section is in view, in the free space between the two corner buttons. */
export function MerklistePille({ children }: { children?: React.ReactNode }) {
  const n = useMerkliste().length;
  if (!n && !children) return null;
  return (
    <div className={cn("pointer-events-none sticky bottom-20 z-30 mt-8 flex justify-center md:bottom-5", !n && "lg:hidden")}>
      <div className="pointer-events-auto flex divide-x divide-keramik/25 overflow-hidden rounded-float bg-ink text-sm text-keramik shadow-3">
        {children}
        <MerklisteLink className="px-4 underline-offset-4 hover:underline focus-visible:-outline-offset-4 focus-visible:outline-keramik" />
      </div>
    </div>
  );
}
