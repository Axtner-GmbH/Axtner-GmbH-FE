import type { ServicePage } from "@/lib/data/types";
import { getFacts } from "@/lib/data/adapters/mock";

/**
 * "Quellen und Stand" at the end of a service page: every fact the page uses ({{f:…}} tokens) with its source and date,
 * collected automatically, so figures, funding rates and rules are traceable in one place. Pages without sourced facts show nothing.
 */
export function Quellen({ page }: { page: ServicePage }) {
  const facts = getFacts();
  const ids = [...new Set([...JSON.stringify(page).matchAll(/\{\{f:([a-z0-9-]+)\}\}/g)].map((m) => m[1]))];
  // one entry per source; the facts behind it are listed by label
  const bySource = new Map<string, { title: string; url: string; stand: string; labels: string[] }>();
  for (const id of ids) {
    const f = facts[id];
    if (!f?.source) continue;
    const entry = bySource.get(f.source.url) ?? { title: f.source.title, url: f.source.url, stand: f.stand, labels: [] };
    entry.labels.push(f.label);
    if (monat(f.stand) > monat(entry.stand)) entry.stand = f.stand;
    bySource.set(f.source.url, entry);
  }
  const sources = [...bySource.values()];
  if (!sources.length) return null;
  return (
    <section aria-labelledby="quellen" className="border-t border-fuge bg-keramik py-12 md:py-16">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <div>
          <h2 id="quellen" className="text-h3 font-bold">
            Quellen und Stand
          </h2>
          <p className="mt-3 max-w-sm text-sm text-ink-700">
            Zahlen, Fördersätze und Regeln auf dieser Seite sind Richtwerte mit Stand-Datum – keine Rechts- oder Steuerberatung. Was für Ihr Haus gilt, klären wir im Gespräch.
          </p>
        </div>
        <ol className="grid gap-4 text-sm">
          {sources.map((s, i) => (
            <li key={s.url} className="grid grid-cols-[2rem_1fr] gap-2">
              <span className="figure text-schiefer">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-fuge underline-offset-4 hover:decoration-signal">
                  {s.title}
                  <span className="sr-only"> (öffnet in neuem Fenster)</span>
                </a>
                <span className="figure ml-2 text-schiefer">Stand {s.stand}</span>
                <p className="mt-1 text-ink-700">{s.labels.join("; ")}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** "MM/JJJJ" as a sortable number. */
const monat = (stand: string) => {
  const [m, y] = stand.split("/").map(Number);
  return (y || 0) * 12 + (m || 0);
};
