/**
 * Parameter ids each calculator island needs. Server pages pass exactly these from rechner.json
 * (kept outside the "use client" modules so server components can import the plain arrays).
 */
export const BEDARF_PARAM_IDS = ["nutzungsgrad-gas-brennwert", "nutzungsgrad-gas-alt", "nutzungsgrad-oel-brennwert", "nutzungsgrad-oel-alt", "brennwert-heizoel"] as const;

export const FOERDER_PARAM_IDS = [
  "beg-grundfoerderung",
  "beg-klimabonus",
  "beg-klimabonus-mindestalter",
  "beg-einkommensbonus-1",
  "beg-einkommensgrenze-1",
  "beg-einkommensbonus-2",
  "beg-einkommensgrenze-2",
  "beg-einkommensbonus-3",
  "beg-einkommensgrenze-3",
  "beg-hoechstfoerdersatz",
  "beg-kosten-max",
  "beg-effizienzbonus",
] as const;

export const IDS = {
  heizungsfoerderung: [...FOERDER_PARAM_IDS],
  waermepumpeKosten: [
    ...BEDARF_PARAM_IDS,
    ...FOERDER_PARAM_IDS,
    "jaz-luft-mittel",
    "jaz-luft-min",
    "jaz-luft-max",
    "jaz-erdreich-min",
    "jaz-erdreich-max",
    "strompreis",
    "angebotspreis",
  ],
  heizkostenvergleich: [
    ...BEDARF_PARAM_IDS,
    "strompreis",
    "jaz-luft-mittel",
    "gaspreis",
    "nutzungsgrad-gas-brennwert",
    "heizoelpreis",
    "nutzungsgrad-oel-brennwert",
    "pelletpreis",
    "nutzungsgrad-pellet",
    "brennwert-pellets",
    "co2-preis",
    "co2-faktor-erdgas",
    "co2-faktor-heizoel",
    "umrechnung-hs-hi-erdgas",
    "umrechnung-hs-hi-heizoel",
    "co2-behg-pellets",
    "co2-behg-strom",
  ],
  fliesenbedarf: ["fliesen-verschnitt"],
  heizlastSchaetzung: [
    ...BEDARF_PARAM_IDS,
    "heizlast-bestand-schlecht-min",
    "heizlast-bestand-schlecht-max",
    "heizlast-bestand-gut-min",
    "heizlast-bestand-gut-max",
    "heizlast-neubau-min",
    "heizlast-neubau-max",
    "heizlast-passivhaus-max",
    "volllaststunden-heizung",
    "volllaststunden-heizung-ww",
  ],
} as const;
