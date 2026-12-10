import { isValidPositive, type Calc } from "./format";

/**
 * Running costs of a heat pump.
 *
 *   Wärmebedarf (kWh)  = bekannt, oder bisheriger Verbrauch (kWh, Brennwert) × Jahresnutzungsgrad der alten Heizung
 *   Strombedarf (kWh)  = Wärmebedarf ÷ Jahresarbeitszahl (JAZ)
 *   Stromkosten (€/a)  = Strombedarf × Arbeitspreis (ct/kWh) ÷ 100
 */

/** Heat demand from the previous fuel consumption (kWh on the gross calorific basis, as on gas bills). */
export function waermebedarfAusVerbrauch(verbrauchKwh: number, nutzungsgradProzent: number) {
  return (verbrauchKwh * nutzungsgradProzent) / 100;
}

/** Heating oil litres → kWh (gross calorific value per litre from rechner.json). */
export function oelLiterZuKwh(liter: number, brennwertKwhProLiter: number) {
  return liter * brennwertKwhProLiter;
}

export type WpBetrieb = { stromKwh: number; kosten: number };

export function wpBetriebskosten(waermebedarfKwh: number, jaz: number, strompreisCt: number): WpBetrieb {
  const stromKwh = waermebedarfKwh / jaz;
  return { stromKwh, kosten: (stromKwh * strompreisCt) / 100 };
}

export type WpErgebnis = {
  waermebedarf: number;
  betrieb: WpBetrieb;
  /** Same calculation at the lowest/highest JAZ of the field test, if both are known. */
  spanne: { jaz: number; kosten: number }[] | null;
  /** kWh per m² living area and year, as a plausibility check. */
  kennwert: number | null;
};

export function berechneWpKosten(
  input: { waermebedarf: number | null; jaz: number | null; strompreisCt: number | null; wohnflaeche: number | null },
  feldtest: { min: number | null; max: number | null },
): Calc<WpErgebnis> {
  const fehlend: string[] = [];
  if (!isValidPositive(input.waermebedarf)) fehlend.push("Wärmebedarf oder bisheriger Verbrauch");
  if (!isValidPositive(input.jaz)) fehlend.push("Jahresarbeitszahl");
  if (!isValidPositive(input.strompreisCt)) fehlend.push("Strompreis");
  if (!isValidPositive(input.waermebedarf) || !isValidPositive(input.jaz) || !isValidPositive(input.strompreisCt)) return { ok: false, fehlend };
  const strompreis = input.strompreisCt;
  const spanne =
    feldtest.min !== null && feldtest.max !== null
      ? [feldtest.min, feldtest.max].map((jaz) => ({ jaz, kosten: wpBetriebskosten(input.waermebedarf as number, jaz, strompreis).kosten }))
      : null;
  return {
    ok: true,
    waermebedarf: input.waermebedarf,
    betrieb: wpBetriebskosten(input.waermebedarf, input.jaz, strompreis),
    spanne,
    kennwert: isValidPositive(input.wohnflaeche) ? input.waermebedarf / input.wohnflaeche : null,
  };
}
