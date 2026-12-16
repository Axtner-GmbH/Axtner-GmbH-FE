// Writes the "Axtner" workspace (Desk page the app icon opens): shortcuts + link cards for every DocType.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formDoctypes } from "./forms.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "axtner_web", "axtner_web", "axtner_content", "workspace", "axtner");

/** One shortcut per website form, counting submissions with status "Neu" */
const FORM_LABELS = {
  "Axtner Kontaktanfrage": "Kontaktanfragen",
  "Axtner Wartungsanfrage": "Wartungsanfragen",
  "Axtner Samsung Anfrage": "Samsung-Anfragen",
  "Axtner Heizungsanfrage": "Heizungsanfragen",
  "Axtner Bad Budget Anfrage": "Bad-Budget-Anfragen",
  "Axtner Leistungsanfrage": "Leistungsanfragen",
  "Axtner Kurzanfrage": "Kurzanfragen (Startseite)",
  "Axtner Planer Anfrage": "3D-Planer-Anfragen",
  "Axtner Job Application": "Bewerbungen",
};
const shortcuts = formDoctypes.map((dt) => [FORM_LABELS[dt.name] ?? dt.name.replace(/^Axtner /, ""), dt.name, "Blue", JSON.stringify([[dt.name, "status", "=", "Neu", false]])]);
const contentShortcuts = [
  ["Leistungsseiten", "Axtner Service Page", "Grey"],
  ["Ratgeber", "Axtner Ratgeber Article", "Grey"],
  ["3D-Planungen", "Axtner Room Plan", "Orange"],
  ["Website-Einstellungen", "Axtner Website Settings", "Grey"],
];
const cards = {
  "Formulare (Eingänge)": [...formDoctypes.map((dt) => dt.name), "Axtner Room Plan"],
  "Seiten & Artikel": ["Axtner Service Page", "Axtner Ratgeber Article", "Axtner News Article", "Axtner Job Opening", "Axtner Glossary Term", "Axtner Content Snippet"],
  "Fakten & Förderung": ["Axtner Fact", "Axtner Funding Program", "Axtner Author", "Axtner Topic Cluster"],
  "Standorte & Referenzen": ["Axtner Location", "Axtner Service Area", "Axtner Reference Project"],
  "Produkte & 3D-Planer": ["Axtner Product", "Axtner Planner Material", "Axtner Style Package", "Axtner Planner Template", "Axtner Budget Rule"],
  "Einstellungen": ["Axtner Website Settings", "Axtner Redirect"],
};
const label = (dt) => dt.replace(/^Axtner /, "");

let n = 0;
const id = () => `axw${String(++n).padStart(7, "0")}`;
const content = [
  { id: id(), type: "header", data: { text: '<span class="h4"><b>Eingegangene Formulare</b></span>', col: 12 } },
  ...shortcuts.map(([l]) => ({ id: id(), type: "shortcut", data: { shortcut_name: l, col: 4 } })),
  { id: id(), type: "spacer", data: { col: 12 } },
  { id: id(), type: "header", data: { text: '<span class="h4"><b>Website</b></span>', col: 12 } },
  ...contentShortcuts.map(([l]) => ({ id: id(), type: "shortcut", data: { shortcut_name: l, col: 3 } })),
  { id: id(), type: "spacer", data: { col: 12 } },
  { id: id(), type: "header", data: { text: '<span class="h4"><b>Alle Bereiche</b></span>', col: 12 } },
  ...Object.keys(cards).map((c) => ({ id: id(), type: "card", data: { card_name: c, col: 4 } })),
];
const links = Object.entries(cards).flatMap(([card, dts]) => [
  { hidden: 0, is_query_report: 0, label: card, link_count: dts.length, onboard: 0, type: "Card Break" },
  ...dts.map((dt) => ({ dependencies: "", hidden: 0, is_query_report: 0, label: label(dt), link_count: 0, link_to: dt, link_type: "DocType", onboard: 0, type: "Link" })),
]);

const ws = {
  charts: [],
  content: JSON.stringify(content),
  creation: "2026-12-11 12:00:00.000000",
  custom_blocks: [],
  docstatus: 0,
  doctype: "Workspace",
  for_user: "",
  hide_custom: 0,
  icon: "globe",
  idx: 0,
  is_hidden: 0,
  label: "Axtner",
  links,
  modified: "2026-12-11 12:00:00.000000",
  modified_by: "Administrator",
  module: "Axtner Content",
  name: "Axtner",
  number_cards: [],
  owner: "Administrator",
  parent_page: "",
  public: 1,
  quick_lists: [],
  roles: [],
  sequence_id: 1,
  shortcuts: [
    ...shortcuts.map(([l, dt, color, stats]) => ({ color, doc_view: "List", label: l, link_to: dt, stats_filter: stats, format: "{} neu", type: "DocType" })),
    ...contentShortcuts.map(([l, dt, color]) => ({ color, doc_view: "List", label: l, link_to: dt, type: "DocType" })),
  ],
  title: "Axtner",
};
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "axtner.json"), JSON.stringify(ws, null, 1) + "\n");
console.log("wrote workspace Axtner with", links.length, "links");
