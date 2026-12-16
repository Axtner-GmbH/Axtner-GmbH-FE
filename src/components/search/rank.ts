import type { SearchEntry } from "@/lib/search-index";

/**
 * Ranking of the site search. People type what they see at home ("Heizung tropft"), not our page titles, so a query
 * does not have to match word for word: endings are cut off, umlauts may be written ü, ue or u, small typing errors
 * are corrected against the words of the index, and everyday words lead to the page that helps.
 */

/** "Wärmepumpe", "Waermepumpe" and "Warmepumpe" become the same. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/(?<![aeq])ue/g, "u");

const words = (s: string) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

/** Cuts German endings: "Heizungen" → "heizung", "tropft" → "tropf", "undichte" → "undicht". */
export function stem(w: string) {
  for (const end of ["ungen", "ern", "est", "en", "er", "es", "em", "te", "e", "n", "s", "t"]) {
    if (w.endsWith(end) && w.length - end.length >= 4) return end === "ungen" ? w.slice(0, -2) : w.slice(0, -end.length);
  }
  return w;
}

const STOP = new Set(
  ["der", "die", "das", "den", "dem", "ein", "eine", "einen", "einer", "und", "oder", "im", "in", "ist", "mit", "für", "von", "zu", "zum", "zur", "am", "an", "auf", "bei", "ich", "wir", "mein", "meine", "meinen", "unser", "unsere", "wie", "was", "wer", "wo", "welche", "welcher", "kann", "es", "nicht", "mehr", "viel", "viele", "wird", "werden", "habe", "haben", "brauche", "bitte"].flatMap(words),
);

/** Everyday words (word beginnings) and the pages that help. */
const HILFE: { wenn: string[]; ziele: string[] }[] = [
  {
    wenn: ["tropf", "leck", "undicht", "stor", "defekt", "kaputt", "ausfall", "ausgefall", "fehler", "gerausch", "gluck", "druck", "repar", "notdienst", "notfall", "kundendienst", "entluft"],
    ziele: ["/leistungen/heizung/wartung-und-service", "/kontakt"],
  },
  { wenn: ["kost", "preis", "teuer", "budget", "angebot"], ziele: ["/leistungen/planungshilfen/bad-budgetkalkulator", "/rechner/waermepumpe-kosten", "/rechner"] },
  { wenn: ["zuschuss", "kfw", "bafa", "foerder", "forder", "pflegekass", "steuer"], ziele: ["/foerderung", "/rechner/heizungsfoerderung"] },
  { wenn: ["rollstuhl", "behindert", "senior", "pflege", "schwelle", "altersgerecht"], ziele: ["/leistungen/bad/barrierefreies-bad"] },
  { wenn: ["adresse", "anfahrt", "offnungszeit", "geoffnet", "telefon", "nummer", "termin", "email", "mail", "ansprechpartner", "installateur", "klempner"], ziele: ["/kontakt"] },
  { wenn: ["bewerb", "stelle", "ausbildung", "azubi", "lehre", "praktikum", "karriere", "gehalt"], ziele: ["/ueber-uns/jobs"] },
  { wenn: ["klimaanlage", "klimagerat", "kuhl"], ziele: ["/leistungen/lueftung-klima-und-kaeltetechnik", "/samsung-klimaanlage", "/leistungen/planungshilfen/klima-planer"] },
  { wenn: ["kalk", "legionell", "enthart"], ziele: ["/leistungen/haustechnik/wasser-trinkwasser"] },
];

export type Indexed = SearchEntry & { tw: string[]; dw: string[] };
export type Treffer = {
  items: Indexed[];
  /** Words of the query that fit nothing on the site; the results answer the rest of it. */
  ohne: string[];
};

export const indexieren = (list: SearchEntry[]): Indexed[] => list.map((e) => ({ ...e, tw: words(e.t), dw: [...words(e.d), ...words(e.h)] }));

/** Typing distance, given up beyond `max`. */
function abstand(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...row) > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

/** 0 = no match. Word beginnings count more than the inside of a compound ("pumpe" in "Wärmepumpe"). */
function treffer(list: string[], t: string) {
  let best = 0;
  for (const w of list) {
    if (w === t || stem(w) === t) return 3;
    if (w.startsWith(t)) best = Math.max(best, 2);
    else if (t.length >= 4 && w.includes(t)) best = Math.max(best, 1.4);
  }
  return best;
}

export function suche(index: Indexed[], query: string, max = 8): Treffer {
  const roh = query.trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const alle = roh.map((r) => ({ roh: r, t: stem(fold(r)) }));
  const ohneStop = alle.filter((x) => !STOP.has(fold(x.roh)));
  const tokens = ohneStop.length ? ohneStop : alle;
  const score = new Map<Indexed, number>();
  const ohne: string[] = [];

  for (const { roh: r, t: start } of tokens) {
    const ziele = start.length >= 3 ? HILFE.filter((h) => h.wenn.some((w) => start.startsWith(w) || (start.length >= 4 && w.startsWith(start)))).flatMap((h) => h.ziele) : [];
    const finde = (t: string) => index.flatMap((e) => {
      const s = treffer(e.tw, t) * 2 || treffer(e.dw, t) * 0.7;
      return s ? [{ e, s }] : [];
    });
    let hits = finde(start);
    if (!hits.length && !ziele.length && start.length >= 5) {
      // a typing error: take the closest word of the index
      const limit = start.length >= 8 ? 2 : 1;
      let best = limit + 1;
      let wort = "";
      for (const w of new Set(index.flatMap((e) => [...e.tw, ...e.dw]))) {
        if (w.length < 4) continue;
        const d = abstand(start, stem(w), limit);
        if (d < best) [best, wort] = [d, stem(w)];
      }
      if (wort) hits = finde(wort);
    }
    if (!hits.length && !ziele.length) {
      ohne.push(r);
      continue;
    }
    // rare words say more about what is meant than "Heizung" or "Bad"
    const gewicht = Math.log(1 + index.length / Math.max(1, hits.length));
    for (const { e, s } of hits) score.set(e, (score.get(e) ?? 0) + s * gewicht);
    ziele.forEach((h, i) => {
      const e = index.find((x) => x.h === h);
      if (e) score.set(e, (score.get(e) ?? 0) + 22 - i * 3);
    });
  }

  const items = [...score]
    .map(([e, s]) => ({ e, s: e.k === "Produkt" || e.k === "Aktuelles" ? s * 0.75 : s })) // pages and guides first
    .sort((a, b) => b.s - a.s || a.e.t.length - b.e.t.length)
    .slice(0, max)
    .map((x) => x.e);
  return { items, ohne };
}
