/**
 * Desk navigation of the app: one sidebar per module (left menu, plain German names, grouped) and the dock
 * (rail with the three areas). Every sidebar starts with the "Übersicht" page.
 *   node backend/tools/build-desk.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formMeta } from "./forms.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(here, "..", "axtner_web", "axtner_web");
const STAMP = "2026-12-15 14:00:00.000000";

const base = { added: 0, child: 0, collapsible: 1, hidden: 0, indent: 0, is_default_module: 0, keep_closed: 0, open_in_new_tab: 0, show_arrow: 0 };
const page = (label, name, icon) => ({ ...base, label, icon, link_type: "Page", link_to: name, type: "Link" });
const url = (label, href, icon) => ({ ...base, label, icon, link_type: "URL", url: href, link_to: href, type: "Link" });
const link = (label, doctype, icon, child = 0) => ({ ...base, child, label, icon: child ? "" : icon, link_type: "DocType", link_to: doctype, type: "Link" });
const section = (label, icon, items) => [{ ...base, indent: 1, label, icon, link_type: "DocType", type: "Section Break" }, ...items.map(([l, dt]) => link(l, dt, "", 1))];

const SIDEBARS = [
  {
    module: "Axtner Leads",
    title: "Anfragen",
    header_icon: "email-envelope-duotone",
    items: [
      page("Übersicht", "axtner-anfragen", "layout-dashboard"),
      ...formMeta.map((f) => link(f.label, f.doctype, f.icon)),
      ...section("Einstellungen", "settings", [
        ["Einzugsgebiet (PLZ)", "Axtner Service Area"],
        ["Benachrichtigung & Website", "Axtner Website Settings"],
      ]),
    ],
  },
  {
    module: "Axtner News",
    title: "News",
    header_icon: "printing-printer-duotone",
    items: [
      page("Übersicht", "axtner-redaktion", "layout-dashboard"),
      link("Alle Beiträge", "Axtner News Article", "newspaper"),
      url("Neuer Beitrag", "/desk/axtner-news-article/new", "plus"),
    ],
  },
  {
    module: "Axtner Ratgeber",
    title: "Ratgeber",
    header_icon: "studio-duotone",
    items: [
      page("Übersicht", "axtner-redaktion", "layout-dashboard"),
      link("Alle Artikel", "Axtner Ratgeber Article", "book-open"),
      url("Neuer Artikel", "/desk/axtner-ratgeber-article/new", "plus"),
      link("Themen", "Axtner Topic Cluster", "folder-tree"),
      link("Autoren & Prüfer", "Axtner Author", "user-check"),
      link("Glossar", "Axtner Glossary Term", "book-a"),
      ...section("Fakten & Förderung", "badge-check", [
        ["Fakten & Zahlen", "Axtner Fact"],
        ["Förderprogramme", "Axtner Funding Program"],
      ]),
    ],
  },
  {
    module: "Axtner Content",
    title: "Website-Inhalte",
    header_icon: "website-browser-duotone",
    items: [
      link("Leistungsseiten", "Axtner Service Page", "file-text"),
      link("Stellenanzeigen", "Axtner Job Opening", "user-plus"),
      ...section("Fakten & Förderung", "badge-check", [
        ["Fakten & Zahlen", "Axtner Fact"],
        ["Förderprogramme", "Axtner Funding Program"],
      ]),
      ...section("Standorte & Referenzen", "map-pin", [
        ["Standorte", "Axtner Location"],
        ["Einzugsgebiet (PLZ)", "Axtner Service Area"],
        ["Referenzprojekte", "Axtner Reference Project"],
      ]),
      ...section("Einstellungen", "settings", [
        ["Website-Einstellungen", "Axtner Website Settings"],
        ["Weiterleitungen", "Axtner Redirect"],
        ["Textbausteine", "Axtner Content Snippet"],
      ]),
    ],
  },
  {
    module: "Axtner Planner",
    title: "3D-Planer",
    header_icon: "data-table-duotone",
    items: [
      page("Übersicht", "axtner-planer", "layout-dashboard"),
      link("3D-Planungen", "Axtner Room Plan", "cuboid"),
      link("Produkte", "Axtner Product", "package"),
      ...section("Planer-Bausteine", "layers", [
        ["Materialien", "Axtner Planner Material"],
        ["Stilpakete", "Axtner Style Package"],
        ["Raumvorlagen", "Axtner Planner Template"],
      ]),
      ...section("Rechner", "calculator", [["Preisregeln Bad-Budget", "Axtner Budget Rule"]]),
    ],
  },
];

const scrub = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_");
for (const sb of SIDEBARS) {
  const doc = {
    app: "axtner_web",
    creation: STAMP,
    docstatus: 0,
    doctype: "Sidebar",
    header_icon: sb.header_icon,
    idx: 0,
    items: sb.items,
    modified: STAMP,
    modified_by: "Administrator",
    module: sb.module,
    name: sb.title, // v16: the title is the record name (and must not be another module's name)
    owner: "Administrator",
    standard: 1,
    title: sb.title,
  };
  fs.rmSync(path.join(app, scrub(sb.module), "sidebar"), { recursive: true, force: true });
  const dir = path.join(app, scrub(sb.module), "sidebar", scrub(sb.title));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${scrub(sb.title)}.json`), JSON.stringify(doc, null, 1) + "\n");
}

const dock = {
  app: "axtner_web",
  creation: STAMP,
  docstatus: 0,
  doctype: "Dock",
  idx: 0,
  items: SIDEBARS.map((sb) => ({ added: 0, hidden: 0, icon: sb.header_icon.replace("-duotone", "-soft"), link_to: sb.title, link_type: "Sidebar", title: sb.title })),
  modified: STAMP,
  modified_by: "Administrator",
  name: "axtner_web",
  owner: "Administrator",
  standard: 1,
  user: "",
};
const dockDir = path.join(app, "dock", "axtner_web");
fs.mkdirSync(dockDir, { recursive: true });
fs.writeFileSync(path.join(dockDir, "axtner_web.json"), JSON.stringify(dock, null, 1) + "\n");
console.log(`wrote ${SIDEBARS.length} sidebars (${SIDEBARS.map((s) => s.items.length).join("/")} items) and the dock`);
