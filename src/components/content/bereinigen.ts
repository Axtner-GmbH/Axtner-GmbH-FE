import type { Article, RichNode } from "@/lib/data/content-schema";
import type { Block, ServicePage } from "@/lib/data/types";
import { ohneOffene as ohneWerte, saetze } from "./offeneWerte";
import { ziel, zielOderKontakt, zielOk } from "./ziele";

/**
 * Prepares content for rendering. Values that are still open ([PRÜFEN: …], facts without a value) never show on the page
 * (owner's rule), so whatever would stay empty without them goes too: the sentence, the list item, the table column or
 * row, the box, the question, the section. Where a price is missing, the table keeps the factors that decide it and says
 * where a price comes from; headings and captions stop promising figures. Nothing in the content changes: once a value is
 * confirmed in the facts registry, the column, the caption and the heading are back on their own.
 *
 * Links are resolved here as well (ziele.ts): buttons fall back to the overview page, cards to missing pages are left out.
 * Every removed open point is returned in `offen` and rendered as a hidden marker for scripts/content-qa.mjs.
 */

const LINK = /\[([^\]]+)\]\((\/[^)\s]+)\)/g;
/** Words right before a link that send the reader to it ("… erklärt der Ratgeber [X]"). */
const VERWEIS = /(?:\bArtikeln?|[Rr]atgeber|Glossar|Glossarbeitrag|\bSeite|\bRubrik|\bunter|\bsiehe|Badinspiration|\bBlick auf die)(?: zum| unter)?\s*$/;

/** true = the passage sends the reader to a page that does not exist. A linked term inside a statement ("Das [Kältemittel](…) ist …") is none. */
const verweistInsLeere = (s: string) => [...s.matchAll(LINK)].some((m) => !zielOk(m[2]) && VERWEIS.test(s.slice(0, m.index)));

/**
 * "Mehr dazu im Artikel X" promises a page. While X is not published the pointer goes: only the clause when it hangs
 * on a statement ("… – mehr dazu im Ratgeber X.", "…; siehe X"), otherwise the sentence. External sources stay.
 */
function ohneVerweise(text: string) {
  if (!verweistInsLeere(text)) return text;
  return saetze(text)
    .flatMap((s) => {
      if (!verweistInsLeere(s) || /\]\(https?:/.test(s)) return [s];
      const teile = s.split(/(?:;| –) /);
      const rest = teile.filter((t) => !verweistInsLeere(t));
      if (rest.length === 0 || verweistInsLeere(teile[0])) return rest.length && /;/.test(s) ? [`${gross(rest.join("; ").replace(/[.]$/, ""))}.`] : [];
      const ende = s.trimEnd().match(/[.!?]$/)?.[0] ?? "";
      return [`${s.slice(0, s.indexOf(teile[1], teile[0].length)).replace(/(?:;| –) $/, "").replace(/[.!?]$/, "")}${ende}`];
    })
    .join(" ");
}

/** Text ready to show: without open values and without pointers to missing pages. */
const ohneOffene = (text: string, offen?: string[]) => ohneVerweise(ohneWerte(text, offen));

/** Where a visitor gets a price on this page. */
type Kontext = { thema: "bad" | "heizung" | "sonst"; anfrage: string };

export function kontextVon(slug: string, formular = false): Kontext {
  const thema = /(^|\/)bad(\/|$)|badsanierung|zuschuss-barriere/.test(slug) ? "bad" : /heizung|waermepumpe/.test(slug) ? "heizung" : "sonst";
  const anfrage = slug === "samsung-klimaanlage" ? "#angebot" : formular ? "#anfrage" : "/kontakt";
  return { thema, anfrage };
}

const PREIS_KOPF = /richtwert|preis|kosten|betrag/i;
/** Sentences that announce figures which are not there. */
const VERSPRICHT_PREIS = /Richtwert|Sie geben einen ersten Rahmen|nicht (einfach )?(addieren|enthalten)/;
const ohneVersprechen = (text: string) =>
  saetze(text)
    .filter((s) => !VERSPRICHT_PREIS.test(s))
    .join(" ");
