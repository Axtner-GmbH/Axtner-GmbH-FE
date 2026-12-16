import Link from "next/link";
import { ViewTransition } from "react";
import { Img } from "@/components/ui/Img";
import type { ImageRef } from "@/lib/data/types";
import { formatDate, vtName } from "@/lib/utils";

type NewsItem = { slug: string; cardTitle: string; excerpt: string; publishedOn: string; category: string; cover: ImageRef };

function Pfeil({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Home › News: the latest article as a large photo card, the next ones as cards beside it. Brand colours only: ink, white, red. */
export function NewsBlock({ items }: { items: NewsItem[] }) {
  const [lead, ...more] = items;
  if (!lead) return null;
  return (
    <section className="section-y bg-kalk" aria-labelledby="news-titel">
      <div className="container-x">
        <div data-stagger="up" className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-schiefer">
              <span aria-hidden className="h-0.5 w-8 bg-signal" />
              Aus dem Betrieb
            </p>
            <h2 id="news-titel" className="mt-3 text-h2 font-bold">
              Aktuelle News
            </h2>
          </div>
          <Link
            href="/ueber-uns/aktuelles"
            className="group inline-flex min-h-11 items-center gap-2 rounded-chip border border-ink px-5 font-bold transition-colors duration-(--duration-short) hover:bg-ink hover:text-keramik"
          >
            Alle News
            <Pfeil className="size-4 transition-transform duration-(--duration-short) group-hover:translate-x-1" />
          </Link>
        </div>

        <div data-stagger="up" className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Link
            href={`/news/${lead.slug}`}
            className="group relative isolate flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-card bg-ink p-6 text-keramik shadow-2 sm:min-h-[30rem] sm:p-9"
          >
            <ViewTransition name={vtName(`/news/${lead.slug}`)}>
              <Img
                image={lead.cover}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="!absolute inset-0 -z-20 bg-ink"
                imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-flow) group-hover:scale-[1.04]"
              />
            </ViewTransition>
            <span aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/70 to-ink/5" />
            <p className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-chip bg-signal px-2.5 py-1 text-xs font-bold uppercase tracking-[0.1em] text-white">{lead.category}</span>
              <time dateTime={lead.publishedOn} className="text-keramik/90">
                {formatDate(lead.publishedOn)}
              </time>
            </p>
            <h3 className="mt-4 max-w-2xl text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-bold leading-[1.12] tracking-tight">{lead.cardTitle}</h3>
            <p className="mt-3 line-clamp-2 max-w-xl text-keramik/90">{lead.excerpt}</p>
            <span className="mt-6 inline-flex items-center gap-2 font-bold">
              <span className="underline decoration-signal decoration-2 underline-offset-8">Beitrag lesen</span>
              <Pfeil className="size-5 transition-transform duration-(--duration-short) group-hover:translate-x-1.5" />
            </span>
          </Link>

          <ul className="grid gap-5">
            {more.map((n) => (
              <li key={n.slug} className="flex">
                <Link
                  href={`/news/${n.slug}`}
                  className="lift group grid w-full grid-cols-[38%_1fr] overflow-hidden rounded-card bg-white shadow-1 ring-1 ring-fuge transition-[box-shadow,--tw-ring-color] duration-(--duration-short) hover:shadow-2 hover:ring-ink"
                >
                  <Img
                    image={n.cover}
                    sizes="(min-width: 1024px) 16vw, 38vw"
                    className="h-full min-h-40"
                    imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-flow) group-hover:scale-[1.05]"
                  />
                  <div className="flex flex-col p-5">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-schiefer">
                      <span className="rounded-chip border border-ink px-2 py-0.5 text-xs font-bold uppercase tracking-[0.1em] text-ink">{n.category}</span>
                      <time dateTime={n.publishedOn}>{formatDate(n.publishedOn)}</time>
                    </p>
                    <h3 className="mt-3 text-lg font-bold leading-snug">{n.cardTitle}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-700">{n.excerpt}</p>
                    <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-bold">
                      Weiterlesen
                      <Pfeil className="size-4 text-signal transition-transform duration-(--duration-short) group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
