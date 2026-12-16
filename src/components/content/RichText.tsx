import Link from "next/link";
import type { ReactNode } from "react";
import { getFacts } from "@/lib/data/adapters/mock";
import { isPublishedPath } from "@/lib/routes";
import { offenerPunkt, saetze, TOKEN } from "./offeneWerte";

export { plainText } from "./offeneWerte";

/**
 * Renders seed text. Open values never show on the page (user rule): a sentence that depends on one is left out,
 * and a hidden marker keeps it countable for the content QA report. When the value is confirmed the sentence appears.
 * Whole pages go through bereinigen.ts first, which also removes rows, columns, boxes and sections that would stay empty.
 * Server-only (reads the facts registry synchronously).
 */
export function RichText({ text }: { text: string }) {
  if (!text.includes("[PRÜFEN") && !text.includes("{{f:")) return <Inline text={text} />;
  const parts = saetze(text);
  const out: ReactNode[] = [];
  let shown = 0;
  parts.forEach((p, i) => {
    const note = offenerPunkt(p);
    if (note) out.push(<Pruefen key={i} note={note} />);
    else {
      if (shown++ > 0) out.push(" ");
      out.push(<Inline key={i} text={p} />);
    }
  });
  return <>{out}</>;
}

function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    last = m.index + m[0].length;
    const k = key++;
    if (m[1] !== undefined) out.push(<Pruefen key={k} note={m[1].trim()} />);
    else if (m[2]) out.push(<FactValue key={k} id={m[2]} />);
    else if (m[3]) out.push(<InlineLink key={k} label={m[3]} href={m[4]} />);
    else if (m[5]) out.push(<strong key={k}>{m[5]}</strong>);
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Editorial marker for the content QA report (data-pruefen). Hidden on the page (globals.css), never read aloud. */
export function Pruefen({ note }: { note: string }) {
  return (
    <mark data-pruefen aria-hidden className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
      [PRÜFEN{note ? `: ${note}` : ""}]
    </mark>
  );
}

/**
 * Open points of a page whose sentence, row, box or section was left out (see bereinigen.ts): nothing is shown,
 * the markers only stay in the markup so scripts/content-qa.mjs keeps counting them.
 */
export function OffenePunkte({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <div hidden data-offene-punkte>
      {notes.map((n, i) => (
        <Pruefen key={i} note={n} />
      ))}
    </div>
  );
}

/** A number and its unit stay on one line ("70 %", "55 °C", "30 kWp", "8 m²"). */
const keepUnits = (v: string) => v.replace(/(\d) (?=%|°C|€|kWp|kW|m²|Jahre|Wochen|Tage)/g, "$1 ");

function FactValue({ id }: { id: string }) {
  const fact = getFacts()[id];
  if (!fact) return <Pruefen note={`unbekannter Fakt „${id}“`} />;
  if (fact.value === null) return <Pruefen note={fact.label} />;
  return (
    <>
      <span data-fact={id}>{keepUnits(fact.value)}</span>
      {!fact.verified && (
        <mark data-pruefen aria-hidden title={fact.note ?? fact.label} className="ml-1 rounded bg-amber-100 px-1 align-[0.1em] text-[0.65em] font-bold text-amber-900 ring-1 ring-amber-300">
          PRÜFEN
        </mark>
      )}
    </>
  );
}

function InlineLink({ label, href }: { label: string; href: string }) {
  if (/^https?:\/\//.test(href))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {label}
        <span className="sr-only"> (externer Link)</span>
      </a>
    );
  if (href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) return <a href={href}>{label}</a>;
  // Target of a later content wave: plain text until the page is published (no broken links, no orphans).
  if (!isPublishedPath(href)) return <>{label}</>;
  return <Link href={href}>{label}</Link>;
}
