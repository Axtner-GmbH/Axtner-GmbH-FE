import { z } from "zod";
import { farbeVon, type CardProduct } from "./katalog";

/** One entry of the Merkliste and the texts made from it. No browser access: usable on the server too. */

/** One line of plain text: no line breaks or control characters, limited length. */
const zeile = (max: number) =>
  z.string().transform((s) => s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, max));

export const eintragSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,160}$/),
  name: zeile(120).refine(Boolean),
  marke: zeile(60).catch(""),
  nummer: zeile(60).catch(""),
  farbe: zeile(60).catch(""),
  bild: z.string().regex(/^\/(images|frappe-files)\/[\w./%-]+$/).optional().catch(undefined),
});
export type MerkEintrag = z.infer<typeof eintragSchema>;

export const alsEintrag = (p: CardProduct): MerkEintrag => ({
  slug: p.slug,
  name: p.name,
  marke: p.brand,
  nummer: p.sku,
  farbe: farbeVon(p) ?? "",
  bild: p.image?.src,
});

/* ───────── hand-over to the contact form ───────── */

export const MERKLISTE_ANFRAGE = "/kontakt?merkliste=1#anfrage";

/** Contact form for a single product; works without the list and without stored data. */
export function anfrageHref(p: MerkEintrag) {
  const q = new URLSearchParams({ produkt: p.slug, name: p.name });
  if (p.marke) q.set("marke", p.marke);
  if (p.nummer) q.set("nummer", p.nummer);
  if (p.farbe) q.set("farbe", p.farbe);
  return `/kontakt?${q}#anfrage`;
}

function produktZeile(e: MerkEintrag) {
  const angaben = [
    // most names already contain the brand
    e.marke && !e.name.toLowerCase().includes(e.marke.toLowerCase()) ? `Marke ${e.marke}` : "",
    e.farbe ? `Ausführung ${e.farbe}` : "",
    e.nummer ? `Artikelnummer ${e.nummer}` : "",
  ].filter(Boolean);
  return `- ${e.name}${angaben.length ? ` (${angaben.join(", ")})` : ""}`;
}

const KOPF = "Ich interessiere mich für diese Produkte:";
const FUSS = "Mein Vorhaben: ";
/** The field allows 5000 characters; the visitor needs room for their own words. */
const PLATZ = 4200;

/**
 * Message with the products as plain, editable text. Text the visitor already wrote stays; only products that are not
 * mentioned yet are added.
 */
export function nachrichtMit(produkte: MerkEintrag[], text: string) {
  const vorhanden = text.split("\n").map((z) => z.trim());
  const neu = produkte.filter((p) => !vorhanden.some((z) => z === `- ${p.name}` || z.startsWith(`- ${p.name} (`))).map(produktZeile);
  if (!neu.length) return text;
  const zeilen: string[] = [];
  let laenge = text.length;
  for (const z of neu) {
    if (laenge + z.length > PLATZ) {
      zeilen.push(`- und ${neu.length - zeilen.length} weitere`);
      break;
    }
    zeilen.push(z);
    laenge += z.length + 1;
  }
  if (text.startsWith(KOPF)) return text.replace(KOPF, () => `${KOPF}\n${zeilen.join("\n")}`);
  return `${KOPF}\n${zeilen.join("\n")}\n\n${text.trim() || FUSS}`;
}

export const betreffFuer = (produkte: MerkEintrag[]) => (produkte.length === 1 ? `Angebot: ${produkte[0].name}` : `Angebot für ${produkte.length} Produkte`);
