import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One look for every real sequence on the site (process steps, application, what happens after an enquiry):
 * the pipe with a numbered joint per step. Numbers stand only where the order matters; lists of benefits or
 * options never use it.
 *
 *   senkrecht    the pipe runs down on the left (default, phones always)
 *   waagerecht   from lg on the pipe runs across and the steps hang below it
 *   kompakt      one-line steps beside a form
 */
export type Schritt = { title: string; text?: ReactNode; dauer?: string };

export type Ton = "wasser" | "kupfer" | "schiefer" | "ink";
const LINIE: Record<Ton, string> = { wasser: "bg-wasser", kupfer: "bg-kupfer", schiefer: "bg-[#8fa3b5]", ink: "bg-ink" };
const RAND: Record<Ton, string> = { wasser: "border-wasser", kupfer: "border-kupfer", schiefer: "border-[#8fa3b5]", ink: "border-ink" };

/** The numbered joint. Decorative: the order is read from the <ol>. */
export function Marke({ nr, ton = "ink", dunkel, className }: { nr: number; ton?: Ton; dunkel?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("figure grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold", dunkel ? "bg-ink text-keramik" : "bg-keramik text-ink", RAND[ton], className)}
    >
      {nr}
    </span>
  );
}

/** The pipe between two joints of a vertical sequence (parent: relative). */
export function Rohr({ ton = "ink", className }: { ton?: Ton; className?: string }) {
  return <span aria-hidden className={cn("absolute bottom-0 left-[1.125rem] top-9 w-[2px] -translate-x-1/2 opacity-40", LINIE[ton], className)} />;
}

export function Schritte({
  items,
  ton = "ink",
  richtung = "senkrecht",
  kompakt = false,
  titel: Titel = "h3",
  className,
}: {
  items: Schritt[];
  ton?: Ton;
  richtung?: "senkrecht" | "waagerecht";
  kompakt?: boolean;
  /** heading level of the step titles; "p" where the section has no heading structure of its own */
  titel?: "h3" | "h4" | "p";
  className?: string;
}) {
  const quer = richtung === "waagerecht";
  return (
    <ol className={cn("grid", quer && "lg:grid-flow-col lg:auto-cols-fr lg:gap-8", className)}>
      {items.map((s, i) => {
        const letzter = i === items.length - 1;
        return (
          <li key={s.title} className={cn("relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4", !letzter && (kompakt ? "pb-4" : "pb-7"), quer && "lg:block lg:pb-0")}>
            {!letzter && <Rohr ton={ton} className={cn(quer && "lg:bottom-auto lg:left-9 lg:right-[-2rem] lg:top-[1.125rem] lg:h-[2px] lg:w-auto lg:-translate-y-1/2 lg:translate-x-0")} />}
            <Marke nr={i + 1} ton={ton} />
            <div className={cn("pt-1", quer && "lg:pt-5")}>
              {kompakt ? (
                <p className="pt-0.5 text-ink-700">{s.title}</p>
              ) : (
                <Titel className="font-display text-xl font-bold text-ink">
                  {s.title}
                  {s.dauer && <span className="ml-3 rounded-chip bg-kalk px-2 py-0.5 align-middle text-xs font-semibold text-schiefer">{s.dauer}</span>}
                </Titel>
              )}
              {s.text && <div className="mt-1.5 text-ink-700">{s.text}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
