# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import re

import frappe
from frappe import _
from frappe.model.document import Document

# needs a size, or the planner cannot lay it
_SIZED = ("Umriss aus dem Foto", "Mehrere Teile", "Ganze Musterfläche", "Sechseck", "Achteck", "Raute", "Fischschuppe")


class AxtnerPlannerMaterial(Document):
	def validate(self):
		self.material_id = (self.material_id or "").strip()
		# "~" separates pattern and joint colour in saved plans
		if self.is_new() and not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,118}", self.material_id):
			frappe.throw(_("Die ID darf nur Kleinbuchstaben, Ziffern und Bindestriche enthalten, z. B. metro-weiss."))
		shape = self.tile_shape or "Rechteck"
		if shape in _SIZED and self.material_type != "paint" and not ((self.tile_width or 0) > 0 and (self.tile_height or 0) > 0):
			frappe.throw(_("Bitte Breite und Höhe in Metern angeben, z. B. 0,3 für 30 cm."))
		if (self.tile_width or 0) > 5 or (self.tile_height or 0) > 5:
			frappe.throw(_("Breite und Höhe sind in Metern anzugeben: 30 cm sind 0,3."))
		if shape == "Mehrere Teile" and not self.parts:
			frappe.throw(_("Bitte mindestens ein Teil in der Tabelle „Teile“ anlegen."))
		if len(self.parts or []) > 60:
			frappe.throw(_("Höchstens 60 Teile je Muster."))
		for p in self.parts or []:
			if not ((p.part_width or 0) > 0 and (p.part_height or 0) > 0):
				frappe.throw(_("Teil {0}: Bitte Breite und Höhe angeben.").format(p.idx))
		before = self.get_doc_before_save()
		# the fit belongs to one photo: a new photo without a new fit (import, API) is worked out on the website
		if shape != "Umriss aus dem Foto" or (before and before.tile_photo != self.tile_photo and before.outline_fit == self.outline_fit):
			self.outline_fit = None
		self._publish_photos()

	def _publish_photos(self):
		"""The website can only show public files."""
		for doc, field in [(self, "tile_photo"), (self, "image"), *[(p, "photo") for p in self.parts or []]]:
			url = doc.get(field)
			if not url or not url.startswith("/private/files/"):
				continue
			name = frappe.db.get_value("File", {"file_url": url, "attached_to_doctype": self.doctype}, "name", order_by="creation desc")
			if not name:
				frappe.throw(_("Das Bild {0} ist nicht öffentlich. Bitte laden Sie es hier noch einmal hoch.").format(url.rsplit("/", 1)[-1]))
			f = frappe.get_doc("File", name)
			f.check_permission("write")
			f.is_private = 0
			f.save()
			doc.set(field, f.file_url)
