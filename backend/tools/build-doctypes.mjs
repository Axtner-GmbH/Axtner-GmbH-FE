/**
 * Writes the DocType JSON + controller files of the Frappe app from ./doctypes.mjs.
 *   node backend/tools/build-doctypes.mjs
 * Controllers that contain business logic live in ./controllers/<doctype_scrub>.py and are copied over.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APP, childTables, doctypes } from "./doctypes.mjs";
import { formsConfig } from "./forms.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, "..", APP, APP);
const scrub = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const className = (s) => s.replace(/[^A-Za-z0-9]+/g, "");
const MODIFIED = "2026-12-15 14:00:00.000000";

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function docJson(dt, istable) {
  const fields = dt.fields.map((fl) => {
    const out = { fieldname: fl.fieldname, fieldtype: fl.fieldtype };
    for (const [k, v] of Object.entries(fl)) if (!["fieldname", "fieldtype"].includes(k)) out[k] = v;
    return out;
  });
  return {
    actions: [],
    allow_rename: istable ? 0 : 1,
    autoname: dt.autoname ?? (istable ? "hash" : "hash"),
    creation: MODIFIED,
    description: dt.description ?? "",
    doctype: "DocType",
    editable_grid: 1,
    engine: "InnoDB",
    field_order: fields.map((x) => x.fieldname),
    fields,
    index_web_pages_for_search: 0,
    istable: istable ? 1 : 0,
    issingle: dt.issingle ?? 0,
    links: [],
    modified: MODIFIED,
    modified_by: "Administrator",
    module: dt.module,
    name: dt.name,
    naming_rule: dt.autoname?.startsWith("field:") ? "By fieldname" : dt.autoname?.startsWith("format:") ? "Expression" : dt.autoname?.includes(".#") ? "Expression (old style)" : "Random",
    owner: "Administrator",
    permissions: istable ? [] : dt.permissions,
    row_format: "Dynamic",
    search_fields: dt.search_fields,
    sort_field: dt.sort_field ?? "modified",
    sort_order: "DESC",
    states: [],
    title_field: dt.title_field,
    ...(dt.image_field ? { image_field: dt.image_field } : {}),
    ...(dt.make_attachments_public ? { make_attachments_public: 1 } : {}),
    track_changes: dt.track_changes ?? 0,
    quick_entry: 0,
  };
}

const modules = new Set();
for (const [list, istable] of [
  [childTables, true],
  [doctypes, false],
]) {
  for (const dt of list) {
    modules.add(dt.module);
    const mod = scrub(dt.module);
    const s = scrub(dt.name);
    const dir = join(appRoot, mod, "doctype", s);
    write(join(dir, "__init__.py"), "");
    write(join(dir, `${s}.json`), JSON.stringify(docJson(dt, istable), null, 1) + "\n");
    const custom = join(here, "controllers", `${s}.py`);
    const controller = existsSync(custom)
      ? readFileSync(custom, "utf8")
      : dt.base
        ? `# Copyright (c) 2026, Axtner GmbH and contributors\n# For license information, please see license.txt\n\nfrom axtner_web.leads import ${dt.base}\n\n\nclass ${className(dt.name)}(${dt.base}):\n\tpass\n`
        : `# Copyright (c) 2026, Axtner GmbH and contributors\n# For license information, please see license.txt\n\nfrom frappe.model.document import Document\n\n\nclass ${className(dt.name)}(Document):\n\tpass\n`;
    write(join(dir, `${s}.py`), controller);
  }
}
write(join(appRoot, "forms.json"), JSON.stringify(formsConfig, null, 1) + "\n");
for (const m of modules) {
  write(join(appRoot, scrub(m), "__init__.py"), "");
  write(join(appRoot, scrub(m), "doctype", "__init__.py"), "");
}
write(join(appRoot, "modules.txt"), [...modules].join("\n") + "\n");
console.log(`wrote ${childTables.length + doctypes.length} DocTypes in ${modules.size} modules`);
