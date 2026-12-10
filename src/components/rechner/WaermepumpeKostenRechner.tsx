"use client";

import { useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { berechneFoerderung } from "@/lib/rechner/foerderung";
import { fmtEuro, fmtNumber, isValidPositive } from "@/lib/rechner/format";
import { paramOrNull, pv, pvText } from "@/lib/rechner/params";
import { berechneWpKosten } from "@/lib/rechner/waermepumpe";
import { useBedarf } from "./Bedarf";
import { BigValue, CalcForm, Disclaimer, Group, Missing, NumberField, ParamNote, RadioGroup, ResultPanel, useNumber } from "./fields";
import { FoerderErgebnisView, useFoerderFields } from "./FoerderFields";

type WpTyp = "luft" | "erdreich";

const JAZ_START: Record<WpTyp, string> = { luft: "jaz-luft-mittel", erdreich: "jaz-erdreich-min" };
const JAZ_SPANNE: Record<WpTyp, [string, string]> = { luft: ["jaz-luft-min", "jaz-luft-max"], erdreich: ["jaz-erdreich-min", "jaz-erdreich-max"] };

export function WaermepumpeKostenRechner({ params, stand }: { params: RechnerParams; stand: string }) {
  const [typ, setTypState] = useState<WpTyp>("luft");
  const jaz = useNumber(pvText(params, JAZ_START.luft));
  const strompreis = useNumber();
  const wohnflaeche = useNumber();
  const angebot = useNumber();
  const bedarf = useBedarf(params);
  const foerder = useFoerderFields(params);

  const setTyp = (t: WpTyp) => {
    setTypState(t);
    jaz.setRaw(pvText(params, JAZ_START[t]));
  };

  const betrieb = berechneWpKosten(
    { waermebedarf: bedarf.waermebedarf, jaz: jaz.value, strompreisCt: strompreis.value, wohnflaeche: wohnflaeche.value },
    { min: pv(params, JAZ_SPANNE[typ][0]), max: pv(params, JAZ_SPANNE[typ][1]) },
  );
  const hatAngebot = isValidPositive(angebot.value);
  const foerderung = hatAngebot ? berechneFoerderung({ ...foerder.input, kosten: angebot.value as number }, foerder.p) : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <CalcForm label="Wärmepumpen-Kostenrechner">
        <Group legend="Ihr Haus">
          <NumberField label="Beheizte Wohnfläche" unit="m²" state={wohnflaeche} hint="Optional: zeigt den Verbrauch je Quadratmeter zur Plausibilitätsprüfung." />
          {bedarf.fields}
        </Group>
        <Group legend="Wärmepumpe und Strom">
          <RadioGroup<WpTyp>
            legend="Art der Wärmepumpe"
            name="wp-typ"
            value={typ}
            onChange={setTyp}
            options={[
              { value: "luft", label: "Luft-Wasser" },
              { value: "erdreich", label: "Sole-Wasser (Erdsonde)" },
            ]}
            className="sm:col-span-2"
          />
          <NumberField
            label="Jahresarbeitszahl (JAZ)"
            state={jaz}
            hint="Wie viele kWh Wärme aus 1 kWh Strom entstehen. Startwert aus dem Fraunhofer-Feldtest; Ihr Fachbetrieb nennt Ihnen den Planwert."
            note={<ParamNote param={paramOrNull(params, JAZ_START[typ])} />}
          />
          <NumberField
            label="Strompreis (Arbeitspreis)"
            unit="ct/kWh"
            state={strompreis}
            hint="Aus Ihrer Stromrechnung oder dem Angebot für einen Wärmepumpentarif."
            note={<ParamNote param={paramOrNull(params, "strompreis")} userHint="Bitte tragen Sie Ihren eigenen Strompreis ein – wir setzen keinen Durchschnittspreis an." />}
          />
        </Group>
        <Group legend="Anschaffung und Förderung (optional)">
          <NumberField
            label="Angebotspreis inkl. Einbau"
            unit="€"
            state={angebot}
            hint="Leer lassen, wenn Sie noch kein Angebot haben. Wir setzen keinen pauschalen Preis an."
            note={<ParamNote param={paramOrNull(params, "angebotspreis")} userHint="Tragen Sie den Preis aus Ihrem Angebot ein." />}
            className="sm:col-span-2"
          />
          {hatAngebot && foerder.fields}
        </Group>
      </CalcForm>

      <ResultPanel title="Ihre Wärmepumpen-Kosten" className="lg:sticky lg:top-28">
        {betrieb.ok ? (
          <div className="space-y-5">
            <BigValue label="Stromkosten pro Jahr">
              <span data-result="wp-kosten">{fmtEuro(betrieb.betrieb.kosten)}</span>
            </BigValue>
            <ul className="space-y-1 text-ink-700">
              <li>Wärmebedarf: {fmtNumber(betrieb.waermebedarf)} kWh/Jahr</li>
              <li>Strombedarf: {fmtNumber(betrieb.betrieb.stromKwh)} kWh/Jahr</li>
              {betrieb.kennwert !== null && <li>Wärmebedarf je m²: {fmtNumber(betrieb.kennwert)} kWh/(m²·a)</li>}
              {betrieb.spanne && (
                <li>
                  Spanne im Feldtest (JAZ {fmtNumber(betrieb.spanne[0].jaz, 1)} bis {fmtNumber(betrieb.spanne[1].jaz, 1)}): {fmtEuro(betrieb.spanne[1].kosten)} bis{" "}
                  {fmtEuro(betrieb.spanne[0].kosten)} pro Jahr
                </li>
              )}
            </ul>
          </div>
        ) : (
          <Missing fehlend={betrieb.fehlend} />
        )}

        {foerderung && (
          <div className="mt-8 border-t border-fuge pt-6">
            <h3 className="text-lg font-bold">Anschaffung nach Förderung</h3>
            {foerderung.ok ? (
              <>
                <p className="mt-2 text-ink-700">
                  Geschätzter Zuschuss <strong className="text-ink">{fmtEuro(foerderung.zuschuss)}</strong>, Eigenanteil{" "}
                  <strong className="text-ink">{fmtEuro(foerderung.eigenanteil)}</strong>.
                </p>
                <div className="mt-4">
                  <FoerderErgebnisView ergebnis={foerderung} params={params} />
                </div>
              </>
            ) : (
              <Missing fehlend={foerderung.fehlend} />
            )}
          </div>
        )}
        <Disclaimer>
          Unverbindliche Orientierung, Stand {stand}. Nur Arbeitspreis, ohne Grundgebühr, Wartung und Warmwasser-Sonderfälle. Die tatsächliche JAZ hängt
          von Vorlauftemperatur, Heizflächen und Einstellung ab.
        </Disclaimer>
      </ResultPanel>
    </div>
  );
}