const gross = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function preisHinweis(k: Kontext) {
  if (k.thema === "bad")
    return "Einen Preisrahmen für Ihr Bad berechnet der [Bad-Budgetkalkulator](/leistungen/planungshilfen/bad-budgetkalkulator). Den verbindlichen Preis nennen wir Ihnen nach dem Aufmaß vor Ort.";
  if (k.thema === "heizung")
    return "Den Preis für Ihr Haus nennen wir Ihnen nach einer Besichtigung im Angebot: [Heizungsanfrage starten](/leistungen/planungshilfen/heizungsanfrage-assistent).";
  return `Den Preis für Ihr Vorhaben nennen wir Ihnen im Angebot: [Anfrage stellen](${k.anfrage}).`;
}

/** Heading of a section whose price column is missing: what it does answer instead of "Kosten". */
function ohnePreisTitel(titel: string, k: Kontext) {
  if (titel === "Kosten") return "Was den Preis bestimmt";
  if (titel === "Kosten und Förderung") return "Preisfaktoren und Förderung";
  const von = titel.match(/^Kosten ((?:der|des|einer|eines) .+)$/);
  if (von) return `Was den Preis ${von[1]} bestimmt`;
  const nach = titel.match(/^Richtwerte nach (.+)$/);
  if (nach) return `Was den Preis bestimmt: ${nach[1]}`;
  // the bathroom calculator does give a price range, so there the question stays
  if (/^Was kostet /.test(titel) && k.thema !== "bad") return "Was bestimmt den Preis?";
  return titel;
}

type Tabelle = Extract<RichNode, { type: "table" }>;

/** Caption without the promise: "Richtwerte für eine neue Heizung, inklusive Montage" → "Neue Heizung: Was den Preis bestimmt". */
function ohnePreisCaption(caption: string, kopf: string[]) {
  if (!/^Richtwert/.test(caption)) return caption;
  const thema = gross(
    caption
      .replace(/^Richtwerte?\s+(?:für\s+)?(?:(?:eine[nrs]?|ein|den|die|das)\s+)?/, "")
      .replace(/,? (?:inklusive (?:Montage|aller Gewerke)|vor Förderung|mit Montage)/g, ""),
  );
  const rest = kopf.slice(1).filter((h) => h !== "Mehr dazu" && !PREIS_KOPF.test(h.replace(/^Was den Preis .*/, "")));
  return rest.length === 1 ? `${thema}: ${rest[0].replace(/^Was /, "was ")}` : thema;
}

