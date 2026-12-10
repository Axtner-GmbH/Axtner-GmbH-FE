/**
 * Home section 10 "Vom ersten Anruf bis zum fertigen Bad" (docs/design/HOME-PLAN.md §5/10).
 * Numbered because it is a sequence. No durations and no promises beyond what the service pages already say.
 * Frappe phase: becomes `home.process[]`.
 */
import type { ImageRef } from "@/lib/data/types";
import { img } from "@/content/images";

export type AblaufIcon = "anruf" | "beratung" | "planung" | "angebot" | "umsetzung" | "uebergabe";

export type AblaufSchritt = {
  icon: AblaufIcon;
  title: string;
  text: string;
  /** Photo shown with the step (existing brand images, illustrative) */
  image: ImageRef;
  link?: { label: string; href: string };
  /** open point, rendered as [PRÜFEN: …] */
  pruefen?: string;
};

export const ablauf: { title: string; intro: string; steps: AblaufSchritt[] } = {
  title: "Vom ersten Anruf bis zum fertigen Bad",
  intro: "Sechs Schritte, immer in dieser Reihenfolge. Den Zeitplan für Ihr Bad erhalten Sie vor Baubeginn.",
  steps: [
    {
      icon: "anruf",
      image: img("kontakt", "Empfangstheke eines Handwerksbetriebs mit Pflanzen und warmem Licht", "4:3"),
      title: "Anruf oder Anfrage",
      text: "Sie rufen an oder schreiben uns, was Sie vorhaben. Ein paar Fotos und die ungefähre Größe des Bads helfen beim ersten Gespräch.",
      link: { label: "Anfrage schreiben", href: "/kontakt" },
    },
    {
      icon: "beratung",
      image: img("barrierefrei-beratung", "Ausmessen eines Badezimmers mit Zollstock", "4:3"),
      title: "Beratung im Bad oder in der Ausstellung",
      text: "Wir kommen zu Ihnen, sehen uns das Bad an und messen auf. Fliesen, Möbel und Armaturen können Sie in den ELEMENTS-Ausstellungen in Kaufbeuren und Memmingen im Original ansehen.",
      link: { label: "Musterbäder und Ausstellungen", href: "/leistungen/bad/badinspiration-und-musterbaeder" },
      pruefen: "Begleitet Axtner Termine in der Ausstellung persönlich?",
    },
    {
      icon: "planung",
      image: img("planungshilfen", "Tablet mit 3D-Badplanung auf einem Holztisch", "4:3"),
      title: "Planung, auch in 3D",
      text: "Vor dem Angebot klären wir mit Ihnen, wer das Bad nutzt und welche Objekte wohin kommen. Ihren Entwurf können Sie im 3D-Planer selbst vorbereiten und uns schicken.",
      link: { label: "3D-Planer öffnen", href: "/leistungen/planungshilfen/3d-planer" },
    },
    {
      icon: "angebot",
      image: img("bad-budget", "Helles, modernes Bad mit bodengleicher Dusche und Holzwaschtisch", "4:3"),
      title: "Angebot",
      text: "Nach dem Aufmaß erhalten Sie ein verbindliches Angebot. Einen ersten Kostenrahmen können Sie vorab selbst berechnen.",
      link: { label: "Bad-Budgetkalkulator", href: "/leistungen/planungshilfen/bad-budgetkalkulator" },
    },
    {
      icon: "umsetzung",
      image: img("badsanierung-hand", "Installateur montiert eine Armatur an einer Vorwand", "4:3"),
      title: "Umsetzung",
      text: "Wir bauen das alte Bad aus, verlegen die Leitungen und montieren Sanitärobjekte, Möbel und Armaturen. Die Fliesenarbeiten koordinieren wir für Sie.",
      link: { label: "Mehr zur Badmodernisierung", href: "/leistungen/bad/badmodernisierung" },
    },
    {
      icon: "uebergabe",
      image: img("badmodernisierung", "Modernisiertes Bad mit großformatigen Fliesen", "4:3"),
      title: "Übergabe und Wartung",
      text: "Zum Schluss nehmen wir das fertige Bad gemeinsam mit Ihnen ab. Für Wartung und Kundendienst bleiben wir auch danach Ihr Ansprechpartner.",
    },
  ],
};
