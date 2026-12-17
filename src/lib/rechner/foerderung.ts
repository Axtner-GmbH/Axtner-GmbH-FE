import { fmtEuro, fmtNumber, type Calc } from "./format";

/**
 * BEG Heizungsförderung (KfW 458) – estimate of the grant for a new heating system.
 * All rates come from src/content/seed/rechner.json (mirroring facts.json beg-*); nothing is hard-coded here.
 * Rules: KfW-Merkblatt 458 and BEG-EM-Richtlinie Nr. 8.3.1 and 8.4; checked against the KfW's own worked examples.
 *
 *   Kostenobergrenze = 1. Wohneinheit + (2.–6. Wohneinheit × Betrag) + (ab der 7. × Betrag)
 *   förderfähig      = min(Kosten, Kostenobergrenze)
 *   Grundförderung   = förderfähig × Grundsatz                                  (whole building, every private owner)
 *   Boni             = förderfähig ÷ Wohneinheiten × min(Summe der Boni, Obergrenze − Grundsatz)
 *                                                                               (only the owner-occupied dwelling)
 */

export const ALTE_HEIZUNG = [
  { value: "oel", label: "Ölheizung" },
  { value: "gas", label: "Gasheizung (Zentralheizung)" },
  { value: "gasetage", label: "Gasetagenheizung" },
  { value: "kohle", label: "Kohleheizung" },
  { value: "nachtspeicher", label: "Nachtspeicherheizung" },
  { value: "biomasse", label: "Biomasseheizung (z. B. Holz, Pellets)" },
  { value: "andere", label: "Andere oder keine Heizung" },
] as const;
export type AlteHeizung = (typeof ALTE_HEIZUNG)[number]["value"];

/** When the application is filed: rates of the current period and of the next step of the published schedule. */
export type Antrag = "jetzt" | "naechste";

/** Rates that change with the date of the application; `bis` = last day (ISO) they apply. */
export type FoerderZeitraum = { klima: number | null; kostenMax: number | null; bis: string | null };

export type FoerderParams = {
  grund: number | null;
  klimaMindestalter: number | null;
  /** Ascending by `grenze`; the first step also decides about the higher cap. */
  einkommen: { bonus: number | null; grenze: number | null }[];
  familienzuschlag: number | null;
  hoechstsatz: number | null;
  hoechstsatzNiedrig: number | null;
  kostenWe2: number | null;
  kostenWe7: number | null;
  zeitraum: Record<Antrag, FoerderZeitraum>;
  /** Heat pumps from the first quarter of 2027 on (start day not published yet): never applied automatically. */
  waermepumpe2027: { grund: number | null; euBonus: number | null };
};

export type FoerderInput = {
  kosten: number;
  /** Dwellings in the building. */
  wohneinheiten: number;
  /** The applicant owns the building and lives in (one dwelling of) it. */
  selbstnutzer: boolean;
  /** Upper end of the taxable household income, null = higher or not stated. */
  einkommenBis: number | null;
  /** At least one child under 18 with child benefit in the household. */
  kind: boolean;
  alteHeizung: AlteHeizung;
  /** Age of the old heating in years; only needed for gas/biomass. */
  alterJahre: number | null;
  antrag: Antrag;
};

export type FoerderPosten = { id: string; label: string; prozent: number };

export type FoerderErgebnis = {
  kostenGrenze: number;
  foerderfaehig: number;
  wohneinheiten: number;
  posten: FoerderPosten[];
  /** Rate for the owner-occupied dwelling (or the whole building without bonuses), after the cap. */
  prozent: number;
  gedeckelt: boolean;
  grundProzent: number;
  zuschuss: number;
  eigenanteil: number;
  hinweise: string[];
};

const ALTERSUNABHAENGIG: AlteHeizung[] = ["oel", "kohle", "nachtspeicher", "gasetage"];
export const MIT_MINDESTALTER: AlteHeizung[] = ["gas", "biomasse"];

/** Klimageschwindigkeitsbonus: only owner-occupiers replacing a fossil/old system (rules from KfW 458, see rechner.json). */
export function klimabonusBerechtigt(input: Pick<FoerderInput, "selbstnutzer" | "alteHeizung" | "alterJahre">, mindestalter: number | null) {
  if (!input.selbstnutzer) return false;
  if (ALTERSUNABHAENGIG.includes(input.alteHeizung)) return true;
  if (MIT_MINDESTALTER.includes(input.alteHeizung)) return mindestalter !== null && input.alterJahre !== null && input.alterJahre >= mindestalter;
  return false;
}

/** Index of the income step after the Familienzuschlag, −1 = no bonus. */
export function einkommensstufe(input: Pick<FoerderInput, "einkommenBis" | "kind">, p: Pick<FoerderParams, "einkommen" | "familienzuschlag">) {
  if (input.einkommenBis === null) return -1;
  const anzusetzen = input.einkommenBis - (input.kind ? (p.familienzuschlag ?? 0) : 0);
  return p.einkommen.findIndex((s) => s.grenze !== null && anzusetzen <= s.grenze);
}

/** Highest eligible costs of the building by number of dwellings. */
export function kostenobergrenze(wohneinheiten: number, erste: number, we2: number, we7: number) {
  return erste + Math.min(Math.max(wohneinheiten - 1, 0), 5) * we2 + Math.max(wohneinheiten - 6, 0) * we7;
}

