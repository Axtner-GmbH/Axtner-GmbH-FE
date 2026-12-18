import type { Product } from "@/lib/data/types";
import { kategorieVon } from "@/content/catalog-kategorien";
import { farbeVon, masseText } from "./katalog";

/**
 * Turns the wholesale data of a product into something a visitor can read. Nothing is added: lines broken in the
 * middle of a sentence are joined, "Merkmal: Wert" lines become table rows, packaging data is left out.
 */

/** Wholesale shorthand: "GE Sigma20 BetPl., rund, 2-Mengen-Sp.", "VIA BIGLI WT-EHM mit160Auslauf" – not readable for visitors. */
export function istKurztext(text: string) {
  const t = text.trim();
  return (
    /,$/.test(t) ||
    /mit[A-Z\d]|[LBTH]:?\d+([,.]\d+)?x|\b[A-Z]{1,2}\d{4,}/.test(t) ||
    /\b(EHM|WT|VWBW|BW|FM-Set|THM|MST|HB|[A-Z]{2} HANSA\w+)\b/.test(t) ||
    /(^|\s)(m|f|Batt|Brausebatt|WT-Batt|Ausld|Mod|Wannenarm|BetPl|chr|1tlg)\.?(\s|,|$)/.test(t) ||
    /^[A-Z]{2} \S|^[A-ZÄÖÜ]{4,}\s/.test(t) ||
    /(^|\s)\d{5}(_\d)?(,|\s|$)/.test(t)
  );
}

/** Opening sentence: the product text if it reads as one, otherwise only what the data says for certain. */
export function einleitung(p: Product) {
  // text written by the importer when a product has no data; the approximate dimensions get their own note on the page
  const importText = / der Serie .+ von .+(Richtwerte für diese Produktgruppe|Originalmodell des Herstellers)/.test(p.description);
  const lesbar = p.description && !importText && !istKurztext(p.description);
  if (lesbar && p.description.split(/\s+/).length > 4) return p.description.replace(/([^.!?])$/, "$1.");
  const farbe = farbeVon(p);
  const masse = masseText(p.manufacturerDims);
  return `${lesbar ? p.description : p.name}${farbe ? `, Ausführung ${farbe}` : ""}.${masse ? ` Maße laut Hersteller: ${masse}.` : ""}`;
}

export type Angaben = { fakten: [string, string][]; punkte: string[]; absaetze: string[] };

/** Section titles and lines that only matter to a warehouse */
const LAGER = /^(LOGISTIK|VERPACKUNG)/i;
const UNWICHTIG = /^(BIM Daten|Bruttogewicht|Verpackungsma|Produktgruppe|EAN|Zolltarif)/i;
/** Section titles of the data sheets, alone on a line */
const TITEL = /^((zusätzlicher )?lieferumfang|(technische )?eigenschaften|verwendungszwecke?|technische (daten|highlights|informationen)|oberfläche|mehrfachfarbe|besonderheiten|features|hinweise?):?$/i;
/** A line that cannot be the end of a thought: the next line belongs to it. */
const OFFEN = /(,|-|–|:|\/|\s(der|die|das|des|dem|den|ein|eine|einem|einer|mit|und|oder|aus|für|zum|zur|zu|von|vom|in|im|auf|am|an|bei|durch|ohne|als|keramischen|with|the|of|and|for))$/i;

