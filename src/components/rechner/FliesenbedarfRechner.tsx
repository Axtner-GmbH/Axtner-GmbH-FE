"use client";

import { useId, useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { berechneFliesen } from "@/lib/rechner/fliesen";
import { fmtNumber, parseDe } from "@/lib/rechner/format";
import { paramOrNull, pvText } from "@/lib/rechner/params";
import { BigValue, CalcForm, CheckboxField, Disclaimer, Group, Missing, NumberField, ParamNote, ResultPanel, useNumber } from "./fields";

type OeffnungRaw = { key: number; breite: string; hoehe: string; anzahl: string };

const num = (s: string) => {
  const n = parseDe(s);
  return n === null || Number.isNaN(n) ? null : n;
};

export function FliesenbedarfRechner({ params, stand }: { params: RechnerParams; stand: string }) {
  const laenge = useNumber();
  const breite = useNumber();
  const hoehe = useNumber();
  const [boden, setBoden] = useState(true);
  const [waende, setWaende] = useState(true);
  const [oeffnungen, setOeffnungen] = useState<OeffnungRaw[]>([]);
  const [nextKey, setNextKey] = useState(1);
  const fliesenL = useNumber();
  const fliesenB = useNumber();
  const verschnitt = useNumber(pvText(params, "fliesen-verschnitt"));
  const proPaket = useNumber();
  const kleber = useNumber();
  const fuge = useNumber();
  const baseId = useId();

  const ergebnis = berechneFliesen({
    laenge: laenge.value,
    breite: breite.value,
    hoehe: hoehe.value,
    boden,
    waende,
    oeffnungen: oeffnungen.map((o) => ({ breite: num(o.breite), hoehe: num(o.hoehe), anzahl: num(o.anzahl) })),
    fliesenLaengeCm: fliesenL.value,
    fliesenBreiteCm: fliesenB.value,
    verschnittProzent: verschnitt.value,
    fliesenProPaket: proPaket.value,
    kleberKgM2: kleber.value,
    fugeKgM2: fuge.value,
  });

  const updateOeffnung = (key: number, patch: Partial<OeffnungRaw>) => setOeffnungen((list) => list.map((o) => (o.key === key ? { ...o, ...patch } : o)));
  const addOeffnung = () => {
    setOeffnungen((list) => [...list, { key: nextKey, breite: "", hoehe: "", anzahl: "1" }]);
    setNextKey((k) => k + 1);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <CalcForm label="Fliesenbedarf-Rechner">
        <Group legend="Raum">
          <NumberField label="Raumlänge" unit="m" state={laenge} />
          <NumberField label="Raumbreite" unit="m" state={breite} />
          <div className="space-y-3 sm:col-span-2">
            <CheckboxField label="Boden fliesen" checked={boden} onChange={setBoden} />
            <CheckboxField label="Wände fliesen" checked={waende} onChange={setWaende} />
          </div>
          {waende && (
            <NumberField
              label="Fliesenhöhe an den Wänden"
              unit="m"
              state={hoehe}
              hint="Bei raumhohen Fliesen die Raumhöhe, sonst z. B. die Höhe des Fliesenspiegels."
              className="sm:col-span-2"
            />
          )}
        </Group>

        {waende && (
          <fieldset className="rounded-card border-2 border-fuge p-5 md:p-6">
            <legend className="px-2 text-lg font-bold text-ink">Türen und Fenster abziehen</legend>
            <p className="text-sm text-schiefer">Öffnungen in den gefliesten Wänden. Nur der Teil bis zur Fliesenhöhe wird abgezogen.</p>
            <ul className="mt-4 space-y-4">
              {oeffnungen.map((o, i) => (
                <li key={o.key} className="grid gap-3 rounded-card border border-fuge bg-kalk p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                  {(
                    [
                      ["breite", "Breite", "m"],
                      ["hoehe", "Höhe", "m"],
                      ["anzahl", "Anzahl", ""],
                    ] as const
                  ).map(([field, label, unit]) => {
                    const id = `${baseId}-o${o.key}-${field}`;
                    return (
                      <div key={field}>
                        <label htmlFor={id} className="block text-sm font-bold">
                          {label} Öffnung {i + 1}
                          {unit && <span className="font-semibold text-schiefer"> ({unit})</span>}
                        </label>
                        <input
                          id={id}
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          value={o[field]}
                          onChange={(e) => updateOeffnung(o.key, { [field]: e.target.value })}
                          className="mt-1.5 w-full rounded-chip border border-schiefer bg-keramik px-3 py-2.5 tabular-nums outline-none focus:border-ink"
                        />
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setOeffnungen((list) => list.filter((x) => x.key !== o.key))}
                    className="rounded-chip border border-ink px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-keramik active:scale-[0.96]"
                  >
                    Entfernen<span className="sr-only"> (Öffnung {i + 1})</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={addOeffnung} className="mt-4 rounded-chip bg-ink px-5 py-2.5 text-sm font-semibold text-keramik hover:bg-ink-700 active:scale-[0.96]">
              + Tür oder Fenster hinzufügen
            </button>
          </fieldset>
        )}

        <Group legend="Fliese">
          <NumberField label="Fliesenlänge" unit="cm" state={fliesenL} />
          <NumberField label="Fliesenbreite" unit="cm" state={fliesenB} />
          <NumberField
            label="Verschnitt"
            unit="%"
            state={verschnitt}
            hint="Zuschlag für Schnitte, Bruch und Reserve. Bei diagonaler Verlegung oder vielen Ecken höher ansetzen."
            note={<ParamNote param={paramOrNull(params, "fliesen-verschnitt")} />}
          />
          <NumberField label="Fliesen pro Paket" state={proPaket} hint="Optional, steht auf dem Karton oder im Datenblatt." />
        </Group>

        <Group legend="Kleber und Fugenmasse (optional)">
          <NumberField label="Kleberverbrauch" unit="kg/m²" state={kleber} hint="Laut Datenblatt Ihres Fliesenklebers für das gewählte Zahnspachtel." />
          <NumberField label="Fugenmasseverbrauch" unit="kg/m²" state={fuge} hint="Laut Datenblatt bzw. Verbrauchstabelle der Fugenmasse für Ihr Fliesenformat." />
        </Group>
      </CalcForm>

      <ResultPanel title="Ihr Fliesenbedarf" className="lg:sticky lg:top-28">
        {ergebnis.ok ? (
          <div className="space-y-5">
            <BigValue label="Benötigte Fliesen">
              <span data-result="fliesen">{fmtNumber(ergebnis.fliesen)}</span> Stück
            </BigValue>
            <ul className="space-y-1 text-ink-700">
              {boden && <li>Bodenfläche: {fmtNumber(ergebnis.bodenM2, 2)} m²</li>}
              {waende && (
                <li>
                  Wandfläche: {fmtNumber(ergebnis.wandBruttoM2, 2)} m²{ergebnis.oeffnungenM2 > 0 && ` abzüglich ${fmtNumber(ergebnis.oeffnungenM2, 2)} m² Öffnungen`}
                </li>
              )}
              <li>Zu fliesende Fläche: {fmtNumber(ergebnis.nettoM2, 2)} m²</li>
              <li>Mit Verschnitt: {fmtNumber(ergebnis.mitVerschnittM2, 2)} m²</li>
              <li>Fläche je Fliese: {fmtNumber(ergebnis.fliesenM2, 4)} m²</li>
              {ergebnis.pakete !== null && (
                <li>
                  Pakete: <strong className="text-ink" data-result="pakete">{fmtNumber(ergebnis.pakete)}</strong>
                </li>
              )}
              {ergebnis.kleberKg !== null && <li>Fliesenkleber: rund {fmtNumber(ergebnis.kleberKg, 1)} kg</li>}
              {ergebnis.fugeKg !== null && <li>Fugenmasse: rund {fmtNumber(ergebnis.fugeKg, 1)} kg</li>}
            </ul>
          </div>
        ) : (
          <Missing fehlend={ergebnis.fehlend} />
        )}
        <Disclaimer>
          Reine Flächenrechnung, Stand {stand}. Fugen sind nicht abgezogen, dadurch ergeben sich eher ein paar Fliesen mehr. Bestellen Sie aus einer Charge
          und behalten Sie Reservefliesen für spätere Reparaturen.
        </Disclaimer>
      </ResultPanel>
    </div>
  );
}
