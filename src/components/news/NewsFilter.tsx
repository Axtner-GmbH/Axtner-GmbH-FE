"use client";

import { useState } from "react";
import type { NewsArticle } from "@/lib/data/types";
import { NewsCard } from "@/components/news/NewsCard";
import { cn } from "@/lib/utils";

/**
 * News list with topic buttons (Alle, Bad, Heizung, Küche, …). The server HTML shows every article; the buttons only
 * narrow the list in place (no new URL, so no thin filter pages for search engines). The newest article of the chosen
 * topic is shown large.
 */
export function NewsFilter({ items }: { items: NewsArticle[] }) {
  const topics = Array.from(new Set(items.map((n) => n.category)));
  const [topic, setTopic] = useState<string | null>(null);
  const list = topic ? items.filter((n) => n.category === topic) : items;
  const [first, ...rest] = list;

  return (
    <>
      <div role="group" aria-label="Beiträge nach Thema filtern" className="flex flex-wrap gap-2">
        {[null, ...topics].map((t) => {
          const count = t ? items.filter((n) => n.category === t).length : items.length;
          const on = topic === t;
          return (
            <button
              key={t ?? "alle"}
              type="button"
              aria-pressed={on}
              onClick={() => setTopic(t)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors duration-(--duration-short)",
                on ? "border-ink bg-ink text-keramik" : "border-fuge bg-white text-ink hover:border-ink",
              )}
            >
              {t ?? "Alle"}
              <span className={cn("tabular-nums", on ? "text-keramik/70" : "text-ink-700")}>{count}</span>
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {list.length} Beiträge{topic ? ` zum Thema ${topic}` : ""}
      </p>

      {first && (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <NewsCard key={first.slug} article={first} headingLevel="h3" className="[&_h3]:text-h3" />
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
            {rest.slice(0, 2).map((n) => (
              <li key={n.slug}>
                <NewsCard article={n} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {rest.length > 2 && (
        <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.slice(2).map((n) => (
            <li key={n.slug}>
              <NewsCard article={n} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