export function berechneFoerderung(input: FoerderInput, p: FoerderParams): Calc<FoerderErgebnis> {
  const { klima, kostenMax } = p.zeitraum[input.antrag];
  const n = input.wohneinheiten;
  const fehlend: string[] = [];
  if (!(input.kosten > 0)) fehlend.push("Kosten der neuen Heizung");
  if (!Number.isInteger(n) || n < 1) fehlend.push("Zahl der Wohnungen im Haus (ganze Zahl ab 1)");
  if (p.grund === null) fehlend.push("Grundförderung (Parameter fehlt)");
  if (p.hoechstsatz === null || p.hoechstsatzNiedrig === null) fehlend.push("Höchstfördersatz (Parameter fehlt)");
  if (kostenMax === null || p.kostenWe2 === null || p.kostenWe7 === null) fehlend.push("Förderfähige Kosten (Parameter fehlt)");
  if (fehlend.length > 0 || p.grund === null || p.hoechstsatz === null || p.hoechstsatzNiedrig === null || kostenMax === null || p.kostenWe2 === null || p.kostenWe7 === null)
    return { ok: false, fehlend };

  const hinweise: string[] = [];
  const boni: FoerderPosten[] = [];

  if (!input.selbstnutzer) {
    hinweise.push("Klimageschwindigkeits- und Einkommensbonus gibt es nur für Eigentümer, die selbst im Haus wohnen. Für vermietete Wohnungen bleibt es bei der Grundförderung.");
  } else if (klimabonusBerechtigt(input, p.klimaMindestalter)) {
    if (klima === null) hinweise.push("Klimageschwindigkeitsbonus nicht eingerechnet: Satz fehlt.");
    else {
      boni.push({ id: "klima", label: "Klimageschwindigkeitsbonus", prozent: klima });
      hinweise.push(
        "Den Klimageschwindigkeitsbonus gibt es nur, wenn die alte Heizung noch funktioniert, fachgerecht entsorgt wird und Ihre Wohnung danach in der Regel nicht mehr mit Öl oder Gas beheizt wird.",
      );
    }
  } else if (MIT_MINDESTALTER.includes(input.alteHeizung) && input.alterJahre === null) {
    hinweise.push("Für den Klimageschwindigkeitsbonus bitte das Alter der bisherigen Heizung angeben.");
  } else if (MIT_MINDESTALTER.includes(input.alteHeizung) && p.klimaMindestalter !== null) {
    hinweise.push(`Kein Klimageschwindigkeitsbonus: Gas- und Biomasseheizungen müssen dafür seit mindestens ${p.klimaMindestalter} Jahren in Betrieb sein.`);
  }

  const stufe = input.selbstnutzer ? einkommensstufe(input, p) : -1;
  if (stufe >= 0) {
    const bonus = p.einkommen[stufe]?.bonus ?? null;
    if (bonus === null) hinweise.push("Einkommensbonus nicht eingerechnet: Satz fehlt.");
    else boni.push({ id: "einkommen", label: "Einkommensbonus", prozent: bonus });
  }

  const obergrenze = stufe === 0 ? p.hoechstsatzNiedrig : p.hoechstsatz;
  const bonusSumme = boni.reduce((s, x) => s + x.prozent, 0);
  const kostenGrenze = kostenobergrenze(n, kostenMax, p.kostenWe2, p.kostenWe7);
  const foerderfaehig = Math.min(input.kosten, kostenGrenze);
  const zuschussMit = (grund: number) => Math.round((foerderfaehig * grund + (foerderfaehig / n) * Math.min(bonusSumme, obergrenze - grund)) / 100);
  const zuschuss = zuschussMit(p.grund);

  if (input.kosten > kostenGrenze) hinweise.push(`Ihre Kosten liegen über der Obergrenze von ${fmtEuro(kostenGrenze)}; gefördert wird nur der Anteil bis zu dieser Grenze.`);
  if (n > 1 && boni.length > 0)
    hinweise.push(
      "Im Mehrfamilienhaus gelten die Boni nur für die Wohnung, die Sie selbst bewohnen. Die Kosten verteilt die KfW dafür gleichmäßig auf alle Wohnungen; die Boni beantragen Sie mit einem Zusatzantrag.",
    );

  const wp = p.waermepumpe2027;
  if (wp.grund !== null && wp.euBonus !== null) {
    const ohne = input.antrag === "naechste" ? ` Ohne diesen Bonus läge Ihr Zuschuss bei etwa ${fmtEuro(zuschussMit(wp.grund))}.` : "";
    hinweise.push(
      `Nur für Wärmepumpen: Im Laufe des 1. Quartals 2027 sinkt die Grundförderung auf ${fmtNumber(wp.grund)} %. Für Wärmepumpen mit Ursprung in der EU kommt dann ein neuer Bonus von ${fmtNumber(wp.euBonus)} Prozentpunkten hinzu.${ohne} Der genaue Starttag steht noch nicht fest.`,
    );
  }

  return {
    ok: true,
    kostenGrenze,
    foerderfaehig,
    wohneinheiten: n,
    posten: [{ id: "grund", label: "Grundförderung", prozent: p.grund }, ...boni],
    prozent: Math.min(p.grund + bonusSumme, obergrenze),
    gedeckelt: p.grund + bonusSumme > obergrenze,
    grundProzent: p.grund,
    zuschuss,
    eigenanteil: Math.max(0, input.kosten - zuschuss),
    hinweise,
  };
}
