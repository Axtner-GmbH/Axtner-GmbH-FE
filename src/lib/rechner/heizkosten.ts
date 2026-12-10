import { isValidPositive } from "./format";

/**
 * Annual heating cost comparison (energy costs only, no investment, maintenance or base fees).
 * All efficiencies refer to the gross calorific value (Brennwert), like the kWh on a gas bill.
 *
 *   Wärmepumpe: Strom (kWh)        = Q ÷ JAZ;               Kosten = kWh × ct/kWh ÷ 100
 *   Gas:        Gas (kWh, Hs)      = Q ÷ Nutzungsgrad;       Kosten = kWh × ct/kWh ÷ 100
 *   Öl:         Liter              = Q ÷ Nutzungsgrad ÷ Brennwert(kWh/l);  Kosten = l × €/100 l ÷ 100
 *   Pellets:    kg                 = Q ÷ Nutzungsgrad ÷ Brennwert(kWh/kg); Kosten = kg × €/t ÷ 1000
 *   CO₂ (t)     = Brennstoff (kWh, Hs) × Umrechnung Hs→Hi × CO₂-Faktor (kg/kWh) ÷ 1000   (Gas, Öl; Pellets/Strom: kein BEHG-Preis)
 *   CO₂-Anteil im Preis = t × CO₂-Preis heute;  Szenario-Aufschlag = t × (CO₂-Preis Szenario − CO₂-Preis heute)
 */

export type SystemId = "waermepumpe" | "gas" | "oel" | "pellets";

export const SYSTEME: { id: SystemId; label: string }[] = [
  { id: "waermepumpe", label: "Wärmepumpe" },
  { id: "gas", label: "Gas-Brennwert" },
  { id: "oel", label: "Öl-Brennwert" },
  { id: "pellets", label: "Pellets" },
];

export type HeizkostenInput = {
  waermebedarf: number | null;
  strompreisCt: number | null;
  jaz: number | null;
  gaspreisCt: number | null;
  nutzungsgradGas: number | null;
  oelpreis100l: number | null;
  nutzungsgradOel: number | null;
  pelletpreisT: number | null;
  nutzungsgradPellets: number | null;
  /** Optional: CO₂ share already contained in the prices, and a higher price scenario. */
  co2PreisHeute: number | null;
  co2PreisSzenario: number | null;
};

export type HeizkostenParams = {
  brennwertOel: number | null;
  brennwertPellets: number | null;
  co2FaktorGas: number | null;
  co2FaktorOel: number | null;
  hsHiGas: number | null;
  hsHiOel: number | null;
};

export type SystemErgebnis =
  | {
      id: SystemId;
      label: string;
      ok: true;
      menge: number;
      einheit: string;
      kosten: number;
      co2Tonnen: number | null;
      co2Anteil: number | null;
      szenarioAufschlag: number | null;
      gesamt: number;
    }
  | { id: SystemId; label: string; ok: false; fehlend: string[] };

function co2(brennstoffKwhHs: number, hsHi: number | null, faktor: number | null) {
  if (hsHi === null || faktor === null) return null;
  return (brennstoffKwhHs * hsHi * faktor) / 1000;
}

export function berechneHeizkosten(input: HeizkostenInput, p: HeizkostenParams): SystemErgebnis[] {
  const q = input.waermebedarf;
  const qOk = isValidPositive(q);

  const co2Kosten = (tonnen: number | null) => {
    if (tonnen === null) return { co2Anteil: null, szenarioAufschlag: null };
    const heute = isValidPositive(input.co2PreisHeute) ? input.co2PreisHeute : null;
    const szenario = isValidPositive(input.co2PreisSzenario) ? input.co2PreisSzenario : null;
    return {
      co2Anteil: heute !== null ? tonnen * heute : null,
      szenarioAufschlag: heute !== null && szenario !== null ? tonnen * (szenario - heute) : null,
    };
  };

  const missing = (id: SystemId, checks: [boolean, string][]): SystemErgebnis | null => {
    const fehlend = checks.filter(([ok]) => !ok).map(([, label]) => label);
    if (!qOk) fehlend.unshift("Wärmebedarf");
    if (fehlend.length === 0) return null;
    return { id, label: SYSTEME.find((s) => s.id === id)!.label, ok: false, fehlend };
  };

  const results: SystemErgebnis[] = [];

  // Wärmepumpe
  {
    const m = missing("waermepumpe", [
      [isValidPositive(input.strompreisCt), "Strompreis"],
      [isValidPositive(input.jaz), "Jahresarbeitszahl"],
    ]);
    if (m) results.push(m);
    else {
      const kwh = (q as number) / (input.jaz as number);
      const kosten = (kwh * (input.strompreisCt as number)) / 100;
      results.push({ id: "waermepumpe", label: "Wärmepumpe", ok: true, menge: kwh, einheit: "kWh Strom", kosten, co2Tonnen: null, co2Anteil: null, szenarioAufschlag: null, gesamt: kosten });
    }
  }

  // Gas
  {
    const m = missing("gas", [
      [isValidPositive(input.gaspreisCt), "Gaspreis"],
      [isValidPositive(input.nutzungsgradGas), "Nutzungsgrad Gas"],
    ]);
    if (m) results.push(m);
    else {
      const kwh = (q as number) / ((input.nutzungsgradGas as number) / 100);
      const kosten = (kwh * (input.gaspreisCt as number)) / 100;
      const t = co2(kwh, p.hsHiGas, p.co2FaktorGas);
      const c = co2Kosten(t);
      results.push({ id: "gas", label: "Gas-Brennwert", ok: true, menge: kwh, einheit: "kWh Gas", kosten, co2Tonnen: t, ...c, gesamt: kosten + (c.szenarioAufschlag ?? 0) });
    }
  }

  // Öl
  {
    const m = missing("oel", [
      [isValidPositive(input.oelpreis100l), "Heizölpreis"],
      [isValidPositive(input.nutzungsgradOel), "Nutzungsgrad Öl"],
      [p.brennwertOel !== null, "Brennwert Heizöl (Parameter fehlt)"],
    ]);
    if (m) results.push(m);
    else {
      const kwh = (q as number) / ((input.nutzungsgradOel as number) / 100);
      const liter = kwh / (p.brennwertOel as number);
      const kosten = (liter * (input.oelpreis100l as number)) / 100;
      const t = co2(kwh, p.hsHiOel, p.co2FaktorOel);
      const c = co2Kosten(t);
      results.push({ id: "oel", label: "Öl-Brennwert", ok: true, menge: liter, einheit: "Liter Heizöl", kosten, co2Tonnen: t, ...c, gesamt: kosten + (c.szenarioAufschlag ?? 0) });
    }
  }

  // Pellets
  {
    const m = missing("pellets", [
      [isValidPositive(input.pelletpreisT), "Pelletpreis"],
      [isValidPositive(input.nutzungsgradPellets), "Nutzungsgrad Pellets"],
      [p.brennwertPellets !== null, "Brennwert Pellets (Parameter fehlt)"],
    ]);
    if (m) results.push(m);
    else {
      const kwh = (q as number) / ((input.nutzungsgradPellets as number) / 100);
      const kg = kwh / (p.brennwertPellets as number);
      const kosten = (kg * (input.pelletpreisT as number)) / 1000;
      results.push({ id: "pellets", label: "Pellets", ok: true, menge: kg, einheit: "kg Pellets", kosten, co2Tonnen: null, co2Anteil: null, szenarioAufschlag: null, gesamt: kosten });
    }
  }

  return results;
}
