import type { FaqItem } from "@/lib/data/types";

/** Questions under the start screen of the 3D planner (also sent to search engines as FAQPage). */
export const planerFaq: FaqItem[] = [
  { question: "Kostet der 3D-Badplaner etwas?", answer: "Nein. Der Planer ist kostenlos und Sie brauchen kein Konto. Kontaktdaten geben Sie nur an, wenn Sie uns Ihre Planung als Anfrage senden." },
  { question: "Wie speichere ich meine Planung?", answer: "Ihre Planung wird automatisch in diesem Browser gespeichert. Mit „Speichern“ erhalten Sie zusätzlich einen 6-stelligen Planungscode, mit dem Sie die Planung später wieder öffnen." },
  { question: "Funktioniert der Planer auf dem Smartphone?", answer: "Ja, der Planer läuft auf Smartphone, Tablet und Computer. Einen größeren Grundriss zeichnen Sie am bequemsten auf einem größeren Bildschirm." },
  { question: "Was kann ich im Planer einrichten?", answer: "Badewannen, Duschen, Waschtische, WCs, Armaturen, Spiegel und Heizkörper aus unserem Katalog, dazu Fliesen und andere Beläge für Boden und Wand. Türen und Fenster setzen Sie selbst." },
  { question: "Kann ich meine Planung als PDF herunterladen?", answer: "Ja. Das PDF enthält den Grundriss mit Maßen und die Liste der eingeplanten Produkte." },
  { question: "Was passiert, wenn ich die Planung an Axtner sende?", answer: "Wir sehen uns Ihre Planung an und melden uns mit Rückfragen und einem Terminvorschlag. Die Beträge im Planer sind Beispielpreise ohne Montage. Ihr verbindliches Angebot erstellen wir nach einem Termin vor Ort." },
];

export const planerCrumbs = [
  { name: "Home", href: "/" },
  { name: "Planungshilfen", href: "/leistungen/planungshilfen" },
  { name: "3D-Planer", href: "/leistungen/planungshilfen/3d-planer" },
];
