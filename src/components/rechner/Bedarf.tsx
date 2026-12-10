"use client";

import { useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { isValidPositive } from "@/lib/rechner/format";
import { paramOrNull, pv, pvText } from "@/lib/rechner/params";
import { oelLiterZuKwh, waermebedarfAusVerbrauch } from "@/lib/rechner/waermepumpe";
import { NumberField, ParamNote, RadioGroup, useNumber } from "./fields";

type Modus = "waerme" | "gas" | "oel";
type Kessel = "brennwert" | "alt";

const NUTZUNGSGRAD_ID: Record<"gas" | "oel", Record<Kessel, string>> = {
  gas: { brennwert: "nutzungsgrad-gas-brennwert", alt: "nutzungsgrad-gas-alt" },
  oel: { brennwert: "nutzungsgrad-oel-brennwert", alt: "nutzungsgrad-oel-alt" },
};

/**
 * Annual heat demand: entered directly, or derived from the previous gas (kWh) or oil (litres) consumption
 * × the annual efficiency of the old boiler (prefilled from rechner.json, editable).
 */
export function useBedarf(params: RechnerParams) {
  const [modus, setModus] = useState<Modus>("gas");
  const [kessel, setKesselState] = useState<Kessel>("alt");
  const menge = useNumber();
  const nutzungsgrad = useNumber(pvText(params, NUTZUNGSGRAD_ID.gas.alt));

  const setKessel = (k: Kessel, m: Modus = modus) => {
    setKesselState(k);
    if (m !== "waerme") nutzungsgrad.setRaw(pvText(params, NUTZUNGSGRAD_ID[m][k]));
  };
  const changeModus = (m: Modus) => {
    setModus(m);
    setKessel(kessel, m);
  };

  const brennwertOel = pv(params, "brennwert-heizoel");
  let verbrauchKwh: number | null = null;
  if (isValidPositive(menge.value)) {
    if (modus === "oel") verbrauchKwh = brennwertOel === null ? null : oelLiterZuKwh(menge.value, brennwertOel);
    else verbrauchKwh = menge.value;
  }
  const nutzungsgradProzent = modus === "waerme" ? 100 : nutzungsgrad.value;
  const waermebedarf =
    verbrauchKwh !== null && isValidPositive(nutzungsgradProzent) ? (modus === "waerme" ? verbrauchKwh : waermebedarfAusVerbrauch(verbrauchKwh, nutzungsgradProzent)) : null;

  const fields = (
    <div className="space-y-5 sm:col-span-2">
      <RadioGroup<Modus>
        legend="Was wissen Sie?"
        name="bedarf-modus"
        value={modus}
        onChange={changeModus}
        options={[
          { value: "gas", label: "Gasverbrauch (kWh)" },
          { value: "oel", label: "Heizölverbrauch (Liter)" },
          { value: "waerme", label: "Wärmebedarf (kWh)" },
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField
          label={modus === "gas" ? "Gasverbrauch pro Jahr" : modus === "oel" ? "Heizölverbrauch pro Jahr" : "Wärmebedarf pro Jahr"}
          unit={modus === "oel" ? "Liter" : "kWh"}
          state={menge}
          hint={
            modus === "gas"
              ? "Die kWh stehen auf Ihrer Gasabrechnung. Am besten den Mittelwert aus zwei, drei Jahren nehmen."
              : modus === "oel"
                ? "Durchschnittlicher Jahresverbrauch der letzten Jahre."
                : "Zum Beispiel aus Ihrem Energieausweis oder einer Heizlastberechnung."
          }
          note={modus === "oel" ? <ParamNote param={paramOrNull(params, "brennwert-heizoel")} /> : undefined}
        />
        {modus !== "waerme" && (
          <div className="space-y-4">
            <RadioGroup<Kessel>
              legend="Bisheriger Kessel"
              name="bedarf-kessel"
              value={kessel}
              onChange={(k) => setKessel(k)}
              options={[
                { value: "alt", label: "ohne Brennwerttechnik" },
                { value: "brennwert", label: "Brennwertkessel" },
              ]}
            />
            <NumberField
              label="Jahresnutzungsgrad der bisherigen Heizung"
              unit="%"
              state={nutzungsgrad}
              hint="Anteil des Brennstoffs, der als Wärme im Haus ankommt (bezogen auf den Brennwert)."
              note={<ParamNote param={paramOrNull(params, NUTZUNGSGRAD_ID[modus][kessel])} userHint="Bitte tragen Sie den Nutzungsgrad Ihrer Heizung ein." />}
            />
          </div>
        )}
      </div>
    </div>
  );

  return { fields, waermebedarf, verbrauchKwh, nutzungsgradProzent, modus };
}
