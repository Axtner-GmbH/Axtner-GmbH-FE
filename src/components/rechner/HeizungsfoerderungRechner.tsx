"use client";

import type { RechnerParams } from "@/lib/data/rechner-schema";
import { berechneFoerderung } from "@/lib/rechner/foerderung";
import { fmtEuro, isValidPositive } from "@/lib/rechner/format";
import { paramOrNull } from "@/lib/rechner/params";
import { BigValue, CalcForm, Disclaimer, Group, Missing, NumberField, ParamNote, ResultPanel, useNumber } from "./fields";
import { FoerderErgebnisView, useFoerderFields } from "./FoerderFields";

export function HeizungsfoerderungRechner({ params, stand }: { params: RechnerParams; stand: string }) {
  const kosten = useNumber();
  const { fields, input, p } = useFoerderFields(params);
  const ergebnis = berechneFoerderung({ ...input, kosten: isValidPositive(kosten.value) ? kosten.value : 0 }, p);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start">
      <CalcForm label="Heizungsförderung-Rechner">
        <Group legend="Kosten">
          <NumberField
            label="Kosten der neuen Heizung inkl. Einbau"
            unit="€"
            state={kosten}
            hint="Bruttobetrag aus Ihrem Angebot, inklusive Montage, Umfeldmaßnahmen und Entsorgung der alten Heizung."
            note={<ParamNote param={paramOrNull(params, "beg-kosten-max")} />}
            className="sm:col-span-2"
          />
        </Group>
        <Group legend="Ihre Situation">{fields}</Group>
      </CalcForm>

      <ResultPanel title="Ihr geschätzter Zuschuss" className="lg:sticky lg:top-28">
        {ergebnis.ok ? (
          <>
            <BigValue label="Zuschuss (unverbindlich)">
              <span data-result="zuschuss">{fmtEuro(ergebnis.zuschuss)}</span>
            </BigValue>
            <div className="mt-6">
              <FoerderErgebnisView ergebnis={ergebnis} params={params} />
            </div>
          </>
        ) : (
          <Missing fehlend={ergebnis.fehlend} />
        )}
        <Disclaimer>
          Unverbindliche Schätzung, Stand {stand}. Fördersätze ändern sich: Lesen Sie vor dem Antrag die aktuellen Bedingungen der KfW. Maßgeblich ist allein
          die Zusage der KfW. Keine Rechts- oder Steuerberatung.
        </Disclaimer>
      </ResultPanel>
    </div>
  );
}
