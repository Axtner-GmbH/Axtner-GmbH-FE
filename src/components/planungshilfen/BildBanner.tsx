import Link from "next/link";
import type { ReactNode } from "react";
import type { ImageRef, IconName } from "@/lib/data/types";
import { ziel } from "@/components/content/ziele";
import { Img } from "@/components/ui/Img";
import { Icon } from "@/components/ui/Icon";

export type BannerKarte = {
  title: string;
  text: string;
  image: ImageRef;
  href: string;
  action: string;
  /** small label on the photo, e.g. how long a tool takes */
  chip?: string;
  icon?: IconName;
};

/**
 * Banner of the Planungshilfen pages (the language of the Virtueller Showroom banner):
 * dark ground with a thin material line on top, breadcrumb, big H1 left and one paragraph right,
 * then a row of tall photo cards – each one a way into the page – and the actions underneath.
 * Phones: the cards swipe sideways.
 */
export function BildBanner({
  crumbs,
  h1,
  text,
  cards,
  line = "bg-eiche",
  children,
}: {
  crumbs: { name: string; href: string }[];
  h1: string;
  text: string;
  cards: BannerKarte[];
  /** colour of the line on top: water for Bad, copper for Heizung */
  line?: string;
  /** actions and notes under the cards */
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="banner-titel" className="relative isolate overflow-hidden bg-ink text-keramik">
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${line}`} />
      <div className="container-x pb-14 pt-8 lg:pb-16 lg:pt-10">
        <nav aria-label="Brotkrumen" className="text-sm text-keramik/70">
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

        <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-14">
          <h1 id="banner-titel" className="text-[clamp(2.3rem,1.3rem+3vw,4rem)] font-bold leading-[1.03] tracking-[-0.03em] [hyphens:none] lg:col-span-7">
            {h1}
          </h1>
          <p className="text-lg leading-relaxed text-keramik/80 lg:col-span-5">{text}</p>
        </div>

        <ul className={`-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-12 ${cards.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {cards.map((card) => ({ ...card, href: ziel({ label: card.action, href: card.href })?.href ?? "/kontakt" })).map((c, i) => (
            <li key={c.title} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <Link href={c.href} className="group relative isolate block overflow-hidden rounded-card">
                <Img
                  image={c.image}
                  priority={i < 2}
                  sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 80vw"
                  className="aspect-[4/5] lg:aspect-[3/4]"
                  imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-settle) group-hover:scale-[1.05]"
                />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(to_top,rgb(7_6_4/0.9),rgb(7_6_4/0))]" />
                {c.chip && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-chip bg-ink/70 px-3 py-1 text-xs font-semibold text-keramik backdrop-blur-sm">
                    {c.icon && <Icon name={c.icon} className="size-3.5" />}
                    {c.chip}
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 p-5">
                  <span className="block text-2xl font-bold leading-tight">{c.title}</span>
                  <span className="mt-1.5 block text-sm text-keramik/85">{c.text}</span>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-keramik underline decoration-signal decoration-2 underline-offset-[6px]">
                    {c.action}
                    <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                    </svg>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {children && <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">{children}</div>}
      </div>
    </section>
  );
}
