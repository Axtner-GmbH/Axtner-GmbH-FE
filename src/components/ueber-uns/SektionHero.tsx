import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import type { ImageRef } from "@/lib/data/types";
import { HeroPanel } from "@/components/home/hero/HeroPanel";
import s from "@/components/home/hero/design.module.css";

/**
 * Hero for the "Über uns" section (Über uns, Jobs, Partner, Aktuelles, job pages), in the homepage's language:
 * a dark panel with a curved edge and a red line, the photo on the right. Entrance: the photo settles, the panel
 * sweeps in, the red line runs down from the top, the two lines of the title build up letter by letter, then text
 * and buttons rise. The H1 is the plain page title (for search and screen readers); the two display lines are visual.
 * Phones: text first, photo below.
 */
const line = (i: number) => ({ className: s.line, style: { "--i": i } as CSSProperties });

function Split({ text, offset }: { text: string; offset: number }) {
  let c = offset;
  return (
    <span aria-hidden>
      {text.split(" ").map((w, i, all) => (
        <span key={i}>
          <span className={s.word}>
            {Array.from(w).map((ch, j) => (
              <span key={j} className={s.char} style={{ "--c": c++ } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
          {i < all.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export type Crumb = { name: string; href: string };

export function SektionHero({
  id,
  crumbs,
  h1,
  lines,
  text,
  image,
  ctas = [],
  children,
}: {
  /** unique per page (SVG ids) */
  id: string;
  crumbs: Crumb[];
  h1: string;
  lines: [string, string];
  text: string;
  image: ImageRef;
  ctas?: { label: string; href: string }[];
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate flex flex-col-reverse overflow-hidden bg-ink text-keramik lg:block lg:h-[calc(100svh-17.25rem)] lg:min-h-[35rem] lg:max-h-[46rem]">
      {/* the photo, in the right part of the hero (same frame as the homepage banner) */}
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
        <div className={`${s.photo} absolute inset-y-0 right-0 w-full lg:right-[-5%] lg:w-[97%]`}>
          <Img image={image} priority sizes="100vw" className="h-full w-full" imgClassName="lg:object-[50%_42%]" />
        </div>
      </div>

      {/* the exact panel of the homepage banner */}
      <HeroPanel id={id} />

      <div className="container-x relative flex h-full items-center py-12 sm:py-16 lg:py-8">
        <div className="max-w-[38rem] lg:max-w-[47%]">
          <nav aria-label="Brotkrumen" {...line(0)} className={`${s.line} flex items-center gap-3.5 text-sm text-keramik/70 md:text-[0.95rem]`}>
            <span aria-hidden className={`${s.eyebrowBar} h-[3.5px] w-10 shrink-0 bg-signal`} />
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.href} className="underline-offset-4 hover:text-keramik hover:underline">
                      {c.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-keramik">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-5 text-[clamp(2.4rem,1.2rem+3.4vw,4.35rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white lg:text-[min(3.85vw,7.5svh)]">
            <span className="sr-only">{h1}</span>
            <span className="block">
              <Split text={lines[0]} offset={0} />
            </span>
            <span className="block text-keramik/60">
              <Split text={lines[1]} offset={lines[0].length} />
            </span>
          </h1>
          <p {...line(1)} className={`${s.line} mt-5 max-w-[29rem] text-base leading-[1.6] text-keramik/85 [hyphens:none] md:text-[1.0625rem]`}>
            {text}
          </p>
          {ctas.length > 0 && (
            <div {...line(2)} className={`${s.line} mt-7 flex flex-wrap items-center gap-4`}>
              {ctas.map((c, i) => (
                <LinkButton key={c.href} href={c.href} variant={i === 0 ? "primary" : "outline-light"} arrow className="rounded-card px-6 py-3.5">
                  {c.label}
                </LinkButton>
              ))}
            </div>
          )}
          {children && (
            <div {...line(3)} className={`${s.line} mt-8`}>
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
