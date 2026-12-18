import { getFacts } from "@/lib/data/adapters/mock";

/**
 * Inline markup of the content (see src/lib/data/content-schema.ts):
 *   [Linktext](/pfad) · **fett** · {{f:fact-id}} · [PRÜFEN: Hinweis]
 * Bold text may contain links and facts, a link text may contain facts. Every {{f:…}} matches, also with an unknown or
 * mistyped id, so a raw token never reaches the page.
 */
export const TOKEN = /\[PRÜFEN:?([^\]]*)\]|\{\{f:([^{}]*)\}\}|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** A full stop after one of these does not end the sentence ("ca. 50 km", "Abs. 3", "z. B. PV"). */
const ABK = "(?<![A-Za-zÄÖÜäöüß])(?:ca|z|B|d|h|u|a|o|ä|bzw|inkl|ggf|evtl|max|min|mind|Abs|Nr|Art|Std|Mio|Dr|vgl|usw)\\.";
/**
 * Sentence boundary: end mark, space, then a capital letter, an opening quote or a number.
 * A marker that stands on its own after a finished sentence ("… sind. [PRÜFEN: Höhe] Ein gutes …") is a part of its own,
 * so it never takes the finished sentence with it.
 */
const SENTENCE = new RegExp(`(?<=[.!?](?:\\*\\*)?)(?<!${ABK})\\s+(?=[A-ZÄÖÜ„"0-9]|\\*\\*[A-ZÄÖÜ]|\\[PRÜFEN)|(?<=[.!?]\\s*\\[PRÜFEN[^\\]]*\\])\\s+(?=[A-ZÄÖÜ„"0-9])`);

/** true = the piece ends inside bold text or a link text, so the sentence end in it does not count. */
const offenesMarkup = (s: string) => (s.match(/\*\*/g)?.length ?? 0) % 2 === 1 || s.lastIndexOf("[") > s.lastIndexOf("]");

export function saetze(text: string) {
  const out: string[] = [];
  for (const teil of text.split(SENTENCE)) {
    if (out.length && offenesMarkup(out[out.length - 1])) out[out.length - 1] += ` ${teil}`;
    else out.push(teil);
  }
  return out;
}

/** The open point of a sentence ([PRÜFEN: …] or a fact without a value), or null when everything in it is known. */
export function offenerPunkt(sentence: string): string | null {
  const facts = getFacts();
  for (const m of sentence.matchAll(TOKEN)) {
    if (m[1] !== undefined) return m[1].trim() || "offener Wert";
    if (m[2] !== undefined) {
      const id = m[2].trim();
      if (!facts[id] || facts[id].value === null) return facts[id]?.label ?? `unbekannter Fakt „${id}“`;
    }
    const innen = m[3] ?? m[5];
    const note = innen ? offenerPunkt(innen) : null;
    if (note) return note;
  }
  return null;
}

/** The text without the sentences that depend on an open value; their notes are added to `offen`. */
export function ohneOffene(text: string, offen?: string[]): string {
  if (!text.includes("[PRÜFEN") && !text.includes("{{f:")) return text;
  return saetze(text)
    .filter((s) => {
      const note = offenerPunkt(s);
      if (note) offen?.push(note);
      return !note;
    })
    .join(" ")
    .trim();
}

/** Plain text for JSON-LD, meta tags and word counts: links → label, facts → value, sentences with open values left out. */
export function plainText(text: string) {
  const facts = getFacts();
  const klar = (s: string): string =>
    s.replace(TOKEN, (_all, _pruefen, factId, label, _href, bold) => (factId !== undefined ? (facts[factId.trim()]?.value ?? "") : klar(label ?? bold ?? "")));
  return klar(ohneOffene(text))
    .replace(/\s{2,}/g, " ")
    .trim();
}
