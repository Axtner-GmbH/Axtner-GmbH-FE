import { ceilSafe, isValidPositive, type Calc } from "./format";

/**
 * Tile quantity – pure geometry.
 *
 *   Boden (m²)        = Länge × Breite
 *   Wände brutto (m²) = 2 × (Länge + Breite) × Fliesenhöhe
 *   Öffnungen (m²)    = Σ Anzahl × Breite × min(Höhe, Fliesenhöhe)
 *   Fläche netto      = Boden + max(0, Wände brutto − Öffnungen)
 *   mit Verschnitt    = Fläche netto × (1 + Verschnitt % ÷ 100)
 *   Fliesen (Stück)   = aufrunden(mit Verschnitt ÷ (Fliesenlänge × Fliesenbreite))
 *   Pakete            = aufrunden(Fliesen ÷ Fliesen pro Paket)
 *   Kleber/Fugenmasse = Fläche netto × Verbrauch laut Datenblatt (kg/m²)
 * Joints are ignored (slightly conservative: a few tiles more).
 */

export type Oeffnung = { breite: number | null; hoehe: number | null; anzahl: number | null };

export type FliesenInput = {
  laenge: number | null;
  breite: number | null;
  hoehe: number | null;
  boden: boolean;
  waende: boolean;
  oeffnungen: Oeffnung[];
  fliesenLaengeCm: number | null;
  fliesenBreiteCm: number | null;
  verschnittProzent: number | null;
  fliesenProPaket: number | null;
  kleberKgM2: number | null;
  fugeKgM2: number | null;
};

export type FliesenErgebnis = {
  bodenM2: number;
  wandBruttoM2: number;
  oeffnungenM2: number;
  nettoM2: number;
  mitVerschnittM2: number;
  fliesenM2: number;
  fliesen: number;
  pakete: number | null;
  kleberKg: number | null;
  fugeKg: number | null;
};

export function berechneFliesen(i: FliesenInput): Calc<FliesenErgebnis> {
  const fehlend: string[] = [];
  if (!i.boden && !i.waende) fehlend.push("Boden oder Wände auswählen");
  if (!isValidPositive(i.laenge)) fehlend.push("Raumlänge");
  if (!isValidPositive(i.breite)) fehlend.push("Raumbreite");
  if (i.waende && !isValidPositive(i.hoehe)) fehlend.push("Fliesenhöhe an den Wänden");
  if (!isValidPositive(i.fliesenLaengeCm)) fehlend.push("Fliesenlänge");
  if (!isValidPositive(i.fliesenBreiteCm)) fehlend.push("Fliesenbreite");
  if (i.verschnittProzent === null || !Number.isFinite(i.verschnittProzent) || i.verschnittProzent < 0) fehlend.push("Verschnitt");
  if (fehlend.length > 0) return { ok: false, fehlend };

  const l = i.laenge as number;
  const b = i.breite as number;
  const h = i.waende ? (i.hoehe as number) : 0;
  const bodenM2 = i.boden ? l * b : 0;
  const wandBruttoM2 = i.waende ? 2 * (l + b) * h : 0;
  const oeffnungenM2 = i.waende
    ? i.oeffnungen.reduce((sum, o) => {
        if (!isValidPositive(o.breite) || !isValidPositive(o.hoehe)) return sum;
        const n = isValidPositive(o.anzahl) ? Math.round(o.anzahl) : 1;
        return sum + n * o.breite * Math.min(o.hoehe, h);
      }, 0)
    : 0;
  const nettoM2 = bodenM2 + Math.max(0, wandBruttoM2 - oeffnungenM2);
  const mitVerschnittM2 = nettoM2 * (1 + (i.verschnittProzent as number) / 100);
  const fliesenM2 = ((i.fliesenLaengeCm as number) / 100) * ((i.fliesenBreiteCm as number) / 100);
  const fliesen = ceilSafe(mitVerschnittM2 / fliesenM2);
  return {
    ok: true,
    bodenM2,
    wandBruttoM2,
    oeffnungenM2,
    nettoM2,
    mitVerschnittM2,
    fliesenM2,
    fliesen,
    pakete: isValidPositive(i.fliesenProPaket) ? ceilSafe(fliesen / Math.floor(i.fliesenProPaket)) : null,
    kleberKg: isValidPositive(i.kleberKgM2) ? nettoM2 * i.kleberKgM2 : null,
    fugeKg: isValidPositive(i.fugeKgM2) ? nettoM2 * i.fugeKgM2 : null,
  };
}