/** null = nothing left to show. `preisWeg` = the table promised prices and most of them are open. */
function tabelle(n: Tabelle, offen: string[]): { node: Tabelle | null; preisWeg: boolean } {
  // a cell that only names a missing page ("Mehr dazu": [X]) is empty; the first column names the row and stays
  const roh = n.rows.map((r) => r.map((c, ci) => (ci > 0 && /^\[[^\]]+\]\(\/[^)\s]+\)$/.test(c) && !zielOk(c.slice(c.indexOf("](") + 2, -1)) ? "" : ohneOffene(c, offen))));
  const note = n.note ? ohneOffene(n.note, offen) : undefined;
  const luecke = (ri: number, ci: number) => n.rows[ri][ci] !== "" && roh[ri][ci] === "";
  let preisWeg = false;
  const spalten = n.head.map((h, ci) => {
    if (ci === 0) return true;
    const offeneZellen = n.rows.filter((_, ri) => luecke(ri, ci)).length;
    if (offeneZellen === 0) return true;
    const gefuellt = roh.map((r) => r[ci]).filter(Boolean);
    if (PREIS_KOPF.test(h)) {
      if (offeneZellen * 2 >= n.rows.length) preisWeg = true;
      // a price column without a single figure says nothing
      return gefuellt.some((c) => /\d|\{\{f:/.test(c));
    }
    return gefuellt.length > 0;
  });
  // in a comparison (one thing per column) a row with a gap compares nothing
  const vergleich = n.head[0] === "" || n.head[0] === "Merkmal";
  const rows = roh.flatMap((r, ri) => {
    const werte = r.map((c, ci) => ({ c, ci })).filter(({ ci }) => ci > 0 && spalten[ci]);
    if (!werte.some(({ c }) => c)) return [];
    if (vergleich && werte.some(({ ci }) => luecke(ri, ci))) {
      if (PREIS_KOPF.test(r[0])) preisWeg = true;
      return [];
    }
    return [r.map((c, ci) => (luecke(ri, ci) && PREIS_KOPF.test(n.head[ci]) ? "individuell" : c)).filter((_, ci) => spalten[ci])];
  });
  const head = n.head.filter((_, ci) => spalten[ci]);
  if (rows.length === 0 || head.length < 2) return { node: null, preisWeg };
  return {
    node: {
      ...n,
      head,
      rows,
      caption: preisWeg ? ohnePreisCaption(n.caption, head) : n.caption,
      note: (preisWeg && note ? ohneVersprechen(note) : note) || undefined,
    },
    preisWeg,
  };
}

const istTitel = (n: RichNode) => n.type === "h2" || n.type === "h3";
const rang = (n: RichNode) => (n.type === "h2" ? 2 : n.type === "h3" ? 3 : 9);
/** Placeholders that render nothing. */
const unsichtbar = (n: RichNode) => n.type === "praxis" && !n.text;

/** Long-form content without its gaps. `preisWeg` tells the section around it that its prices are missing. */
export function bereinigeNodes(nodes: RichNode[], k: Kontext, offen: string[]): { nodes: RichNode[]; preisWeg: boolean } {
  const t = (s: string) => ohneOffene(s, offen);
  const out: RichNode[] = [];
  let preisWeg = false;

  for (const [ni, n] of nodes.entries()) {
    switch (n.type) {
      case "p": {
        const text = t(n.text);
        if (text) out.push({ ...n, text });
        break;
      }
      case "ul":
      case "ol":
      case "checklist": {
        const items = n.items.map(t).filter(Boolean);
        if (items.length) out.push({ ...n, items });
        break;
      }
      case "callout": {
        const text = t(n.text);
        if (text) out.push({ ...n, text });
        break;
      }
      case "steps":
        out.push({ ...n, items: n.items.map((s) => ({ ...s, text: t(s.text) })) });
        break;
      case "table": {
        const r = tabelle(n, offen);
        if (r.preisWeg) {
          preisWeg = true;
          // the text and the heading above the table stop announcing figures
          for (let i = out.length - 1; i >= 0; i--) {
            const v = out[i];
            if (v.type === "h2" || v.type === "h3") {
              out[i] = { ...v, text: ohnePreisTitel(v.text, k) };
              break;
            }
            if (v.type === "p") {
              const text = ohneVersprechen(v.text);
              if (text) out[i] = { ...v, text };
              else out.splice(i, 1);
            }
          }
        }
        if (r.node) out.push(r.node);
        // already said by the note or the paragraph after the table ("Ihren persönlichen Rahmen berechnet der Bad-Budgetkalkulator")?
        const danach = nodes[ni + 1];
        if (r.preisWeg && !/\]\(\/(leistungen\/planungshilfen|rechner)\//.test(`${r.node?.note ?? ""} ${danach?.type === "p" ? danach.text : ""}`)) out.push({ type: "p", text: preisHinweis(k) });
        break;
      }
      case "links": {
        const items = n.items.filter((l) => zielOk(l.href));
        if (items.length) out.push({ ...n, items });
        break;
      }
      default:
        out.push(n);
    }
  }

  // two price tables on one page: the sentence about the price is needed once
  const hinweis = preisHinweis(k);
  let gesagt = false;
  const einmal = out.filter((n) => !(n.type === "p" && n.text === hinweis) || (!gesagt && (gesagt = true)));

  // headings whose section lost everything
  const bleibt = einmal.filter((n, i) => {
    if (!istTitel(n)) return true;
    for (let j = i + 1; j < einmal.length && rang(einmal[j]) > rang(n); j++) if (!istTitel(einmal[j]) && !unsichtbar(einmal[j])) return true;
    return false;
  });
  return { nodes: bleibt, preisWeg };
}

/** Questions without an answer are left out; a price question that lost its figure says where the price comes from. */
export function bereinigeFaq<T extends { question: string; answer: string }>(items: T[], offen: string[]): T[] {
  return items.flatMap((f) => {
    const answer = ohneOffene(f.answer, offen);
    if (answer === f.answer) return [f];
    const ersterWeg = !answer.startsWith(saetze(f.answer)[0]);
    if (ersterWeg && /kostet|Kosten|Preis/.test(f.question))
      return [{ ...f, answer: `Das hängt von Ihrem Haus und vom Umfang der Arbeiten ab; den Preis für Ihr Vorhaben nennen wir Ihnen auf Anfrage.${answer ? ` ${answer}` : ""}` }];
    return answer ? [{ ...f, answer }] : [];
  });
}

/** One block without its gaps; null = nothing left. */
function bereinigeBlock(b: Block, k: Kontext, offen: string[]): Block | null {
  const t = (s: string) => ohneOffene(s, offen);
  const texte = (list: string[]) => list.map(t).filter(Boolean);
  switch (b.type) {
    case "intro": {
      const paragraphs = texte(b.paragraphs);
      return paragraphs.length ? { ...b, paragraphs } : null;
    }
    case "textImage": {
      const paragraphs = texte(b.paragraphs);
      const bullets = b.bullets ? texte(b.bullets) : undefined;
      if (!paragraphs.length && !bullets?.length) return null;
      return { ...b, paragraphs, bullets: bullets?.length ? bullets : undefined, cta: ziel(b.cta) ?? undefined };
    }
    case "features":
    case "steps":
      // the title alone still says something (a step, a benefit)
      return { ...b, items: b.items.map((it) => ({ ...it, text: t(it.text) })) } as Block;
    case "photoCards":
      return { ...b, items: b.items.map((it) => ({ ...it, text: t(it.text), href: it.href && zielOk(it.href) ? it.href : undefined })) };
    case "tiles": {
      const items = b.items.filter((it) => zielOk(it.href)).map((it) => ({ ...it, text: t(it.text) }));
      return items.length ? { ...b, items } : null;
    }
    case "faq": {
      const items = bereinigeFaq(b.items, offen);
      return items.length ? { ...b, items } : null;
    }
    case "subsidy": {
      const items = b.items.filter((it) => t(it.value) && t(it.label));
      return items.length ? { ...b, items } : null;
    }
    case "einwaende": {
      const items = b.items.map((it) => ({ ...it, antwort: t(it.antwort), link: it.link && zielOk(it.link.href) ? it.link : undefined })).filter((it) => it.antwort);
      return items.length ? { ...b, items } : null;
    }
    case "prose": {
      const r = bereinigeNodes(b.nodes, k, offen);
      if (r.nodes.length === 0) return null;
      const heading = b.heading && r.preisWeg ? ohnePreisTitel(b.heading, k) : b.heading;
      return { ...b, heading, intro: b.intro && (t(b.intro) || undefined), nodes: r.nodes };
    }
    case "foerderBox":
      return { ...b, text: t(b.text), primary: ziel(b.primary) ?? { label: "Förderung anfragen", href: k.anfrage }, secondary: ziel(b.secondary) ?? undefined };
    case "cta": {
      const primary = zielOderKontakt(b.primary);
      const secondary = ziel(b.secondary);
      return { ...b, text: t(b.text), primary, secondary: secondary && secondary.href !== primary.href ? secondary : undefined };
    }
    case "band":
      return t(b.text) ? { ...b, text: t(b.text), link: zielOderKontakt(b.link) } : null;
    case "related": {
      const items = b.items.filter((it) => zielOk(it.href));
      return items.length ? { ...b, items } : null;
    }
    default:
      return b;
  }
}

/** A service page ready to render. Await ladeZiele() first. */
export function bereinigeSeite(page: ServicePage): { page: ServicePage; offen: string[] } {
  const offen: string[] = [];
  const k = kontextVon(page.slug, page.blocks.some((b) => b.type === "anfrage" || b.type === "form"));
  const t = (s: string) => ohneOffene(s, offen);
  const answerText = page.answer ? t(page.answer.text) : "";
  return {
    page: {
      ...page,
      hero: { ...page.hero, text: page.hero.text && (t(page.hero.text) || undefined), ctas: page.hero.ctas?.flatMap((c) => ziel(c) ?? []) },
      answer: page.answer && answerText ? { ...page.answer, text: answerText, facts: page.answer.facts.filter((f) => t(f.value) && t(f.label)) } : undefined,
      blocks: page.blocks.flatMap((b) => bereinigeBlock(b, k, offen) ?? []),
    },
    offen,
  };
}

/** An article ready to render (table of contents, word count and structured data use the same version). Await ladeZiele() first. */
export function bereinigeArtikel(a: Article): { article: Article; offen: string[] } {
  const offen: string[] = [];
  const { nodes } = bereinigeNodes(a.body, kontextVon(a.slug), offen);
  return {
    article: { ...a, lead: ohneOffene(a.lead, offen), body: nodes, faq: bereinigeFaq(a.faq, offen), related: a.related.filter((l) => zielOk(l.href)) },
    offen,
  };
}
