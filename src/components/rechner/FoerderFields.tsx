"use client";

import { useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { ALTE_HEIZUNG, type AlteHeizung, type Einkommen, type FoerderErgebnis, type FoerderInput, type FoerderParams } from "@/lib/rechner/foerderung";
import { fmtEuro, fmtNumber } from "@/lib/rechner/format";
import { paramOrNull, pv } from "@/lib/rechner/params";
import { CheckboxField, NumberField, ParamNote, PruefenMark, SelectInput, useNumber } from "./fields";

/** "2027-01-31" → "31.01.2027" (string only: no Date during prerendering). */
export function isoToDe(iso: string | null | undefined) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function foerderParamsFrom(params: RechnerParams): FoerderParams {
  return {
    grund: pv(params, "beg-grundfoerderung"),
    klima: pv(params, "beg-klimabonus"),
    klimaFrist: params["beg-klimabonus"]?.validUntil ?? null,
    klimaMindestalter: pv(params, "beg-klimabonus-mindestalter"),
    einkommen: [1, 2, 3].map((n) => ({ bonus: pv(params, `beg-einkommensbonus-${n}`), grenze: pv(params, `beg-einkommensgrenze-${n}`) })),
    hoechstsatz: pv(params, "beg-hoechstfoerdersatz"),
    kostenMax: pv(params, "beg-kosten-max"),
  };
}

function einkommenOptions(p: FoerderParams) {
  const [g1, g2, g3] = p.einkommen.map((s) => s.grenze);
  // an income limit without a value is left out of the choice
  const bis = (value: Einkommen, n: number | null) => (n === null ? [] : [{ value, label: `Bis ${fmtEuro(n)}` }]);
  return [
    { value: "darueber" as Einkommen, label: g3 === null ? "Höher oder keine Angabe" : `Über ${fmtEuro(g3)} oder keine Angabe` },
    ...bis("stufe3", g3),
    ...bis("stufe2", g2),
    ...bis("stufe1", g1),
  ];
}

/** Breakdown of an estimated grant (dark result panel). */
export function FoerderErgebnisView({ ergebnis, params }: { ergebnis: FoerderErgebnis; params: RechnerParams }) {
  const effizienz = params["beg-effizienzbonus"];
  return (
    <div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Zusammensetzung des Fördersatzes</caption>
        <tbody>
          {ergebnis.posten.map((x) => (
            <tr key={x.id} className="border-b border-fuge">
              <th scope="row" className="py-2 font-semibold">
                {x.label}
              </th>
              <td className="py-2 text-right tabular-nums">{fmtNumber(x.prozent)} %</td>
            </tr>
          ))}
          <tr>
            <th scope="row" className="py-2 font-bold">
              Fördersatz{ergebnis.gedeckelt ? " (auf Höchstsatz begrenzt)" : ""}
            </th>
            <td className="py-2 text-right font-bold tabular-nums">{fmtNumber(ergebnis.prozent)} %</td>
          </tr>
          <tr>
            <th scope="row" className="py-2 font-semibold">
              Förderfähige Kosten
            </th>
            <td className="py-2 text-right tabular-nums">{fmtEuro(ergebnis.foerderfaehig)}</td>
          </tr>
          <tr>
            <th scope="row" className="py-2 font-semibold">
              Ihr Eigenanteil
            </th>
            <td className="py-2 text-right tabular-nums">{fmtEuro(ergebnis.eigenanteil)}</td>
          </tr>
        </tbody>
      </table>
      {(ergebnis.hinweise.length > 0 || effizienz?.value === null) && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink-700">
          {ergebnis.hinweise.map((h) => (
            <li key={h}>{h}</li>
          ))}
          {effizienz?.value === null && (
            <li>
              Ein Effizienzbonus für Wärmepumpen ist nicht eingerechnet: Seine Höhe nach der Reform steht für uns noch nicht fest. <PruefenMark note="Effizienzbonus" />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** Inputs for the BEG bonus rules (owner-occupier, income band, old heating). Costs are entered by the calculator itself. */
export function useFoerderFields(params: RechnerParams) {
  const p = foerderParamsFrom(params);
  const [selbstnutzer, setSelbstnutzer] = useState(true);
  const [einkommen, setEinkommen] = useState<Einkommen>("darueber");
  const [alteHeizung, setAlteHeizung] = useState<AlteHeizung>("oel");
  const alter = useNumber();
  const frist = isoToDe(p.klimaFrist);
  const [antragVorFrist, setAntragVorFrist] = useState(true);

  const input: Omit<FoerderInput, "kosten"> = { selbstnutzer, einkommen, alteHeizung, alterJahre: alter.value, antragVorFrist };
  const fields = (
    <>
      <div className="sm:col-span-2">
        <CheckboxField
          label="Ich bewohne das Haus selbst (Eigentümer)"
          checked={selbstnutzer}
          onChange={setSelbstnutzer}
          hint="Klimageschwindigkeits- und Einkommensbonus gibt es nur für selbst nutzende Eigentümer."
        />
      </div>
      <SelectInput<AlteHeizung> label="Bisherige Heizung" value={alteHeizung} onChange={setAlteHeizung} options={ALTE_HEIZUNG} />
      <NumberField
        label="Alter der bisherigen Heizung"
        unit="Jahre"
        state={alter}
        hint={
          p.klimaMindestalter === null ? (
            <PruefenMark note="Mindestalter fehlt" />
          ) : (
            `Nur bei Gas- und Biomasseheizungen wichtig: Bonus ab ${fmtNumber(p.klimaMindestalter)} Jahren Betriebszeit.`
          )
        }
        note={<ParamNote param={paramOrNull(params, "beg-klimabonus-mindestalter")} />}
      />
      <SelectInput<Einkommen>
        label="Zu versteuerndes Haushaltseinkommen pro Jahr"
        value={einkommen}
        onChange={setEinkommen}
        options={einkommenOptions(p)}
        hint="Durchschnitt aus dem zweiten und dritten Jahr vor der Antragstellung (laut Steuerbescheid). Grenzen mit Kindern können höher liegen."
        className="sm:col-span-2"
      />
      {selbstnutzer && (
        <div className="sm:col-span-2">
          <CheckboxField
            label={frist ? `Antrag wird voraussichtlich bis zum ${frist} gestellt` : "Antrag wird vor Ablauf der Bonusfrist gestellt"}
            checked={antragVorFrist}
            onChange={setAntragVorFrist}
            hint="Danach sinkt der Klimageschwindigkeitsbonus schrittweise. Mit dem späteren Satz rechnet dieser Rechner noch nicht."
          />
        </div>
      )}
    </>
  );
  return { fields, input, p };
}
