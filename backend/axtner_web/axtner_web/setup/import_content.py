"""Import the website's content from axtner_web/seed/*.json.

	bench --site <site> execute axtner_web.setup.import_content.run
	bench --site <site> execute axtner_web.setup.import_content.run --kwargs "{'force': True}"

Each seed file: {"doctype": "...", "key": "<unique field>", "docs": [{...}]} or, for a Single, {"doctype": "...", "single": {...}}.
Existing documents are left alone (editors' changes win) unless force=True.
"""

import json
from pathlib import Path

import frappe

SEED = Path(__file__).resolve().parent.parent / "seed"

# dependencies first (links must exist)
ORDER = [
	"settings",
	"authors",
	"clusters",
	"facts",
	"funding-programs",
	"materials",
	"products",
	"style-packages",
	"templates",
	"budget-rules",
	"service-pages",
	"articles",
	"news",
	"jobs",
	"redirects",
	"snippets",
]
def run(force: bool = False):
	files = {p.stem: p for p in SEED.glob("*.json")}
	names = [n for n in ORDER if n in files] + sorted(n for n in files if n not in ORDER)
	report = {}
	for n in names:
		if n == "products":  # with photos and 3D models: own importer
			from axtner_web.setup.import_products import run as import_products

			c = import_products(force)
			report[n] = (c["neu"] + c["aktualisiert"] + c["ergänzt"], c["unverändert"], c["Fehler"])
			continue
		if n == "materials":  # with photos: own importer
			from axtner_web.setup.import_materials import run as import_materials

			c = import_materials(force)
			report[n] = (c["neu"] + c["ergänzt"], c["unverändert"], c["Fehler"])
			continue
		data = json.loads(files[n].read_text(encoding="utf-8"))
		report[n] = _import(data, force)
		frappe.db.commit()
	for n, (new, skipped, failed) in report.items():
		print(f"{n:20s} neu: {new:4d}  übersprungen: {skipped:4d}  Fehler: {failed:3d}")
	return report


def _import(data: dict, force: bool):
	doctype = data["doctype"]
	if "single" in data:
		doc = frappe.get_single(doctype)
		if doc.get("company_name") and not force:
			return (0, 1, 0)
		doc.update(data["single"])
		doc.flags.ignore_permissions = True
		doc.save()
		return (1, 0, 0)

	key = data["key"]
	new = skipped = failed = 0
	for row in data["docs"]:
		existing = frappe.db.get_value(doctype, {key: row[key]}, "name")
		if existing and not force:
			skipped += 1
			continue
		try:
			if existing:
				doc = frappe.get_doc(doctype, existing)
				for table in [df.fieldname for df in doc.meta.get_table_fields()]:
					doc.set(table, [])
				doc.update(row)
			else:
				doc = frappe.get_doc({"doctype": doctype, **row})
			doc.flags.ignore_permissions = True
			doc.flags.ignore_links = True  # pages may link to pages imported later
			doc.save() if existing else doc.insert()
			frappe.db.commit()
			new += 1
		except Exception as e:
			frappe.db.rollback()
			failed += 1
			print(f"FEHLER {doctype} {row.get(key)}: {e}")
			frappe.log_error(title=f"Import {doctype} {row.get(key)}", message=frappe.get_traceback())
	return (new, skipped, failed)