export function angaben(p: Product): Angaben {
  const zeilen = (p.features ?? []).map((z) => z.replace(/^\/\s*/, "").trim()).filter(Boolean);
  // data sheets in which every entry starts with a dash and wraps over several lines (mostly Hansa)
  const datenblatt = zeilen.filter((z) => /^- [^:]+:/.test(z)).length >= 4;
  const eintraege: string[] = [];
  let lager = false;
  for (const z of zeilen) {
    if (TITEL.test(z) || /^[A-ZÄÖÜ][A-ZÄÖÜ ]{5,}:?$/.test(z)) {
      lager = LAGER.test(z);
      eintraege.push(""); // ends a running entry
      continue;
    }
    if (lager) continue;
    const punkt = /^[-*•]\s*/.test(z);
    const letzter = eintraege[eintraege.length - 1];
    const weiter = !punkt && letzter && (OFFEN.test(letzter) || datenblatt);
    if (weiter) eintraege[eintraege.length - 1] = `${letzter} ${z}`;
    else eintraege.push(z.replace(/^[-*•]\s*/, ""));
  }

  const out: Angaben = { fakten: [], punkte: [], absaetze: [] };
  const gesehen = new Set<string>();
  for (const roh of eintraege) {
    const e = roh.replace(/\s+/g, " ").replace(/(\d)C\b/g, "$1 °C").replace(/[,;]$/, "").trim();
    if (e.length < 3 || UNWICHTIG.test(e) || gesehen.has(e)) continue;
    gesehen.add(e);
    const kv = /^([A-ZÄÖÜ][^:.!?]{2,34}):\s+(\S.*)$/.exec(e);
    if (kv && kv[2].length < 160 && !out.fakten.some(([k]) => k === kv[1].trim())) out.fakten.push([kv[1].trim(), kv[2].trim()]);
    else if (/:$/.test(e)) continue; // a heading without content
    else if (e.length > 110) out.absaetze.push(e);
    else out.punkte.push(e);
  }
  return out;
}

/* ───────── similar and matching products ───────── */

/** Same kind of product, closest first: other brands before the same series, then similar width. */
export function aehnliche(p: Product, alle: Product[], n = 4) {
  const abstand = (r: Product) =>
    (r.productType === p.productType ? 0 : 10) + (farbeVon(r) === farbeVon(p) ? 0 : 1) + Math.min(3, Math.abs(Math.log(r.width / p.width || 1)) * 3);
  return alle
    .filter((r) => r.slug !== p.slug && r.category === p.category)
    .sort((a, b) => abstand(a) - abstand(b))
    .slice(0, n);
}

/** What stands next to it in the bathroom: same brand first, then the same finish; one per product type in turn. */
export function dazu(p: Product, alle: Product[], n = 4) {
  const typ = p.productType ?? "";
  const typen =
    p.category === "armatur"
      ? /waschtisch/i.test(typ)
        ? ["Waschtische", "Aufsatzschalen", "Spiegel"]
        : /wannen/i.test(typ)
          ? ["Freistehende Badewannen", "Einbau-Badewannen", "Vorwand-Badewannen"]
          : ["Duschabtrennungen Walk-In", "Duschabtrennungen Ecke", "Duschwannen"]
      : p.category === "accessoire"
        ? /wc/i.test(typ)
          ? ["WCs", "Dusch-WCs", "Betätigungsplatten"]
          : /dusch/i.test(typ)
            ? ["Duschabtrennungen Walk-In", "Duschsysteme", "Duschwannen"]
            : ["Waschtische", "Waschtischarmaturen", "Spiegel"]
        : (kategorieVon(p.category)?.dazu ?? []);
  const wert = (r: Product) => (r.brand === p.brand ? 0 : 2) + (farbeVon(r) && farbeVon(r) === farbeVon(p) ? 0 : 1);
  // equally good products: a fixed but different order per product, so not every page shows the same four
  const streu = (r: Product) => [...(p.slug + r.slug)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7) / 9973;
  const jeTyp = typen.filter((t) => t !== typ).map((t) => alle.filter((r) => r.slug !== p.slug && r.productType === t).sort((a, b) => wert(a) + streu(a) - wert(b) - streu(b)));
  const out: Product[] = [];
  for (let i = 0; out.length < n && jeTyp.some((l) => i < l.length); i++) for (const l of jeTyp) if (l[i] && out.length < n) out.push(l[i]);
  return out;
}
