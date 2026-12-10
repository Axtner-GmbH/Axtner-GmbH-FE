import Link from "next/link";
import { Checklist } from "./Checklist";
import type { RichNode } from "@/lib/data/content-schema";
import { getFundingPrograms } from "@/lib/data/adapters/mock";
import { isPublishedPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { RichText } from "./RichText";
import { WaermepumpeKreislauf } from "./Diagrams";

/** Renders long-form seed content (Ratgeber, Förderung, service-page prose). Everything is server-rendered. */
export function RichNodes({ nodes }: { nodes: RichNode[] }) {
  return (
    <>
      {nodes.map((n, i) => (
        <Node key={i} node={n} />
      ))}
    </>
  );
}

function Node({ node: n }: { node: RichNode }) {
  switch (n.type) {
    case "h2":
      return (
        <h2 id={n.id} className="scroll-mt-32">
          {n.text}
        </h2>
      );
    case "h3":
      return <h3>{n.text}</h3>;
    case "p":
      return (
        <p>
          <RichText text={n.text} />
        </p>
      );
    case "ul":
    case "ol": {
      const Tag = n.type;
      return (
        <Tag>
          {n.items.map((it) => (
            <li key={it}>
              <RichText text={it} />
            </li>
          ))}
        </Tag>
      );
    }
    case "checklist":
      return <Checklist id={(n.title ?? n.items[0]).slice(0, 40)} title={n.title} items={n.items.map((it) => ({ key: it, node: <RichText text={it} /> }))} />;
    case "table":
      return (
        <figure className="not-prose">
          <div className="overflow-x-auto border-y-2 border-ink" tabIndex={0} role="region" aria-label={n.caption}>
            <table className="w-full border-collapse max-sm:block sm:min-w-[36rem] text-left font-sans text-[0.95rem] tabular-nums">
              <caption className="px-4 pt-4 pb-2 text-left font-display font-bold text-ink max-sm:block">{n.caption}</caption>
              <thead className="max-sm:sr-only">
                <tr className="border-b border-ink">
                  {n.head.map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 text-sm font-semibold text-schiefer">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="max-sm:block">
                {n.rows.map((r, ri) => (
                  <tr key={ri} className="border-t border-fuge align-top max-sm:block max-sm:py-3">
                    {r.map((c, ci) =>
                      ci === 0 ? (
                        <th key={ci} scope="row" className="px-4 py-3 font-semibold text-ink max-sm:block max-sm:pb-1 max-sm:pt-0 max-sm:text-lg">
                          <RichText text={c} />
                        </th>
                      ) : (
                        <td
                          key={ci}
                          data-label={n.head[ci]}
                          className="px-4 py-3 max-sm:block max-sm:py-1.5 max-sm:before:mb-0.5 max-sm:before:block max-sm:before:text-xs max-sm:before:font-bold max-sm:before:uppercase max-sm:before:tracking-[0.12em] max-sm:before:text-schiefer max-sm:before:content-[attr(data-label)]"
                        >
                          <RichText text={c} />
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {n.note && (
            <figcaption className="mt-3 text-sm text-schiefer">
              <RichText text={n.note} />
            </figcaption>
          )}
        </figure>
      );
    case "callout": {
      const tone = { info: "border-wasser bg-kalk", tip: "border-eiche bg-kalk", warn: "border-signal bg-red-50" }[n.variant];
      return (
        <aside className={cn("not-prose rounded-r-card border-l-4 px-6 py-5", tone)}>
          <p className="font-display font-bold text-ink">{n.title}</p>
          <p className="mt-2">
            <RichText text={n.text} />
          </p>
        </aside>
      );
    }
    case "steps":
      return (
        <ol className="not-prose space-y-0">
          {n.items.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[2.75rem_1fr] gap-4 pb-8 last:pb-0">
              {i < n.items.length - 1 && <span aria-hidden className="absolute left-[1.35rem] top-11 h-[calc(100%-2.75rem)] w-[3px] -translate-x-1/2 bg-fuge" />}
              <span className="grid size-11 place-items-center rounded-chip border-2 border-ink bg-keramik font-display text-lg font-bold tabular-nums text-ink">{i + 1}</span>
              <div className="pt-1.5">
                <p className="font-display text-lg font-bold text-ink">
                  {s.title}
                  {s.duration && <span className="ml-3 rounded-chip bg-kalk px-2 py-0.5 align-middle text-xs font-semibold text-schiefer">{s.duration}</span>}
                </p>
                <p className="mt-1.5">
                  <RichText text={s.text} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "praxis":
      // Never invent a project: without a real Axtner example nothing is shown. The empty marker is counted by the QA report.
      if (!n.text) return <div hidden data-qa-placeholder="praxis" />;
      return (
        <aside className="not-prose rounded-card border-l-4 border-eiche bg-kalk p-7 text-ink">
          <p className="label text-schiefer">Aus unserer Praxis</p>
          {n.title && <p className="mt-3 font-display text-xl font-bold">{n.title}</p>}
          <p className="mt-3 text-ink-700">
            <RichText text={n.text} />
          </p>
        </aside>
      );
    case "diagram":
      return (
        <figure className="not-prose">
          <WaermepumpeKreislauf />
          <figcaption className="mt-3 text-sm text-schiefer">{n.caption}</figcaption>
        </figure>
      );
    case "programs":
      return <Programs ids={n.ids} />;
    case "links": {
      const items = n.items.filter((l) => /^https?:/.test(l.href) || isPublishedPath(l.href));
      if (items.length === 0) return null;
      return (
        <nav className="not-prose" aria-label={n.title ?? "Weiterführende Seiten"}>
          {n.title && <p className="font-display text-lg font-bold text-ink">{n.title}</p>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {items.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group relative block h-full rounded-card border border-fuge bg-keramik py-4 pr-5 pl-6 transition-colors duration-(--duration-micro) hover:border-schiefer"
                >
                  <span aria-hidden className="absolute inset-y-3 left-0 w-[3px] bg-schiefer transition-[inset] duration-(--duration-short) ease-(--ease-settle) group-hover:inset-y-0" />
                  <span className="block font-sans font-semibold text-ink underline decoration-transparent underline-offset-4 group-hover:decoration-ink">{l.label}</span>
                  {l.text && <span className="mt-1 block font-sans text-sm text-schiefer">{l.text}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      );
    }
    default: {
      const _exhaustive: never = n;
      return _exhaustive;
    }
  }
}

function Programs({ ids }: { ids: string[] }) {
  const all = getFundingPrograms();
  const programs = ids.map((id) => all.find((p) => p.id === id)).filter((p) => p !== undefined);
  return (
    <ul className="not-prose grid gap-4">
      {programs.map((p) => (
        <li key={p.id} className="rounded-chip border border-schiefer/40 bg-keramik p-6 font-sans">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-display text-lg font-bold text-ink">{p.name}</p>
            <span className="rounded-chip bg-kalk px-2 py-0.5 text-sm font-semibold text-schiefer">{p.provider}</span>
          </div>
          <dl className="mt-4 grid gap-3 text-[0.95rem] sm:grid-cols-[9rem_1fr]">
            <dt className="font-semibold text-schiefer">Höhe</dt>
            <dd>
              <RichText text={p.amounts} />
            </dd>
            <dt className="font-semibold text-schiefer">Voraussetzungen</dt>
            <dd>
              <RichText text={p.conditions} />
            </dd>
            <dt className="font-semibold text-schiefer">Status</dt>
            <dd>
              <RichText text={p.status} />
            </dd>
          </dl>
          <p className="mt-4 text-sm">
            <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-wasser underline underline-offset-4">
              Offizielle Programmseite
              <span className="sr-only"> von {p.name} (externer Link)</span>
            </a>
            <span className="ml-3 text-schiefer">{p.lastVerified ? `Geprüft am ${p.lastVerified}` : "Noch nicht gegen die Quelle geprüft"}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
