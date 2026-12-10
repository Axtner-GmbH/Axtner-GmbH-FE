"use client";

import { useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { fmtNumber } from "@/lib/rechner/format";
import { heizlastAusFlaeche, heizlastAusVerbrauch, type Gebaeudestandard } from "@/lib/rechner/heizlast";
import { paramOrNull, pv } from "@/lib/rechner/params";
import { useBedarf } from "./Bedarf";
import { BigValue, CalcForm, CheckboxField, Disclaimer, Group, Missing, NumberField, ParamNote, PruefenMark, ResultPanel, SelectInput, useNumber } from "./fields";

const STANDARDS: { value: Gebaeudestandard; label: string; min: string | null; max: string }[] = [
  { value: "bestand-schlecht", label: "Bestand, kaum oder schlecht gedämmt", min: "heizlast-bestand-schlecht-min", max: "heizlast-bestand-schlecht-max" },
  { value: "bestand-gut", label: "Bestand, gut gedämmt bzw. saniert", min: "heizlast-bestand-gut-min", max: "heizlast-bestand-gut-max" },
  { value: "neubau", label: "Neubau nach aktuellen Vorschriften", min: "heizlast-neubau-min", max: "heizlast-neubau-max" },
  { value: "passivhaus", label: "Passivhaus", min: null, max: "heizlast-passivhaus-max" },
];

function kw(n: number | null) {
  return n === null ? null : `${fmtNumber(n, 1)} kW`;
}

export function HeizlastRechner({ params, stand }: { params: RechnerParams; stand: string }) {
  const wohnflaeche = useNumber();
  const [standard, setStandard] = useState<Gebaeudestandard>("bestand-schlecht");
  const [mitWarmwasser, setMitWarmwasser] = useState(true);
  const bedarf = useBedarf(params);

  const s = STANDARDS.find((x) => x.value === standard)!;
  const flaeche = heizlastAusFlaeche(wohnflaeche.value, { min: s.min ? pv(params, s.min) : null, max: pv(params, s.max) });
  const vlhId = mitWarmwasser ? "volllaststunden-heizung-ww" : "volllaststunden-heizung";
  const verbrauch = heizlastAusVerbrauch({
    verbrauchKwh: bedarf.verbrauchKwh,
    nutzungsgradProzent: bedarf.nutzungsgradProzent,
    volllaststunden: pv(params, vlhId),
    wohnflaeche: wohnflaeche.value,
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <CalcForm label="Heizlast-Rechner">
        <Group legend="Weg 1: Wohnfläche und Dämmstandard">
          <NumberField label="Beheizte Wohnfläche" unit="m²" state={wohnflaeche} />
          <SelectInput<Gebaeudestandard>
            label="Gebäudestandard"
            value={standard}
            onChange={setStandard}
            options={STANDARDS}
            hint={
              <>
                Kontrollwerte {s.min ? `${fmtNumber(pv(params, s.min) ?? 0)} bis ` : "bis "}
                {pv(params, s.max) === null ? <PruefenMark note="Wert fehlt" /> : `${fmtNumber(pv(params, s.max) ?? 0)} W/m²`}
              </>
            }
          />
          <div className="text-sm text-schiefer sm:col-span-2">
            <ParamNote param={paramOrNull(params, s.max)} />
          </div>
        </Group>
        <Group legend="Weg 2: bisheriger Verbrauch">
          {bedarf.fields}
          <div className="sm:col-span-2">
            <CheckboxField
              label="Die bisherige Heizung erwärmt auch das Trinkwasser"
              checked={mitWarmwasser}
              onChange={setMitWarmwasser}
              hint={<ParamNote param={paramOrNull(params, vlhId)} />}
            />
          </div>
        </Group>
      </CalcForm>

      <ResultPanel title="Geschätzte Heizlast" className="lg:sticky lg:top-28">
        <div className="space-y-8">
          <div>
            <h3 className="font-bold text-ink-700">Nach Wohnfläche</h3>
            {flaeche.ok ? (
              <BigValue label={s.label}>
                <span data-result="heizlast-flaeche">
                  {flaeche.minKw !== null ? `${kw(flaeche.minKw)} bis ${kw(flaeche.maxKw)}` : `bis ${kw(flaeche.maxKw)}`}
                </span>
              </BigValue>
            ) : (
              <Missing fehlend={flaeche.fehlend} />
            )}
          </div>
          <div>
            <h3 className="font-bold text-ink-700">Nach Verbrauch</h3>
            {verbrauch.ok ? (
              <>
                <BigValue label="Rechnerische Heizlast">
                  <span data-result="heizlast-verbrauch">{kw(verbrauch.kw)}</span>
                </BigValue>
                <p className="mt-2 text-sm text-schiefer">
                  Aus {fmtNumber(verbrauch.waermeKwh)} kWh Wärme pro Jahr
                  {verbrauch.wattProM2 !== null && `, das entspricht rund ${fmtNumber(verbrauch.wattProM2)} W/m²`}.
                </p>
              </>
            ) : (
              <Missing fehlend={verbrauch.fehlend} />
            )}
          </div>
        </div>
        <Disclaimer>
          Grobe Orientierung, Stand {stand}. Ersetzt nicht die raumweise Heizlastberechnung nach DIN EN 12831, die für die Auslegung einer Wärmepumpe und
          für die Förderung nötig ist.
        </Disclaimer>
      </ResultPanel>
    </div>
  );
}
