# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import json
import re

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import today

from axtner_web.content_blocks import nodes_to_sections, sections_to_nodes, slugify

SLUG = re.compile(r"^[a-z0-9-]+(/[a-z0-9-]+)*$")


class AxtnerRatgeberArticle(Document):
	def validate(self):
		# content from the import (JSON blocks) becomes editable sections once
		if not self.sections and self.body:
			for row in nodes_to_sections([json.loads(r.data) if isinstance(r.data, str) else r.data for r in self.body]):
				self.append("sections", row)
		if self.sections and self.body:
			self.set("body", [])

		if self.cluster:
			self.cluster_key = self.cluster
		elif not self.cluster_key and self.kind in ("funding", "hub"):
			self.cluster_key = "foerderung"
		if self.kind in ("cluster", "pillar") and not self.cluster:
			frappe.throw(_("Bitte wählen Sie ein Thema."))

		if not self.slug:
			base = "foerderung" if self.kind == "funding" else f"ratgeber/{self.cluster_key}"
			self.slug = base if self.kind == "pillar" else f"{base}/{slugify(self.nav_label or self.h1, 60)}"
		self.slug = self.slug.strip().strip("/").lower()
		if not SLUG.match(self.slug):
			frappe.throw(_("Die Adresse darf nur Kleinbuchstaben, Ziffern, - und / enthalten (z. B. ratgeber/bad/kleines-bad)."))
		if frappe.db.exists(self.doctype, {"slug": self.slug, "name": ("!=", self.name)}):
			frappe.throw(_("Die Adresse /{0} ist schon vergeben. Bitte ändern Sie das Feld „Adresse“.").format(self.slug))

		self.title = (self.title or "").strip()
		self.description = (self.description or "").strip()
		if self.published:
			self._check_publishable()

	def _check_publishable(self):
		"""The same rules the website checks (src/lib/data/content-schema.ts), in plain words."""
		missing = []
		if not 30 <= len(self.title) <= 65:
			missing.append(_("„Titel bei Google“ muss 30–65 Zeichen haben (jetzt {0})").format(len(self.title)))
		if not 120 <= len(self.description) <= 165:
			missing.append(_("„Beschreibung bei Google“ muss 120–165 Zeichen haben (jetzt {0})").format(len(self.description)))
		if not self.author or not self.reviewer:
			missing.append(_("Autor und „Fachlich geprüft von“ eintragen"))
		if not (self.image or self.image_name):
			missing.append(_("ein Titelbild hochladen"))
		if not (self.image_alt or "").strip():
			missing.append(_("die Bildbeschreibung (Alt-Text) eintragen"))
		if len(sections_to_nodes(self.sections)) < 3:
			missing.append(_("mindestens drei Abschnitte Inhalt"))
		for s in self.sources:
			if not (s.url or "").startswith(("http://", "https://")):
				missing.append(_("Quelle „{0}“: die URL muss mit https:// beginnen").format(s.title))
		if missing:
			frappe.throw("<ul>" + "".join(f"<li>{m}</li>" for m in missing) + "</ul>", title=_("Zum Veröffentlichen fehlt noch"))
		self.published_on = self.published_on or today()
		if not self.updated_on or (not self.is_new() and self._content_changed()):
			self.updated_on = today()
		for s in self.sources:
			s.accessed_on = s.accessed_on or today()

	def _content_changed(self):
		before = self.get_doc_before_save()
		if not before or not before.sections:  # first conversion from the import is no editorial change
			return False
		return sections_to_nodes(before.sections) != sections_to_nodes(self.sections) or before.lead != self.lead
