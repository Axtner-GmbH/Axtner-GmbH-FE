/**
 * Components report what the heatmap tracker cannot see in the DOM (search terms and their hit count, steps in tools).
 * They only dispatch a browser event; the HeatmapTracker listens to it ONLY after "Statistik" consent, so without
 * consent nothing is collected and components never need to know about consent.
 * Calculators need no call: an element with data-werkzeug="<id>" around them is enough (start / genutzt).
 */
export const MELDE_EVENT = "axtner:heatmap";

export type HeatmapMeldung = { suche: { begriff: string; treffer: number } } | { werkzeug: { id: string; schritt: string } };

function melden(detail: HeatmapMeldung) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<HeatmapMeldung>(MELDE_EVENT, { detail }));
}

/** Search term with its number of hits. Terms that look like an e-mail address or phone number are never sent. */
export function meldeSuche(begriff: string, treffer: number) {
  const b = begriff.trim().replace(/\s+/g, " ").toLowerCase().slice(0, 60);
  if (b.length < 2 || /@|\d{4,}/.test(b)) return;
  melden({ suche: { begriff: b, treffer } });
}

/** Step in a tool, e.g. meldeWerkzeug("3d-planer", "einrichten"). */
export function meldeWerkzeug(id: string, schritt: string) {
  melden({ werkzeug: { id, schritt } });
}
