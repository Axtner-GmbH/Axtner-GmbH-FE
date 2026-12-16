import { getFacts } from "@/lib/data/adapters/mock";

/**
 * Inline markup of the content (see src/lib/data/content-schema.ts):
 *   [Linktext](/pfad) · **fett** · {{f:fact-id}} · [PRÜFEN: Hinweis]
 */
export const TOKEN = /\[PRÜFEN:([^\]]*)\]|\{\{f:([a-z0-9-]+)\}\}|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** A full stop after one of these does not end the sentence ("ca. 50 km", "Abs. 3", "z. B. PV"). */
const ABK = "(?<![A-Za-zÄÖÜäöüß])(?:ca|z|B|d|h|u|a|o|ä|bzw|inkl|ggf|evtl|max|min|mind|Abs|Nr|Art|Std|Mio|Dr|vgl|usw)\\.";
/**
 * Sentence boundary: end mark, space, then a capital letter, an opening quote or a number.
 * A marker that stands on its own after a finished sentence ("… sind. [PRÜFEN: Höhe] Ein gutes …") is a part of its own,
 * so it never takes the finished sentence with it.
 */
const SENTENCE = new RegExp(`(?<=[.!?])(?<!${ABK})\\s+(?=[A-ZÄÖÜ„"0-9]|\\*\\*[A-ZÄÖÜ]|\\[PRÜFEN)|(?<=[.!?]\\s*\\[PRÜFEN:[^\\]]*\\])\\s+(?=[A-ZÄÖÜ„"0-9])`);

export const saetze = (text: string) => text.split(SENTENCE);

/** The open point of a sentence ([PRÜFEN: …] or a fact without a value), or null when everything in it is known. */
export function offenerPunkt(sentence: string): string | null {
  const facts = getFacts();
  for (const m of sentence.matchAll(TOKEN)) {
    if (m[1] !== undefined) return m[1].trim() || "offener Wert";
    if (m[2] && (!facts[m[2]] || facts[m[2]].value === null)) return facts[m[2]]?.label ?? `unbekannter Fakt „${m[2]}“`;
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
  return ohneOffene(text)
    .replace(TOKEN, (_all, _pruefen, factId, label, _href, bold) => (factId ? (facts[factId]?.value ?? "") : (label ?? bold ?? "")))
    .replace(/\s{2,}/g, " ")
    .trim();
}
