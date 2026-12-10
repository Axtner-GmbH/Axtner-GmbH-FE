/**
 * Rough cooling-load estimate for the Klima-Planer (rule of thumb per room, not a calculation to VDI 2078).
 * The values are common rules of thumb and are NOT verified against a source yet: the UI marks them
 * with [PRÜFEN] until Axtner confirms or replaces them. No prices here.
 */
export const KLIMA_PARAMS = {
  stand: "2026-12",
  verified: false,
  /** W per m² floor area by sun exposure */
  wattProM2: { wenig: 60, mittel: 75, stark: 100 },
  /** W per person beyond the first two */
  wattProPerson: 100,
  /** surcharge for rooms directly under the roof */
  dachFaktor: 1.15,
  /** reference ceiling height in m: higher rooms scale linearly */
  hoeheBezug: 2.5,
  /** usual nominal cooling capacities of indoor units in kW */
  klassen: [2.0, 2.5, 3.5, 5.0, 7.1],
} as const;

export type Sonne = keyof typeof KLIMA_PARAMS.wattProM2;
export type KlimaRaum = { id: string; name: string; laenge: number; breite: number; hoehe: number; sonne: Sonne; personen: number; dach: boolean };

export type RaumErgebnis = { flaeche: number; volumen: number; lastKw: number; geraete: number; klasseKw: number };

export function berechneRaum(r: KlimaRaum): RaumErgebnis {
  const p = KLIMA_PARAMS;
  const flaeche = r.laenge * r.breite;
  let watt = flaeche * p.wattProM2[r.sonne];
  watt *= Math.max(1, r.hoehe / p.hoeheBezug);
  if (r.dach) watt *= p.dachFaktor;
  watt += Math.max(0, r.personen - 2) * p.wattProPerson;
  const lastKw = watt / 1000;
  const max = p.klassen[p.klassen.length - 1];
  // large rooms: several units, so the air is distributed evenly
  const geraete = lastKw <= max ? 1 : Math.ceil(lastKw / 5);
  const je = lastKw / geraete;
  const klasseKw = p.klassen.find((k) => k >= je) ?? max;
  return { flaeche, volumen: flaeche * r.hoehe, lastKw, geraete, klasseKw };
}

export const kw = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const m2 = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });

export function zusammenfassung(raeume: KlimaRaum[], modus: "kuehlen" | "heizen") {
  const lines = raeume.map((r) => {
    const e = berechneRaum(r);
    return `- ${r.name}: ${m2(r.laenge)} × ${m2(r.breite)} m, Höhe ${m2(r.hoehe)} m (${m2(e.flaeche)} m²), Sonne: ${r.sonne}, Personen: ${r.personen}${r.dach ? ", Dachgeschoss" : ""} → Richtwert ${kw(e.lastKw)} kW, ${e.geraete} Innengerät(e) Klasse ${kw(e.klasseKw)} kW`;
  });
  const total = raeume.reduce((n, r) => n + berechneRaum(r).geraete, 0);
  return `Anfrage aus dem Klima-Planer (${modus === "kuehlen" ? "Kühlen" : "Kühlen und Heizen"})\n${lines.join("\n")}\nInnengeräte gesamt: ${total}\n(Richtwerte nach Faustformel, Stand ${KLIMA_PARAMS.stand})`;
}
