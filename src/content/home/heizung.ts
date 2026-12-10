import type { ImageRef } from "@/lib/data/types";
import { img } from "@/content/images";

/**
 * Home section "Heizung". Every sentence is taken from the service pages (src/content/pages/heizung.ts) or the home FAQ:
 * no prices, no funding amounts or percentages, no claims of its own.
 */
export const heizung: {
  title: string;
  intro: string;
  systeme: { title: string; text: string; link: { label: string; href: string }; image: ImageRef }[];
  ablauf: { title: string; steps: { title: string; text: string }[] };
  foerderung: { title: string; text: string; link: { label: string; href: string } };
  marken: { text: string; names: string[]; href: string };
  cta: { label: string; hint: string; href: string };
  more: { label: string; href: string };
} = {
  title: "Welche Heizung passt zu meinem Haus?",
  intro:
    "Das entscheidet sich an Ihrem Gebäude: wie gut es gedämmt ist, welche Heizkörper oder Flächenheizungen vorhanden sind und wie viel Platz es gibt.",
  systeme: [
    {
      title: "Wärmepumpe",
      text: "Nutzt Umweltwärme aus Luft, Erde oder Wasser – ideal mit Photovoltaik.",
      link: { label: "Regenerativ heizen", href: "/leistungen/heizung/regenerativ-heizen" },
      image: img("news-waermepumpe-eco1", "Monoblock-Wärmepumpe neben einer Hauswand", "16:9"),
    },
    {
      title: "Hybridheizung",
      text: "Kombiniert Wärmepumpe und Gas-Brennwertkessel für hohe Versorgungssicherheit.",
      link: { label: "Was ist eine Gas-Hybridheizung?", href: "/news/gas-hybridheizung" },
      image: img("news-gas-hybrid", "Wärmepumpe und Gasheizung in einem Technikraum", "16:9"),
    },
    {
      title: "Pellets und Holz",
      text: "Heizen mit dem nachwachsenden Rohstoff Holz – als Pelletkessel oder als Kombikessel für Pellets und Scheitholz.",
      link: { label: "Heizen mit Holz und Pellets", href: "/leistungen/heizung/regenerativ-heizen" },
      image: img("news-froeling", "Holzscheite und Pellets neben einem modernen Heizkessel", "16:9"),
    },
  ],
  ablauf: {
    title: "So läuft eine Heizungsmodernisierung bei uns ab",
    steps: [
      { title: "Persönlich kennenlernen", text: "Wir besuchen Sie, schauen uns Gebäude und Anlage an und hören zu." },
      { title: "Gemeinsam planen", text: "Sie erhalten eine klare Empfehlung mit Angebot und Fördercheck." },
      { title: "Zuverlässig umsetzen", text: "Montage, Inbetriebnahme und Einweisung aus einer Hand." },
    ],
  },
  foerderung: {
    title: "Förderung für die neue Heizung",
    text: "Für den Heizungstausch gibt es staatliche Förderprogramme. Wir begleiten Ihren Antrag.",
    link: { label: "Förderung für die Heizung", href: "/leistungen/heizung/foerderung-heizung" },
  },
  marken: { text: "Wir bauen Heizungen dieser Hersteller ein:", names: ["Buderus", "Brötje", "Fröling"], href: "/leistungen/heizung/heizungsmodernisierung" },
  cta: { label: "Heizung anfragen", hint: "Drei kurze Fragen, dann melden wir uns bei Ihnen.", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
  more: { label: "Alles zur Heizung", href: "/leistungen/heizung" },
};
