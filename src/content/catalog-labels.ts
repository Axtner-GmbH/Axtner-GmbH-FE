import type { CatalogCategory, RoomType, Style } from "@/lib/data/types";

/** German labels of the catalogue. Own file: client components need them without loading the whole catalogue. */

export const roomLabels: Record<RoomType, string> = {
  bad: "Bad",
  wc: "Gäste-WC",
  kueche: "Küche",
  wohnen: "Wohnzimmer",
  schlafen: "Schlafzimmer",
  flur: "Flur",
  kinder: "Kinderzimmer",
  abstell: "Abstellraum",
  balkon: "Balkon",
};

export const styleLabels: Record<Style, string> = {
  modern: "Modern",
  natuerlich: "Natürlich",
  abwechslungsreich: "Abwechslungsreich",
  klassisch: "Klassisch",
};

export const categoryLabels: Record<CatalogCategory, string> = {
  badewanne: "Badewannen",
  dusche: "Duschen & Duschwände",
  waschtisch: "Waschtische & Unterschränke",
  armatur: "Armaturen",
  badmoebel: "Badmöbel",
  spiegel: "Spiegel & Spiegelschränke",
  wc: "WCs",
  bidet: "Bidets & Urinale",
  heizkoerper: "Heizkörper",
  accessoire: "Accessoires",
  moebel: "Möbel",
  kueche: "Küche",
  licht: "Licht",
  deko: "Deko & Bilder",
};
