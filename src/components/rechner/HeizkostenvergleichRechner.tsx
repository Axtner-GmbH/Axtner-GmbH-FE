"use client";

import type { RechnerParams } from "@/lib/data/rechner-schema";
import { fmtEuro, fmtNumber } from "@/lib/rechner/format";
import { berechneHeizkosten } from "@/lib/rechner/heizkosten";
import { paramOrNull, pv, pvText } from "@/lib/rechner/params";
import { useBedarf } from "./Bedarf";
import { CalcForm, Disclaimer, Group, Missing, NumberField, ParamNote, ResultPanel, useNumber } from "./fields";

export function HeizkostenvergleichRechner({ params, stand }: { params: RechnerParams; stand: string }) {
  const bedarf = useBedarf(params);
  const strompreis = useNumber();
  const jaz = useNumber(pvText(params, "jaz-luft-mittel"));
  const gaspreis = useNumber();
  const nGas = useNumber(pvText(params, "nutzungsgrad-gas-brennwert"));
  const oelpreis = useNumber();
  const nOel = useNumber(pvText(params, "nutzungsgrad-oel-brennwert"));
  const pelletpreis = useNumber();
  const nPellets = useNumber(pvText(params, "nutzungsgrad-pellet"));
  const co2Heute = useNumber(pvText(params, "co2-preis"));
  const co2Szenario = useNumber();

  const ergebnisse = berechneHeizkosten(
    {
      waermebedarf: bedarf.waermebedarf,
      strompreisCt: strompreis.value,
      jaz: jaz.value,
      gaspreisCt: gaspreis.value,
      nutzungsgradGas: nGas.value,
      oelpreis100l: oelpreis.value,
      nutzungsgradOel: nOel.value,
      pelletpreisT: pelletpreis.value,
      nutzungsgradPellets: nPellets.value,
      co2PreisHeute: co2Heute.value,
      co2PreisSzenario: co2Szenario.value,
    },
    {
      brennwertOel: pv(params, "brennwert-heizoel"),
      brennwertPellets: pv(params, "brennwert-pellets"),
      co2FaktorGas: pv(params, "co2-faktor-erdgas"),
      co2FaktorOel: pv(params, "co2-faktor-heizoel"),
      hsHiGas: pv(params, "umrechnung-hs-hi-erdgas"),
      hsHiOel: pv(params, "umrechnung-hs-hi-heizoel"),
    },
  );
  const ok = ergebnisse.filter((e) => e.ok);
  const max = Math.max(1, ...ok.map((e) => e.gesamt));
  const mitSzenario = ok.some((e) => e.szenarioAufschlag !== null);
  const priceNote = (id: string, hint: string) => <ParamNote param={paramOrNull(params, id)} userHint={hint} />;

  return (
    <div className="space-y-10">
      <CalcForm label="Heizkostenvergleich">
        <Group legend="Wärmebedarf Ihres Hauses">{bedarf.fields}</Group>
        <Group legend="Wärmepumpe">
          <NumberField label="Strompreis (Arbeitspreis)" unit="ct/kWh" state={strompreis} note={priceNote("strompreis", "Bitte Ihren Strompreis eintragen.")} />
          <NumberField label="Jahresarbeitszahl (JAZ)" state={jaz} note={<ParamNote param={paramOrNull(params, "jaz-luft-mittel")} />} />
        </Group>
        <Group legend="Gas-Brennwert">
          <NumberField label="Gaspreis (Arbeitspreis)" unit="ct/kWh" state={gaspreis} note={priceNote("gaspreis", "Bitte den Arbeitspreis aus Ihrer Gasrechnung eintragen.")} />
          <NumberField label="Jahresnutzungsgrad" unit="%" state={nGas} note={<ParamNote param={paramOrNull(params, "nutzungsgrad-gas-brennwert")} />} />
        </Group>
        <Group legend="Öl-Brennwert">
          <NumberField label="Heizölpreis" unit="€/100 l" state={oelpreis} note={priceNote("heizoelpreis", "Bitte den Preis Ihrer letzten Lieferung eintragen.")} />
          <NumberField label="Jahresnutzungsgrad" unit="%" state={nOel} note={<ParamNote param={paramOrNull(params, "nutzungsgrad-oel-brennwert")} />} />
        </Group>
        <Group legend="Pelletheizung">
          <NumberField label="Pelletpreis" unit="€/t" state={pelletpreis} note={priceNote("pelletpreis", "Bitte den Preis Ihrer letzten Lieferung eintragen.")} />
          <NumberField label="Jahresnutzungsgrad" unit="%" state={nPellets} note={<ParamNote param={paramOrNull(params, "nutzungsgrad-pellet")} />} />
        </Group>
        <Group legend="CO₂-Preis (optional)">
          <NumberField
            label="CO₂-Preis heute"
            unit="€/t"
            state={co2Heute}
            hint="Ist in Ihren Gas- und Ölpreisen bereits enthalten. Wir zeigen nur, welcher Anteil darauf entfällt."
            note={<ParamNote param={paramOrNull(params, "co2-preis")} />}
          />
          <NumberField
            label="CO₂-Preis Szenario"
            unit="€/t"
            state={co2Szenario}
            hint="Optional: Welchen CO₂-Preis möchten Sie durchspielen? Der Rechner addiert nur die Differenz zum heutigen Preis."
          />
        </Group>
      </CalcForm>

      <ResultPanel title="Jährliche Heizkosten im Vergleich">
        {ok.length > 0 ? (
          <div className="space-y-8">
            <ul className="space-y-4" aria-label="Jährliche Kosten als Balken">
              {ok.map((e) => (
                <li key={e.id}>
                  <p className="flex justify-between gap-4 font-semibold">
                    <span>{e.label}</span>
                    <span className="tabular-nums">{fmtEuro(e.gesamt)} pro Jahr</span>
                  </p>
                  <div aria-hidden className="mt-1.5 h-3 overflow-hidden rounded-chip bg-keramik">
                    <div
                      className="h-full bg-kupfer motion-safe:transition-[width] motion-safe:duration-500"
                      style={{ width: `${Math.max(2, (e.gesamt / max) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabelle Heizkostenvergleich">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <caption className="sr-only">Energiemenge, Kosten und CO₂ je Heizsystem pro Jahr</caption>
                <thead>
                  <tr className="border-b border-fuge">
                    <th scope="col" className="py-2 pr-3">System</th>
                    <th scope="col" className="py-2 pr-3 text-right">Energiemenge</th>
                    <th scope="col" className="py-2 pr-3 text-right">Energiekosten</th>
                    <th scope="col" className="py-2 pr-3 text-right">CO₂</th>
                    <th scope="col" className="py-2 pr-3 text-right">davon CO₂-Preis</th>
                    {mitSzenario && <th scope="col" className="py-2 text-right">Szenario-Aufschlag</th>}
                  </tr>
                </thead>
                <tbody>
                  {ergebnisse.map((e) =>
                    e.ok ? (
                      <tr key={e.id} className="border-b border-fuge">
                        <th scope="row" className="py-2 pr-3 font-semibold">{e.label}</th>
                        <td className="py-2 pr-3 text-right tabular-nums">
                          {fmtNumber(e.menge)} {e.einheit}
                        </td>
                        <td className="py-2 pr-3 text-right tabular-nums">{fmtEuro(e.kosten)}</td>
                        <td className="py-2 pr-3 text-right tabular-nums">{e.co2Tonnen === null ? "–" : `${fmtNumber(e.co2Tonnen, 1)} t`}</td>
                        <td className="py-2 pr-3 text-right tabular-nums">{e.co2Anteil === null ? "–" : fmtEuro(e.co2Anteil)}</td>
                        {mitSzenario && <td className="py-2 text-right tabular-nums">{e.szenarioAufschlag === null ? "–" : fmtEuro(e.szenarioAufschlag)}</td>}
                      </tr>
                    ) : (
                      <tr key={e.id} className="border-b border-fuge text-schiefer">
                        <th scope="row" className="py-2 pr-3 font-semibold">{e.label}</th>
                        <td colSpan={mitSzenario ? 5 : 4} className="py-2 pr-3">
                          Es fehlt: {e.fehlend.join(", ")}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-schiefer">
              CO₂ nur für Gas und Öl: Pellets und Strom tragen keinen nationalen CO₂-Preis (Strom: EU-Emissionshandel, im Strompreis enthalten).
            </p>
          </div>
        ) : (
          <Missing fehlend={Array.from(new Set(ergebnisse.flatMap((e) => (e.ok ? [] : e.fehlend))))} />
        )}
        <Disclaimer>
          Unverbindlicher Vergleich der reinen Energiekosten, Stand {stand}. Ohne Grundpreise, Wartung, Schornsteinfeger, Anschaffung und Förderung.
        </Disclaimer>
      </ResultPanel>
    </div>
  );
}
