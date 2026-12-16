"""Import the product catalogue with its photos and 3D models from seed/products.json and seed/files/produkte/.

	bench --site <site> execute axtner_web.setup.import_products.run
	bench --site <site> execute axtner_web.setup.import_products.run --kwargs "{'force': True}"

New products are created with all files uploaded (public Frappe files, attached to the product).
A product nobody has edited since the last import is updated completely. A product someone edited in Desk keeps
every value; only empty fields (main photo, gallery, 3D model, new product data) are filled. force=True overwrites.
"""

import json
from pathlib import Path

import frappe
from frappe.utils import get_datetime

SEED = Path(__file__).resolve().parent.parent / "seed"
FILES = SEED / "files" / "produkte"
DT = "Axtner Product"


def run(force: bool = False):
	data = json.loads((SEED / "products.json").read_text(encoding="utf-8"))
	counts = {"neu": 0, "aktualisiert": 0, "ergänzt": 0, "unverändert": 0, "Fehler": 0}
	for row in data["docs"]:
		files = row.pop("_files", None) or {}
		try:
			counts[_one(row, files, force)] += 1
			frappe.db.commit()
		except Exception as e:
			frappe.db.rollback()
			counts["Fehler"] += 1
			print(f"FEHLER {row.get('slug')}: {e}")
			frappe.log_error(title=f"Produktimport {row.get('slug')}", message=frappe.get_traceback())
	print(", ".join(f"{k}: {v}" for k, v in counts.items()))
	return counts


def _one(row: dict, files: dict, force: bool) -> str:
	name = frappe.db.get_value(DT, {"slug": row["slug"]}, "name")
	if not name:
		doc = frappe.get_doc({"doctype": DT, **row})
		_insert(doc)
		_attach_all(doc, files)
		_save(doc)
		return "neu"

	doc = frappe.get_doc(DT, name)
	untouched = (get_datetime(doc.modified) - get_datetime(doc.creation)).total_seconds() < 120
	if force or untouched:
		for table in ("variants", "gallery"):
			doc.set(table, [])
		doc.update(row)
		for field in ("image", "glb"):
			doc.set(field, None)
		_attach_all(doc, files)
		_save(doc)
		# keep "nobody edited it" true, so the next import may update it again
		frappe.db.set_value(DT, doc.name, "modified", doc.creation, update_modified=False)
		return "aktualisiert"

	changed = False
	for field, value in row.items():
		if isinstance(value, list) or value in (None, "", 0):
			continue
		if not doc.get(field):
			doc.set(field, value)
			changed = True
	if not doc.variants and row.get("variants"):
		doc.set("variants", row["variants"])
		changed = True
	changed = _attach_all(doc, files) or changed
	if changed:
		_save(doc)
		return "ergänzt"
	return "unverändert"


def _attach_all(doc, files: dict) -> bool:
	"""Upload the main photo, the 3D model and the gallery where the product has none yet."""
	changed = False
	if files.get("image") and not doc.image:
		doc.image = _upload(doc, files["image"], "image")
		changed = True
	if files.get("glb") and not doc.glb:
		doc.glb = _upload(doc, files["glb"], "glb")
		changed = True
	if files.get("gallery") and not doc.gallery:
		for g in files["gallery"]:
			doc.append("gallery", {"image": _upload(doc, g["file"]), "alt": g.get("alt") or ""})
		changed = True
	return changed


def _upload(doc, filename: str, field: str | None = None) -> str:
	path = FILES / filename
	f = frappe.get_doc(
		{
			"doctype": "File",
			"file_name": filename,
			"attached_to_doctype": DT,
			"attached_to_name": doc.name,
			"attached_to_field": field,
			"is_private": 0,
			"content": path.read_bytes(),
		}
	)
	f.flags.ignore_permissions = True
	f.insert()
	return f.file_url


def _insert(doc):
	doc.flags.ignore_permissions = True
	doc.flags.ignore_links = True
	doc.insert()


def _save(doc):
	doc.flags.ignore_permissions = True
	doc.flags.ignore_links = True
	doc.save()
