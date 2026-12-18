import Link from "next/link";
import { Checklist } from "./Checklist";
import type { RichNode } from "@/lib/data/content-schema";
import { getFacts, getFundingPrograms } from "@/lib/data/adapters/mock";
import { Schritte } from "@/components/blocks/Schritte";
import { cn } from "@/lib/utils";
import { RichText, plainText } from "./RichText";
import { zielOk } from "./ziele";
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
                          className={cn(!c && "max-sm:hidden", "px-4 py-3 max-sm:block max-sm:py-1.5 max-sm:before:mb-0.5 max-sm:before:block max-sm:before:text-xs max-sm:before:font-bold max-sm:before:uppercase max-sm:before:tracking-[0.12em] max-sm:before:text-schiefer max-sm:before:content-[attr(data-label)]")}
                        >
                          {c ? <RichText text={c} /> : <span className="text-schiefer">–</span>}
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
        <div className="not-prose font-sans">
          <Schritte titel="p" items={n.items.map((s) => ({ title: s.title, dauer: s.duration, text: s.text ? <RichText text={s.text} /> : undefined }))} />
        </div>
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
      const items = n.items.filter((l) => zielOk(l.href));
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

/** "12/2026" of the newest fact a programme text uses. */
function standVon(...texte: string[]) {
  const facts = getFacts();
  const monat = (s: string) => Number(s.slice(3)) * 12 + Number(s.slice(0, 2));
  return [...texte.join(" ").matchAll(/\{\{f:([a-z0-9-]+)\}\}/g)]
    .flatMap((m) => facts[m[1]]?.stand ?? [])
    .sort((a, b) => monat(b) - monat(a))[0];
}

/** Status texts of a programme nobody can apply for at the moment ("Mittel für 2026 ausgeschöpft, derzeit keine Anträge möglich"). */
const GESCHLOSSEN = /ausgeschöpft|aufgebraucht|keine (?:neuen )?Anträge|nicht (?:mehr )?(?:beantragbar|möglich)|beendet|ausgelaufen|eingestellt/i;

/** Funding programmes: name, provider and amount at a glance; conditions and status fold out (native details, in the server HTML). */
function Programs({ ids }: { ids: string[] }) {
  const all = getFundingPrograms();
  const programs = ids.map((id) => all.find((p) => p.id === id)).filter((p) => p !== undefined);
  return (
    <ul className="not-prose grid gap-3">
      {programs.map((p) => {
        const stand = standVon(p.amounts, p.conditions, p.status);
        const zu = GESCHLOSSEN.test(plainText(p.status));
        return (
          <li key={p.id} className="rounded-chip border border-schiefer/40 bg-keramik p-4 font-sans sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="font-display text-lg font-bold text-ink">{p.name}</p>
              <span className="rounded-chip bg-kalk px-2 py-0.5 text-sm font-semibold text-schiefer">{p.provider}</span>
            </div>
            {zu && (
              <p className="mt-3 border-l-4 border-signal bg-kalk px-3 py-2 text-[0.95rem] text-ink">
                <strong>Derzeit nicht zu beantragen.</strong> <RichText text={p.status} />
              </p>
            )}
            <p className="mt-2 text-[0.95rem] text-ink">
              <RichText text={p.amounts} />
            </p>
            <details className="group mt-2 text-[0.95rem]">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                Voraussetzungen<span className="sr-only"> für {p.name}</span>
                <svg viewBox="0 0 16 16" aria-hidden className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none">
                  <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                </svg>
              </summary>
              <p className="pb-2 text-ink-700">
                <RichText text={p.conditions} />
              </p>
              {!zu && (
                <p className="pb-2 text-ink-700">
                  Status: <RichText text={p.status} />
                </p>
              )}
            </details>
            <p className="mt-1 text-sm text-schiefer">
              {p.lastVerified ? `Geprüft am ${p.lastVerified.split("-").reverse().join(".")}. ` : stand ? `Stand ${stand}. ` : ""}
              Bedingungen ändern sich: Lesen Sie vor dem Antrag die{" "}
              <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-wasser underline underline-offset-4">
                offizielle Programmseite
                <span className="sr-only"> von {p.name} (externer Link)</span>
              </a>
              .
            </p>
          </li>
        );
      })}
    </ul>
  );
}
