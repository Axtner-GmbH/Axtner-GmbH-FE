"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { HomeContent } from "@/content/home";
import type { OpeningHours } from "@/lib/data/types";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";

/**
 * "Wo möchten Sie anfangen?" as an index and a stage.
 * Left: the situations in large type along one continuous pipe (the site's "Leitung"); the active one lights up in
 * its flow colour (water = Bad, copper = Heizung, oak = both, red = urgent).
 * Right (desktop): a large photo stage. Switching fills the new photo in from the bottom, like water rising, and
 * the caption says what happens next and carries the button. The urgent case turns the stage dark with the phone
 * number and the live opening status.
 * Every row is a real link, so the section works without JS; phones get rows with a small photo and the next step.
 */
const LINE = { wasser: "var(--color-wasser)", waerme: "var(--color-kupfer)", beide: "var(--color-eiche)", signal: "var(--color-signal)" } as const;

type Item = HomeContent["situations"][number];

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={className}>
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

export function SituationPicker({
  items,
  phone,
  phoneHref,
  hours,
  children,
}: {
  items: HomeContent["situations"];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
  children?: ReactNode;
}) {
  const [[active, prev], setState] = useState<[number, number]>([0, -1]);
  const pick = (i: number) => setState(([a, p]) => (a === i ? [a, p] : [i, a]));
  const current = items[active];
  const href = (it: Item) => (it.phone ? phoneHref : it.href);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
      <div>
        {children}
        <ul className="relative mt-8 md:mt-10">
          {/* the pipe: one quiet line through all rows; the active row lights its own segment */}
          <span aria-hidden className="absolute inset-y-0 left-0 hidden w-[3px] rounded-full bg-fuge lg:block" />
          {items.map((it, i) => {
            const on = i === active;
            return (
              <li key={it.text} style={{ "--line": LINE[it.flow] } as CSSProperties} className="relative border-t border-fuge last:border-b lg:border-0">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 left-0 hidden w-[3px] origin-top rounded-full bg-(--line) transition-transform duration-(--duration-medium) ease-(--ease-settle) motion-reduce:transition-none lg:block",
                    on ? "scale-y-100" : "scale-y-0",
                  )}
                />
                <Link
                  href={href(it)}
                  onMouseEnter={() => pick(i)}
                  onFocus={() => pick(i)}
                  className="group grid grid-cols-[1fr_5.5rem] items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:grid-cols-[1fr_auto] lg:pl-8"
                >
                  <span>
                    <span
                      className={cn(
                        "block text-xl font-bold leading-tight transition-colors duration-(--duration-short) md:text-2xl lg:text-[1.75rem]",
                        it.phone ? (on ? "text-signal-700" : "text-signal-700 lg:text-signal-700/80") : on ? "text-ink" : "text-ink lg:text-ink/60",
                      )}
                    >
                      {it.text}
                    </span>
                    {/* phones: the next step and the action under the title */}
                    <span className="mt-1.5 block text-sm text-ink-700 lg:hidden">{it.next}</span>
                    <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold lg:hidden">
                      {it.phone ? (
                        <>
                          <Icon name="phone" className="size-4 text-signal" /> {phone}
                        </>
                      ) : (
                        <>
                          {it.action} <Arrow className="size-4" />
                        </>
                      )}
                    </span>
                  </span>
                  {it.image ? (
                    <Img image={it.image} sizes="6rem" className="aspect-square rounded-chip lg:hidden" />
                  ) : (
                    <span aria-hidden className="grid aspect-square place-items-center rounded-chip bg-ink text-signal lg:hidden">
                      <Icon name="phone" className="size-7" />
                    </span>
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      "hidden size-11 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-(--duration-medium) ease-(--ease-settle) motion-reduce:transition-none lg:grid",
                      on ? "border-(--line) bg-(--line) text-white" : "-rotate-45 border-fuge text-ink/40",
                    )}
                  >
                    <Arrow className="size-4" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* the stage (desktop only; the rows above carry the same links and texts) */}
      <div className="relative hidden min-h-[36rem] overflow-hidden rounded-card bg-kalk lg:block">
        {items.map((it, i) => {
          const on = i === active;
          const was = i === prev;
          return (
            <div
              key={it.text}
              aria-hidden={!on}
              className={cn(
                "absolute inset-0 motion-reduce:transition-none",
                on
                  ? "z-20 transition-[clip-path] duration-(--duration-scene) ease-(--ease-flow) [clip-path:inset(0_0_0_0)]"
                  : was
                    ? "z-10 [clip-path:inset(0_0_0_0)]"
                    : "z-0 [clip-path:inset(100%_0_0_0)]",
              )}
            >
              {it.image ? (
                <Img
                  image={it.image}
                  sizes="50vw"
                  className="h-full w-full"
                  imgClassName={cn("transition-transform duration-[1600ms] ease-(--ease-flow) motion-reduce:transition-none", on ? "scale-100" : "scale-110")}
                />
              ) : (
                <div className="flex h-full flex-col justify-center bg-ink px-12 pb-48 text-keramik">
                  <span aria-hidden className="relative flex size-4">
                    <span className="absolute inset-0 animate-ping rounded-full bg-signal/60 motion-reduce:hidden" />
                    <span className="relative size-4 rounded-full bg-signal" />
                  </span>
                  <p className="figure mt-8 text-5xl font-bold xl:text-6xl">{phone}</p>
                  <OpenStatus hours={hours} className="mt-3 text-lg font-semibold text-keramik/85" />
                </div>
              )}
            </div>
          );
        })}

        {/* caption: what happens next, and the button */}
        <div
          aria-hidden
          style={{ "--line": LINE[current.flow] } as CSSProperties}
          className="absolute inset-x-6 bottom-6 z-30 max-w-md rounded-card border-t-[3px] border-(--line) bg-white p-6 shadow-2"
        >
          <p key={active} className="text-lg leading-snug text-ink motion-safe:animate-[hero-settle_420ms_var(--ease-settle)_both]">
            {current.next}
          </p>
          <Link
            href={href(current)}
            tabIndex={-1}
            className={cn(
              "group mt-5 inline-flex items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold text-white transition-colors duration-(--duration-short)",
              current.phone ? "bg-signal hover:bg-signal-700" : "bg-ink hover:bg-ink-800",
            )}
          >
            {current.phone && <Icon name="phone" className="size-4" />}
            {current.action}
            {!current.phone && <Arrow className="size-4 transition-transform duration-(--duration-short) group-hover:translate-x-1" />}
          </Link>
        </div>
      </div>
    </div>
  );
}
