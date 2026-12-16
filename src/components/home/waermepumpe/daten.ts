import { getArticle } from "@/lib/data";
import { getFacts } from "@/lib/data/adapters/mock";
import { plainText } from "@/components/content/RichText";
import type { Station } from "./WaermepumpeBuehne";

/** "**Name:** text" → { name, text } */
export function teilen(item: string) {
  const m = item.match(/^\*\*(.+?):\*\*\s*(.*)$/);
  return m ? { name: m[1], text: plainText(m[2]) } : null;
}

/**
 * Everything the heat pump scene needs, read from the Wärmepumpe guide (no own claims): the four stations of the
 * refrigerant cycle (the ordered list after "So funktioniert eine Wärmepumpe") and the closing sentence with the JAZ fact.
 * Used by the homepage chapter and the Wärmepumpe service page.
 */
export async function getWaermepumpeDaten() {
  const pillar = await getArticle("ratgeber/waermepumpe");
  if (!pillar) return null;
  const jaz = getFacts()["wp-jaz-bestand"];
  const fi = pillar.body.findIndex((b) => b.type === "h2" && b.id === "funktion");
  const ol = pillar.body.slice(Math.max(0, fi)).find((b) => b.type === "ol");
  const stationen: Station[] = ol?.type === "ol" ? ol.items.map(teilen).filter((s): s is Station => Boolean(s)) : [];
  const schluss = `Der Strom treibt nur den Verdichter, die Pumpen und die Regelung an. Den größeren Teil der Heizwärme liefert die Umwelt kostenlos.${
    jaz?.value ? ` Im Bestand erreichen Luft-Wasser-Wärmepumpen eine Jahresarbeitszahl von ${jaz.value}.` : ""
  }`;
  return { pillar, stationen, schluss };
}
