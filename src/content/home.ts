/**
 * Homepage content, shaped like the future Frappe response of get_page("home").
 * Facts that Axtner has not confirmed yet carry `pruefen`: they render as a visible [PRÜFEN] marker.
 */
import type { ImageRef } from "@/lib/data/types";
import { img } from "@/content/images";

export type HomeContent = {
  hero: { label: string; h1: string; text: string; primary: { label: string; href: string }; secondary: { label: string; href: string } };
  /** the entry points, in the visitor's words; `action` says what the click does, `image` shows the situation (not on the urgent one) */
  situations: { text: string; next: string; href: string; flow: "wasser" | "waerme" | "beide" | "signal"; action: string; image?: ImageRef; phone?: boolean }[];
  planner: { heading: string; text: string; steps: { title: string; text: string }[]; cta: { label: string; href: string } };
  story: { heading: string; text: string; milestones: { year: string | null; title: string; text: string; pruefen?: string; image?: ImageRef }[] };
  gallery: { heading: string; text: string; cta: string };
  partner: { heading: string; text: string };
  contact: { heading: string };
  career: { heading: string; text: string };
};

export const home: HomeContent = {
  hero: {
    label: "Familienbetrieb im Allgäu",
    h1: "seit 1975 Ihr Fachbetrieb aus Bad Wörishofen für Heizungsbau, Badsanierung und Haustechnik",
    text: "Wir planen, bauen und warten Bäder, Heizungen und Haustechnik – von der ersten Beratung bis zum Service danach.",
    primary: { label: "Bad planen", href: "/leistungen/planungshilfen/3d-planer" },
    secondary: { label: "Heizung anfragen", href: "/leistungen/planungshilfen/heizungsanfrage-assistent" },
  },
  situations: [
    { text: "Mein Bad ist in die Jahre gekommen", next: "Sie sehen Ablauf, Kostenrahmen und Beispiele einer Badmodernisierung.", href: "/leistungen/bad/badmodernisierung", flow: "wasser", action: "Badmodernisierung ansehen", image: img("ratgeber-bad-badsanierung-ablauf-dauer", "Bad im Rohbau mit Abdichtung und Vorwandelement", "4:3") },
    { text: "Meine Heizung ist alt oder defekt", next: "Drei kurze Fragen, dann melden wir uns mit einem Termin.", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", flow: "waerme", action: "Heizungsanfrage starten", image: img("heizung-zeitpunkt", "Alter Heizkessel mit Rohrleitungen in einem Kellerraum", "4:3") },
    { text: "Ich brauche eine Wartung", next: "Sie fragen Ihren Wartungstermin online an.", href: "/leistungen/heizung/wartung-und-service", flow: "waerme", action: "Wartung anfragen", image: img("wartung-service", "Fachmann prüft eine Heizungsanlage im Hauswirtschaftsraum", "4:3") },
    { text: "Ich möchte erst selbst planen", next: "Sie zeichnen Ihr Bad im Browser, richten es ein und sehen es in 3D.", href: "/leistungen/planungshilfen/3d-planer", flow: "wasser", action: "3D-Planer öffnen", image: img("showroom-virtuell", "Virtueller Rundgang durch eine Badausstellung auf einem Bildschirm", "4:3") },
    { text: "Ich möchte mich erst informieren", next: "Ratgeber, Rechner und Förderung zu Heizung und Bad.", href: "/ratgeber", flow: "beide", action: "Zu den Ratgebern", image: img("ratgeber", "Leseecke mit Sessel und Leselampe, durch die offene Tür ein Blick ins helle Bad", "4:3") },
    { text: "Es eilt: Heizung oder Wasser", next: "Rufen Sie uns an. Während der Öffnungszeiten erreichen Sie uns direkt.", href: "tel", flow: "signal", action: "Jetzt anrufen", phone: true },
  ],
  planner: {
    heading: "Ihr Bad planen, bevor der erste Handgriff getan ist",
    text: "Im 3D-Planer zeichnen Sie Ihren Raum, stellen Wanne, Dusche und Waschtisch hinein und gehen durch Ihr neues Bad. Kostenlos und ohne Anmeldung.",
    steps: [
      { title: "Raum zeichnen", text: "Maße eingeben oder eine Vorlage wählen. Türen und Fenster setzen Sie an die Wand." },
      { title: "Einrichten", text: "Produkte hineinziehen, Fliesen und Farben wählen, Licht einstellen." },
      { title: "Ansehen und anfragen", text: "In 3D durch den Raum gehen, als PDF speichern und die Planung an uns senden." },
    ],
    cta: { label: "Bad planen", href: "/leistungen/planungshilfen/3d-planer" },
  },
  story: {
    heading: "Handwerk mit Tradition – und frischen Ideen",
    text: "Ein Familienbetrieb lebt von den Menschen, die ihn führen, und von den Kunden, die ihm über Jahrzehnte vertrauen.",
    milestones: [
      { year: "1975", title: "Gründung in Bad Wörishofen", text: "Die Firma Axtner beginnt als Handwerksbetrieb für Heizung und Sanitär.", image: img("ueber-uns", "Werkstatt eines Handwerksbetriebs mit Werkbank und Rohrmaterial", "4:5") },
      { year: "Heute", title: "Planung in 3D", text: "Wärmepumpe, Photovoltaik und digitale Badplanung gehören zum Alltag. Das Handwerk bleibt dasselbe.", image: img("planungshilfen", "Tablet mit 3D-Badplanung auf einem Holztisch", "4:5") },
    ],
  },
  gallery: { heading: "Badstile zum Weiterplanen", text: "Wählen Sie einen Stil aus. Was Ihnen gefällt, planen Sie im 3D-Planer weiter.", cta: "Diesen Stil planen" },
  partner: { heading: "Marken, die wir einbauen", text: "Wir arbeiten mit Herstellern, deren Produkte wir kennen und für die es auch in vielen Jahren noch Ersatzteile gibt." },
  contact: { heading: "Drei Wege zu uns" },
  career: { heading: "Arbeiten bei Axtner", text: "Diese Stellen sind gerade offen." },
};
