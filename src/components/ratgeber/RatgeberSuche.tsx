"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";

export type SuchEintrag = {
  href: string;
  title: string;
  label: string;
  topic: string;
  /** literal bg class of the topic colour */
  dot: string;
  minutes: number;
  /** words that should also find the article (keywords, description) */
  terms: string;
};

/** lower case without accents and with ä→ae etc., so "waermepumpe" finds "Wärmepumpe" */
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/**
 * Live search over every Ratgeber article (grows with the content, nothing to maintain).
 * Every word typed must appear in title, label, topic or keywords. Results are real links; without JS the
 * topic index and the article lists further down still lead everywhere.
 */
export function RatgeberSuche({ items, haeufig, dunkel = false }: { items: SuchEintrag[]; haeufig: { href: string; label: string }[]; /** on the dark banner */ dunkel?: boolean }) {
  const [q, setQ] = useState("");
  const id = useId();
  const index = useMemo(() => items.map((it) => ({ it, hay: norm(`${it.title} ${it.label} ${it.topic} ${it.terms}`) })), [items]);
  const words = norm(q).split(/\s+/).filter((w) => w.length > 1);
  const hits = words.length ? index.filter((x) => words.every((w) => x.hay.includes(w))).map((x) => x.it) : [];

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor={`${id}-q`} className="sr-only">
          Ratgeber durchsuchen
        </label>
        <svg viewBox="0 0 24 24" aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-6 -translate-y-1/2 text-ink-700">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m20 20-4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          id={`${id}-q`}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setQ("")}
          placeholder="z. B. Wärmepumpe im Altbau, Kosten Badsanierung"
          autoComplete="off"
          aria-controls={`${id}-treffer`}
          className="w-full rounded-card border-2 border-ink/15 bg-white text-ink py-5 pl-14 pr-5 text-lg shadow-2 outline-none transition-[border-color] duration-(--duration-short) placeholder:text-ink-700/60 focus:border-ink"
        />
      </form>

      <div id={`${id}-treffer`} aria-live="polite">
        {words.length > 0 && (
          <div className="mt-3 overflow-hidden rounded-card border border-fuge bg-white text-ink shadow-2">
            <p className="border-b border-fuge px-5 py-3 text-sm text-ink-700">
              {hits.length === 0 ? "Kein Artikel passt zu Ihrer Suche." : hits.length === 1 ? "1 Artikel gefunden" : `${hits.length} Artikel gefunden`}
            </p>
            {hits.length > 0 ? (
              <ul className="max-h-[22rem] overflow-y-auto">
                {hits.map((h) => (
                  <li key={h.href} className="border-b border-fuge last:border-b-0">
                    <Link href={h.href} className="flex items-center gap-4 px-5 py-3.5 hover:bg-kalk focus-visible:bg-kalk">
                      <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${h.dot}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug">{h.title}</span>
                        <span className="block text-sm text-ink-700">{h.topic}</span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums text-ink-700">{h.minutes} Min.</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-ink-700">
                Versuchen Sie ein anderes Wort – oder{" "}
                <Link href="/kontakt" className="font-semibold text-ink underline underline-offset-4">
                  fragen Sie uns direkt
                </Link>
                .
              </p>
            )}
          </div>
        )}
      </div>

      {haeufig.length > 0 && (
        <div className="mt-6">
          <p className={`text-sm font-semibold ${dunkel ? "text-keramik/70" : "text-ink-700"}`}>Häufig gefragt</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {haeufig.map((h) => (
              <li key={h.href}>
                <Link
                  href={h.href}
                  className={`inline-block rounded-chip border px-3.5 py-2 text-sm font-medium transition-colors duration-(--duration-short) ${dunkel ? "border-keramik/25 text-keramik hover:border-keramik hover:bg-keramik hover:text-ink" : "border-ink/15 bg-white hover:border-ink hover:bg-ink hover:text-keramik"}`}
                >
                  {h.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
