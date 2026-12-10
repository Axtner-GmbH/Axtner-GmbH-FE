import Link from "next/link";
import type { ReactNode } from "react";
import { getFacts } from "@/lib/data/adapters/mock";
import { isPublishedPath } from "@/lib/routes";

/**
 * Inline markup for seed content (see src/lib/data/content-schema.ts):
 *   [Linktext](/pfad) · **fett** · {{f:fact-id}} · [PRÜFEN: Hinweis]
 * Server-only (reads the facts registry synchronously; the Frappe adapter will pass the same map).
 */
const TOKEN = /\[PRÜFEN:([^\]]*)\]|\{\{f:([a-z0-9-]+)\}\}|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Sentence boundary: end mark, space, then a capital letter or an opening quote/number (keeps "z. B. der" and "inkl. Montage" together). */
const SENTENCE = /(?<=[.!?])\s+(?=[A-ZÄÖÜ„"0-9])/;

/** Does this sentence need a value that is not confirmed yet ([PRÜFEN: …] or a fact without value)? */
function offen(sentence: string) {
  const facts = getFacts();
  for (const m of sentence.matchAll(TOKEN)) {
    if (m[1] !== undefined) return m[1].trim() || "offener Wert";
    if (m[2] && (!facts[m[2]] || facts[m[2]].value === null)) return facts[m[2]]?.label ?? `unbekannter Fakt „${m[2]}“`;
  }
  return null;
}

/**
 * Renders seed text. Open values never show on the page (user rule): a sentence that depends on one is left out,
 * and a hidden marker keeps it countable for the content QA report. When the value is confirmed the sentence appears.
 */
export function RichText({ text }: { text: string }) {
  if (!text.includes("[PRÜFEN") && !text.includes("{{f:")) return <Inline text={text} />;
  const parts = text.split(SENTENCE);
  const out: ReactNode[] = [];
  let shown = 0;
  parts.forEach((p, i) => {
    const note = offen(p);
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

/** Plain text for JSON-LD, meta tags and word counts: links → label, facts → value, markers removed. */
export function plainText(text: string) {
  const facts = getFacts();
  return text
    .replace(TOKEN, (_all, pruefen, factId, label, _href, bold) => {
      if (pruefen !== undefined) return "";
      if (factId) return facts[factId]?.value ?? "";
      return label ?? bold ?? "";
    })
    .replace(/\s{2,}/g, " ")
    .trim();
}
