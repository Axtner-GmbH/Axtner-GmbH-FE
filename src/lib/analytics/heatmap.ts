import { z } from "zod";

/**
 * Heatmap & website analysis, stored by the Frappe app `oekovolt_heatmap` (only after "Statistik" consent).
 * Contract: oekovolt_heatmap/heatmap/doctype/heatmap_zelle/api.py (erfassen, auswertung) and heatmap/erweitert.py.
 * The app keeps only counters per path, device and day/month: no visit id, no IP, no input values.
 *
 * The browser sends one payload per page view (and a follow-up with `folge: true` if the visitor returns to the tab
 * and clicks on). The website server adds the device class and forwards it to `erfassen`.
 */
export const ERFASSEN = "oekovolt_heatmap.heatmap.doctype.heatmap_zelle.api.erfassen";
export const AUSWERTUNG = "oekovolt_heatmap.heatmap.doctype.heatmap_zelle.api.auswertung";

export const KANAELE = ["Anzeige", "Social Media", "E-Mail", "Offline/QR", "Kampagne", "Suchmaschine", "KI-Assistent", "Verweis", "Direkt", "Intern"] as const;
export const ELEMENT_ARTEN = ["cta", "link", "button", "feld", "bild", "text", "sonstiges"] as const;
export const FORMULAR_EREIGNISSE = ["start", "fokus", "fehler", "abbruch", "absenden"] as const;
export const AUSSTIEG_ARTEN = ["intern", "extern", "tel", "mail", "schliessen"] as const;
export type Kanal = (typeof KANAELE)[number];
export type Geraet = "mobil" | "tablet" | "desktop";

const anteil = z.number().finite().min(0).max(1);

export const klickSchema = z.object({
  /** CSS selector of the clicked element (document.querySelector finds it again for the visual view) */
  sel: z.string().min(1).max(200),
  /** click position inside the element, 0..1 (the app rounds to a 0.05 grid) */
  rx: anteil,
  ry: anteil,
  /** readable name (link/button text), type, link target, vertical position on the page 0..1 */
  name: z.string().max(80).optional(),
  art: z.enum(ELEMENT_ARTEN).optional(),
  ziel: z.string().max(140).optional(),
  y: anteil.optional(),
  /** dead click (nothing clickable there) / rage click (3+ clicks in one spot) */
  tot: z.boolean().optional(),
  wut: z.boolean().optional(),
});

export const heatmapSchema = z.object({
  /** lowercase path without query/hash, only a-z 0-9 / . _ - (the app's rule) */
  pfad: z.string().max(200).regex(/^\/[a-z0-9/._-]*$/),
  klicks: z.array(klickSchema).max(100).default([]),
  /** deepest scroll position in % */
  scroll: z.number().finite().min(0).max(100).default(0),
  folge: z.boolean().optional(),
  kanal: z.enum(KANAELE).optional(),
  /** active seconds on the page */
  dauer: z.number().finite().min(0).max(1800).optional(),
  /** page height and window height in px (fold line) */
  hoehe: z.number().finite().min(0).max(200000).optional(),
  vh: z.number().finite().min(0).max(10000).optional(),
  /** layout version: changes when the page's sections change */
  version: z.string().max(16).optional(),
  abschnitte: z
    .array(z.object({ id: z.string().min(1).max(60), titel: z.string().max(80).optional(), von: anteil, bis: anteil, sek: z.number().finite().min(0).max(600).optional() }))
    .max(40)
    .optional(),
  formular: z
    .array(z.object({ formular: z.string().min(1).max(40), feld: z.string().max(40).optional(), ereignis: z.enum(FORMULAR_EREIGNISSE) }))
    .max(60)
    .optional(),
  ausstieg: z.object({ art: z.enum(AUSSTIEG_ARTEN), abschnitt: z.string().max(60).optional() }).optional(),
  /** site search: settled term and its number of hits (0 = nothing found) */
  suche: z.array(z.object({ begriff: z.string().min(2).max(60), treffer: z.number().int().min(0).max(10000) })).max(10).optional(),
  /** 404 page: sent with pfad "/404", the address that was not found */
  nicht_gefunden: z.string().max(200).optional(),
  /** steps in tools (calculators, assistants, 3D planner) */
  werkzeug: z.array(z.object({ id: z.string().min(1).max(40), schritt: z.string().min(1).max(40) })).max(30).optional(),
  /** JavaScript errors on the page (message + file:line, no query strings or long numbers) */
  jsfehler: z.array(z.object({ meldung: z.string().min(1).max(140) })).max(5).optional(),
});
export type HeatmapErfassung = z.infer<typeof heatmapSchema>;
export type HeatmapKlick = z.infer<typeof klickSchema>;

/** Result of `auswertung` (for the visual view on the website). */
export type HeatmapAuswertung = {
  pfad: string;
  geraet: Geraet | null;
  aufrufe: number;
  klicks: { sel: string; rx: number; ry: number; anzahl: number }[];
  /** cumulative: per depth 10..100, the page views that reached at least that depth */
  scroll: { tiefe: number; anzahl: number }[];
};

/** "Über uns – Geschichte" → "ueber-uns-geschichte" (ids for sections and forms, the app keeps a-z 0-9 _ . : -). */
export function kennung(s: string, max = 40): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9_.:-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/, "");
}

/** Path as the app stores it: lowercase, no trailing slash, only allowed characters (else null: not tracked). */
export function heatmapPfad(pathname: string): string | null {
  let p = pathname.split("?")[0].split("#")[0].toLowerCase();
  try {
    p = decodeURIComponent(p);
  } catch {}
  p = p.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  if (p.length > 1) p = p.replace(/\/+$/, "") || "/";
  return /^\/[a-z0-9/._-]*$/.test(p) && !p.startsWith("//") && p.length <= 200 ? p : null;
}
