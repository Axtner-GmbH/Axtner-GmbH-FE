"""Import the planner's floor and wall coverings with their photos from seed/materials.json and seed/files/materialien/.

	bench --site <site> execute axtner_web.setup.import_materials.run
	bench --site <site> execute axtner_web.setup.import_materials.run --kwargs "{'force': True}"

New materials are created. Existing ones keep every value set in Desk; only empty fields and missing photos are filled.
Shape, size and patterns belong together: they are filled only while nobody has chosen a photo, a pattern or parts.
force=True overwrites the fields of the seed file.
"""

import json
from pathlib import Path

import frappe

SEED = Path(__file__).resolve().parent.parent / "seed"
FILES = SEED / "files" / "materialien"
DT = "Axtner Planner Material"


def run(force: bool = False):
	data = json.loads((SEED / "materials.json").read_text(encoding="utf-8"))
	counts = {"neu": 0, "ergänzt": 0, "unverändert": 0, "Fehler": 0}
	for row in data["docs"]:
		files = row.pop("_files", None) or {}
		try:
			counts[_one(row, files, force)] += 1
			frappe.db.commit()
		except Exception as e:
			frappe.db.rollback()
			counts["Fehler"] += 1
			print(f"FEHLER {row.get('material_id')}: {e}")
			frappe.log_error(title=f"Materialimport {row.get('material_id')}", message=frappe.get_traceback())
	print(", ".join(f"{k}: {v}" for k, v in counts.items()))
	return counts


def _laying(row):
	return {k: v for k, v in row.items() if k.startswith("pattern_") or k in ("default_pattern", "tile_shape", "tile_width", "tile_height", "joint_mm")}


def _one(row: dict, files: dict, force: bool) -> str:
	name = frappe.db.get_value(DT, {"material_id": row["material_id"]}, "name")
	doc = frappe.get_doc(DT, name) if name else frappe.get_doc({"doctype": DT, **{k: v for k, v in row.items() if k != "tile_shape"}})
	if not name:
		# the shape may need its photo: create first, attach, then set it
		_save(doc, new=True)
		doc.tile_shape = row.get("tile_shape")
		_attach(doc, files)
		_save(doc)
		return "neu"

	before = json.dumps(doc.as_dict(convert_dates_to_str=True), sort_keys=True, default=str)
	laying = _laying(row)
	untouched = not doc.tile_photo and not doc.parts and not any(doc.get(f.fieldname) for f in doc.meta.fields if f.fieldname.startswith("pattern_"))
	if force:
		doc.update(row)
	else:
		for field, value in row.items():
			if field not in laying and field != "show_in_planner" and value not in (None, "", 0) and not doc.get(field):
				doc.set(field, value)
		if untouched:
			# a size from Desk stays; only the photographed sheets get their measured size (they had 0.3 x 0.3 as a stand-in)
			sheet = row.get("tile_shape") == "Ganze Musterfläche" and abs((doc.tile_width or 0) - 0.3) < 1e-6 and abs((doc.tile_height or 0) - 0.3) < 1e-6
			doc.update({k: v for k, v in laying.items() if sheet or k not in ("tile_width", "tile_height") or not doc.get(k)})
	_attach(doc, files)
	if json.dumps(doc.as_dict(convert_dates_to_str=True), sort_keys=True, default=str) == before:
		return "unverändert"
	_save(doc)
	return "ergänzt"


def _attach(doc, files: dict):
	for field, filename in files.items():
		if not filename or doc.get(field):
			continue
		f = frappe.get_doc(
			{
				"doctype": "File",
				"file_name": filename,
				"attached_to_doctype": DT,
				"attached_to_name": doc.name,
				"attached_to_field": field,
				"is_private": 0,
				"content": (FILES / filename).read_bytes(),
			}
		)
		f.flags.ignore_permissions = True
		f.insert()
		doc.set(field, f.file_url)


def _save(doc, new: bool = False):
	doc.flags.ignore_permissions = True
	doc.insert() if new else doc.save()
