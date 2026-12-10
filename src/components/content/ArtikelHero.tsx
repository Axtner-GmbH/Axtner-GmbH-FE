import Link from "next/link";
import { ViewTransition } from "react";
import type { ImageRef } from "@/lib/data/types";
import { Img } from "@/components/ui/Img";
import { RichText } from "./RichText";

/**
 * Hero of the long-form template (Ratgeber pillars and articles, Förderung pages).
 * Calm reading start on a light ground: a thin line in the topic colour, breadcrumb, the topic as a link to its overview,
 * the H1, the answer-first lead right under it (people get the answer before they scroll), then reading time, date and author.
 * The photo stands beside it as a tall frame with an offset outline in the topic colour.
 */
export function ArtikelHero({
  crumbs,
  topic,
  h1,
  lead,
  image,
  transitionName,
  meta,
  flow,
  pillar,
}: {
  crumbs: { name: string; href: string }[];
  topic?: { name: string; href: string };
  h1: string;
  lead: string;
  image: ImageRef;
  transitionName?: string;
  meta: { label: string; value: React.ReactNode }[];
  /** topic colour classes: line and outline */
  flow: { bg: string; border: string };
  /** pillar pages: "Überblick" label and the number of articles */
  pillar?: { count: number };
}) {
  return (
    <section aria-labelledby="artikel-titel" className="relative isolate overflow-hidden border-b border-fuge bg-keramik">
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${flow.bg}`} />
      <div className="container-x grid gap-10 pb-12 pt-8 lg:grid-cols-12 lg:gap-14 lg:pb-16 lg:pt-10">
        <div className="lg:col-span-7">
          <nav aria-label="Brotkrumen" className="text-sm text-ink-700">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.href} className="underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ink">
                      {c.name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-12">
            {topic && (
              <Link href={topic.href} className="inline-flex items-center gap-2 rounded-chip border border-ink/20 bg-white px-3 py-1 text-sm font-semibold hover:border-ink">
                <span aria-hidden className={`size-2 rounded-full ${flow.bg}`} />
                {topic.name}
              </Link>
            )}
            {pillar && (
              <span className="text-sm text-ink-700">
                Überblick mit {pillar.count} {pillar.count === 1 ? "Detailartikel" : "Detailartikeln"}
              </span>
            )}
          </div>

          <h1 id="artikel-titel" className="mt-5 max-w-[22ch] text-[clamp(2.1rem,1.3rem+2.6vw,3.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-balance">
            {h1}
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-ink-700 md:text-xl md:leading-relaxed" data-answer-first>
            <RichText text={lead} />
          </p>

          <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-fuge pt-5 text-sm">
            {meta.map((m) => (
              <div key={m.label} className="flex flex-col">
                <dt className="text-ink-700">{m.label}</dt>
                <dd className="font-semibold">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-5 lg:pt-6">
          <div className="relative">
            <span aria-hidden className={`absolute inset-0 hidden translate-x-3 translate-y-3 rounded-card border-2 lg:block ${flow.border}`} />
            <ViewTransition name={transitionName}>
              <Img image={image} priority sizes="(min-width: 1024px) 40vw, 100vw" className="relative aspect-[16/10] rounded-card lg:aspect-[4/5]" />
            </ViewTransition>
          </div>
        </div>
      </div>
    </section>
  );
}
