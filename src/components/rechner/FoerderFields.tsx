"use client";

import { useState } from "react";
import type { RechnerParams } from "@/lib/data/rechner-schema";
import { ALTE_HEIZUNG, MIT_MINDESTALTER, type AlteHeizung, type Antrag, type FoerderErgebnis, type FoerderInput, type FoerderParams } from "@/lib/rechner/foerderung";
import { fmtEuro, fmtNumber } from "@/lib/rechner/format";
import { pv } from "@/lib/rechner/params";
import { CheckboxField, NumberField, PruefenMark, SelectInput, useNumber } from "./fields";

/** "2027-01-31" → "31.01.2027" (string only: no Date during prerendering). */
export function isoToDe(iso: string | null | undefined) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function foerderParamsFrom(params: RechnerParams): FoerderParams {
  const zeitraum = (klima: string, kosten: string) => ({ klima: pv(params, klima), kostenMax: pv(params, kosten), bis: params[klima]?.validUntil ?? null });
  return {
    grund: pv(params, "beg-grundfoerderung"),
    klimaMindestalter: pv(params, "beg-klimabonus-mindestalter"),
    einkommen: [1, 2, 3].map((n) => ({ bonus: pv(params, `beg-einkommensbonus-${n}`), grenze: pv(params, `beg-einkommensgrenze-${n}`) })),
    familienzuschlag: pv(params, "beg-familienzuschlag"),
    hoechstsatz: pv(params, "beg-hoechstfoerdersatz"),
    hoechstsatzNiedrig: pv(params, "beg-hoechstfoerdersatz-niedrig"),
    kostenWe2: pv(params, "beg-kosten-we2"),
    kostenWe7: pv(params, "beg-kosten-we7"),
    zeitraum: { jetzt: zeitraum("beg-klimabonus", "beg-kosten-max"), naechste: zeitraum("beg-klimabonus-2027", "beg-kosten-max-2027") },
    waermepumpe2027: { grund: pv(params, "beg-wp-grund-2027"), euBonus: pv(params, "beg-wp-wertschoepfungsbonus-2027") },
  };
}

/** Income bands without gaps: every limit, with and without the Familienzuschlag. Which bonus follows is decided in lib/rechner/foerderung. */
function einkommenOptions(p: FoerderParams) {
  const grenzen = p.einkommen.flatMap((s) => (s.grenze === null ? [] : [s.grenze, s.grenze + (p.familienzuschlag ?? 0)]));
  const stufen = [...new Set(grenzen)].sort((a, b) => a - b);
  const hoechste = stufen.at(-1);
  return [
    { value: "", label: hoechste === undefined ? "Höher oder keine Angabe" : `Über ${fmtEuro(hoechste)} oder keine Angabe` },
    ...stufen.map((g, i) => ({ value: String(g), label: i === 0 ? `Bis ${fmtEuro(g)}` : `Über ${fmtEuro(stufen[i - 1] ?? 0)} bis ${fmtEuro(g)}` })).reverse(),
  ];
}

