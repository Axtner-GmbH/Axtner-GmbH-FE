import type { Calc } from "./format";

/**
 * BEG Heizungsförderung (KfW 458) – estimate of the grant for a new heating system.
 * All rates come from src/content/seed/rechner.json (mirroring facts.json beg-*); nothing is hard-coded here.
 *
 *   Fördersatz      = min(Grundförderung + Klimageschwindigkeitsbonus + Einkommensbonus, Höchstfördersatz)
 *   förderfähig     = min(Kosten, Kostenobergrenze)
 *   Zuschuss        = förderfähig × Fördersatz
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

export const EINKOMMEN = ["stufe1", "stufe2", "stufe3", "darueber"] as const;
export type Einkommen = (typeof EINKOMMEN)[number];

export type FoerderParams = {
  grund: number | null;
  klima: number | null;
  klimaFrist: string | null;
  klimaMindestalter: number | null;
  einkommen: { bonus: number | null; grenze: number | null }[];
  hoechstsatz: number | null;
  kostenMax: number | null;
};

export type FoerderInput = {
  kosten: number;
  selbstnutzer: boolean;
  einkommen: Einkommen;
  alteHeizung: AlteHeizung;
  /** Age of the old heating in years; only needed for gas/biomass. */
  alterJahre: number | null;
  /** Application planned before the deadline of the Klimageschwindigkeitsbonus. */
  antragVorFrist: boolean;
};

export type FoerderPosten = { id: string; label: string; prozent: number };

export type FoerderErgebnis = {
  foerderfaehig: number;
  posten: FoerderPosten[];
  summeProzent: number;
  prozent: number;
  gedeckelt: boolean;
  zuschuss: number;
  eigenanteil: number;
  hinweise: string[];
};

const ALTERSUNABHAENGIG: AlteHeizung[] = ["oel", "kohle", "nachtspeicher", "gasetage"];
const MIT_MINDESTALTER: AlteHeizung[] = ["gas", "biomasse"];

/** Klimageschwindigkeitsbonus: only owner-occupiers replacing a fossil/old system (rules from KfW 458, see rechner.json). */
export function klimabonusBerechtigt(input: Pick<FoerderInput, "selbstnutzer" | "alteHeizung" | "alterJahre">, mindestalter: number | null) {
  if (!input.selbstnutzer) return false;
  if (ALTERSUNABHAENGIG.includes(input.alteHeizung)) return true;
  if (MIT_MINDESTALTER.includes(input.alteHeizung)) return mindestalter !== null && input.alterJahre !== null && input.alterJahre >= mindestalter;
  return false;
}

export function einkommensbonus(einkommen: Einkommen, stufen: FoerderParams["einkommen"]): number | null {
  const index = { stufe1: 0, stufe2: 1, stufe3: 2, darueber: -1 }[einkommen];
  if (index < 0) return 0;
  return stufen[index]?.bonus ?? null;
}

export function berechneFoerderung(input: FoerderInput, p: FoerderParams): Calc<FoerderErgebnis> {
  const fehlend: string[] = [];
  if (!(input.kosten > 0)) fehlend.push("Kosten der neuen Heizung");
  if (p.grund === null) fehlend.push("Grundförderung (Parameter fehlt)");
  if (p.hoechstsatz === null) fehlend.push("Höchstfördersatz (Parameter fehlt)");
  if (p.kostenMax === null) fehlend.push("Förderfähige Kosten (Parameter fehlt)");
  if (fehlend.length > 0 || p.grund === null || p.hoechstsatz === null || p.kostenMax === null) return { ok: false, fehlend };

  const hinweise: string[] = [];
  const posten: FoerderPosten[] = [{ id: "grund", label: "Grundförderung", prozent: p.grund }];

  const klimaMoeglich = klimabonusBerechtigt(input, p.klimaMindestalter);
  if (klimaMoeglich && p.klima !== null && input.antragVorFrist) {
    posten.push({ id: "klima", label: "Klimageschwindigkeitsbonus", prozent: p.klima });
  } else if (klimaMoeglich && !input.antragVorFrist) {
    hinweise.push("Klimageschwindigkeitsbonus nach Ablauf der Frist nicht eingerechnet: Der dann geltende Satz ist noch nicht hinterlegt.");
  } else if (klimaMoeglich && p.klima === null) {
    hinweise.push("Klimageschwindigkeitsbonus nicht eingerechnet: Satz fehlt.");
  } else if (!input.selbstnutzer) {
    hinweise.push("Klimageschwindigkeits- und Einkommensbonus gibt es nur für Eigentümer, die das Haus selbst bewohnen.");
  } else if (MIT_MINDESTALTER.includes(input.alteHeizung) && input.alterJahre === null) {
    hinweise.push("Für den Klimageschwindigkeitsbonus bitte das Alter der bisherigen Heizung angeben.");
  } else if (MIT_MINDESTALTER.includes(input.alteHeizung) && p.klimaMindestalter !== null) {
    hinweise.push(`Kein Klimageschwindigkeitsbonus: Gas- und Biomasseheizungen müssen dafür mindestens ${p.klimaMindestalter} Jahre alt sein.`);
  }

  if (input.selbstnutzer) {
    const bonus = einkommensbonus(input.einkommen, p.einkommen);
    if (bonus === null) hinweise.push("Einkommensbonus nicht eingerechnet: Satz fehlt.");
    else if (bonus > 0) posten.push({ id: "einkommen", label: "Einkommensbonus", prozent: bonus });
  }

  const summeProzent = posten.reduce((s, x) => s + x.prozent, 0);
  const prozent = Math.min(summeProzent, p.hoechstsatz);
  const foerderfaehig = Math.min(input.kosten, p.kostenMax);
  const zuschuss = Math.round((foerderfaehig * prozent) / 100);
  if (input.kosten > p.kostenMax) hinweise.push("Ihre Kosten liegen über der Obergrenze der förderfähigen Kosten; gefördert wird nur der Anteil bis zur Grenze.");
  return { ok: true, foerderfaehig, posten, summeProzent, prozent, gedeckelt: summeProzent > p.hoechstsatz, zuschuss, eigenanteil: Math.max(0, input.kosten - zuschuss), hinweise };
}
