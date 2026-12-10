import { isValidPositive, type Calc } from "./format";

/**
 * Rough heat load estimate. Never a replacement for the room-by-room calculation per DIN EN 12831.
 *
 * Method A (Fläche):   Heizlast (kW) = Wohnfläche (m²) × spezifische Heizlast (W/m²) ÷ 1000
 * Method B (Verbrauch): Heizlast (kW) = Verbrauch (kWh, Brennwert) × Jahresnutzungsgrad ÷ Volllaststunden (h/a)
 */

export type Gebaeudestandard = "bestand-schlecht" | "bestand-gut" | "neubau" | "passivhaus";

export type Spanne = { min: number | null; max: number | null };

export type FlaechenErgebnis = { minKw: number | null; maxKw: number | null };

export function heizlastAusFlaeche(wohnflaeche: number | null, spanne: Spanne | undefined): Calc<FlaechenErgebnis> {
  const fehlend: string[] = [];
  if (!isValidPositive(wohnflaeche)) fehlend.push("Wohnfläche");
  if (!spanne || (spanne.min === null && spanne.max === null)) fehlend.push("Spezifische Heizlast für diesen Gebäudestandard (Parameter fehlt)");
  if (fehlend.length > 0 || !spanne || !isValidPositive(wohnflaeche)) return { ok: false, fehlend };
  return {
    ok: true,
    minKw: spanne.min === null ? null : (wohnflaeche * spanne.min) / 1000,
    maxKw: spanne.max === null ? null : (wohnflaeche * spanne.max) / 1000,
  };
}

export type VerbrauchErgebnis = { kw: number; waermeKwh: number; wattProM2: number | null };

export function heizlastAusVerbrauch(input: {
  verbrauchKwh: number | null;
  nutzungsgradProzent: number | null;
  volllaststunden: number | null;
  wohnflaeche: number | null;
}): Calc<VerbrauchErgebnis> {
  const fehlend: string[] = [];
  if (!isValidPositive(input.verbrauchKwh)) fehlend.push("Bisheriger Verbrauch");
  if (!isValidPositive(input.nutzungsgradProzent)) fehlend.push("Nutzungsgrad der bisherigen Heizung");
  if (!isValidPositive(input.volllaststunden)) fehlend.push("Volllaststunden (Parameter fehlt)");
  if (!isValidPositive(input.verbrauchKwh) || !isValidPositive(input.nutzungsgradProzent) || !isValidPositive(input.volllaststunden)) return { ok: false, fehlend };
  const waermeKwh = (input.verbrauchKwh * input.nutzungsgradProzent) / 100;
  const kw = waermeKwh / input.volllaststunden;
  return { ok: true, kw, waermeKwh, wattProM2: isValidPositive(input.wohnflaeche) ? (kw * 1000) / input.wohnflaeche : null };
}