/** Breakdown of an estimated grant (result panel). */
export function FoerderErgebnisView({ ergebnis, params }: { ergebnis: FoerderErgebnis; params: RechnerParams }) {
  const effizienzFehlt = params["beg-effizienzbonus"]?.value === null;
  const getrennt = ergebnis.wohneinheiten > 1 && ergebnis.posten.length > 1;
  const zeilen: { label: string; wert: string; summe?: boolean }[] = [
    ...ergebnis.posten.map((x) => ({ label: x.label, wert: `${fmtNumber(x.prozent)} %` })),
    { label: `${getrennt ? "Fördersatz für Ihre Wohnung" : "Fördersatz"}${ergebnis.gedeckelt ? " (auf Höchstsatz begrenzt)" : ""}`, wert: `${fmtNumber(ergebnis.prozent)} %`, summe: true },
    ...(getrennt ? [{ label: "Fördersatz für die übrigen Wohnungen", wert: `${fmtNumber(ergebnis.grundProzent)} %` }] : []),
    { label: ergebnis.wohneinheiten > 1 ? "Förderfähige Kosten des Hauses" : "Förderfähige Kosten", wert: fmtEuro(ergebnis.foerderfaehig) },
    { label: "Ihr Eigenanteil", wert: fmtEuro(ergebnis.eigenanteil) },
  ];
  return (
    <div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Zusammensetzung des Zuschusses</caption>
        <tbody>
          {zeilen.map((z) => (
            <tr key={z.label} className="border-b border-fuge last:border-0">
              <th scope="row" className={z.summe ? "py-2 pr-4 font-bold" : "py-2 pr-4 font-semibold"}>
                {z.label}
              </th>
              <td className={z.summe ? "whitespace-nowrap py-2 text-right font-bold tabular-nums" : "whitespace-nowrap py-2 text-right tabular-nums"}>{z.wert}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {(ergebnis.hinweise.length > 0 || effizienzFehlt) && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-ink-700">
          {ergebnis.hinweise.map((h) => (
            <li key={h}>{h}</li>
          ))}
          {effizienzFehlt && (
            <li>
              Ein Effizienzbonus für Wärmepumpen ist nicht eingerechnet: Seine Höhe nach der Reform steht für uns noch nicht fest. <PruefenMark note="Effizienzbonus" />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** Inputs for the BEG rules (date, dwellings, owner-occupier, old heating, income). Costs are entered by the calculator itself. */
export function useFoerderFields(params: RechnerParams) {
  const p = foerderParamsFrom(params);
  const wohneinheiten = useNumber("1");
  const [selbstnutzer, setSelbstnutzer] = useState(true);
  const [einkommen, setEinkommen] = useState("");
  const [kind, setKind] = useState(false);
  const [alteHeizung, setAlteHeizung] = useState<AlteHeizung>("oel");
  const alter = useNumber();
  const [antrag, setAntrag] = useState<Antrag>("jetzt");
  const bis = isoToDe(p.zeitraum.jetzt.bis);
  const danach = isoToDe(p.zeitraum.naechste.bis);
  const mitAlter = MIT_MINDESTALTER.includes(alteHeizung);

  const input: Omit<FoerderInput, "kosten"> = {
    wohneinheiten: wohneinheiten.value ?? 0,
    selbstnutzer,
    einkommenBis: einkommen === "" ? null : Number(einkommen),
    kind,
    alteHeizung,
    alterJahre: alter.value,
    antrag,
  };
  const fields = (
    <>
      <SelectInput<Antrag>
        label="Wann stellen Sie den Antrag?"
        value={antrag}
        onChange={setAntrag}
        options={[
          { value: "jetzt", label: bis ? `Bis ${bis}` : "Jetzt" },
          { value: "naechste", label: danach ? `Danach, bis ${danach}` : "Später" },
        ]}
        hint="Klimageschwindigkeitsbonus und anrechenbare Kosten sinken auch später alle sechs Monate weiter."
      />
      <NumberField label="Wohnungen im Haus" state={wohneinheiten} hint="Einfamilienhaus: 1. Eine abgeschlossene Einliegerwohnung zählt mit." />
      <div className="sm:col-span-2">
        <CheckboxField
          label="Ich bin Eigentümer und wohne selbst im Haus"
          checked={selbstnutzer}
          onChange={setSelbstnutzer}
          hint="Klimageschwindigkeits- und Einkommensbonus gibt es nur für die selbst bewohnte Wohnung."
        />
      </div>
      {selbstnutzer && (
        <>
          <SelectInput<AlteHeizung> label="Bisherige Heizung" value={alteHeizung} onChange={setAlteHeizung} options={ALTE_HEIZUNG} className={mitAlter ? undefined : "sm:col-span-2"} />
          {mitAlter && (
            <NumberField
              label="Alter der bisherigen Heizung"
              unit="Jahre"
              state={alter}
              hint={p.klimaMindestalter === null ? <PruefenMark note="Mindestalter fehlt" /> : `Bonus ab ${fmtNumber(p.klimaMindestalter)} Jahren Betriebszeit.`}
            />
          )}
          <SelectInput
            label="Zu versteuerndes Haushaltseinkommen pro Jahr"
            value={einkommen}
            onChange={setEinkommen}
            options={einkommenOptions(p)}
            hint="Durchschnitt aus dem zweiten und dritten Jahr vor der Antragstellung (laut Steuerbescheid)."
            className="sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <CheckboxField
              label="Mindestens ein Kind unter 18 Jahren lebt im Haushalt"
              checked={kind}
              onChange={setKind}
              hint={p.familienzuschlag === null ? undefined : `Mit Kindergeldanspruch liegen die Einkommensgrenzen einmalig um ${fmtEuro(p.familienzuschlag)} höher.`}
            />
          </div>
        </>
      )}
    </>
  );
  return { fields, input, p };
}
