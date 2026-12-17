# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import json
import re

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import today

from axtner_web.content_blocks import news_nodes, nodes_to_html, slugify


class AxtnerNewsArticle(Document):
	def validate(self):
		# content from the import (JSON blocks) becomes editable text once
		if not (self.content or "").strip() and self.body:
			self.content = nodes_to_html([json.loads(r.data) if isinstance(r.data, str) else r.data for r in self.body])
		if (self.content or "").strip() and self.body:
			self.set("body", [])

		self.title = (self.title or "").strip()
		# a valid address stays as it is: old posts have "_" in it (news/vigour_smart) and must keep their URL
		if not re.fullmatch(r"[a-z0-9_-]{1,90}", self.slug or ""):
			self.slug = slugify(self.slug or self.title, 90)
		if not self.slug:
			frappe.throw(_("Bitte geben Sie einen Titel ein."))
		if frappe.db.exists(self.doctype, {"slug": self.slug, "name": ("!=", self.name)}):
			frappe.throw(_("Die Adresse /news/{0} ist schon vergeben. Bitte ändern Sie das Feld „Adresse“.").format(self.slug))

		if self.published:
			self._check_publishable()

	def _check_publishable(self):
		"""What the website needs; everything else is a hint."""
		missing = []
		if not (self.cover or self.cover_src):
			missing.append(_("ein Titelbild"))
		if not (self.cover_alt or "").strip():
			missing.append(_("die Bildbeschreibung (Alt-Text)"))
		if not (self.excerpt or "").strip():
			missing.append(_("der Anreißer"))
		if not news_nodes(self.content):
			missing.append(_("der Text"))
		if missing:
			frappe.throw(_("Zum Veröffentlichen fehlt noch: {0}.").format(", ".join(missing)), title=_("Noch nicht vollständig"))
		self.published_on = self.published_on or today()

		hints = []
		seo_title = self.seo_title or self.title
		if len(seo_title) > 60:
			hints.append(_("Der Titel ist {0} Zeichen lang; Google zeigt etwa 55–60. Tragen Sie unter „Google“ einen kürzeren Titel ein.").format(len(seo_title)))
		desc = (self.description or self.excerpt or "").strip()
		if not 120 <= len(desc) <= 165:
			hints.append(_("Die Beschreibung bei Google hat {0} Zeichen; ideal sind 120–165.").format(len(desc)))
		if hints:
			frappe.msgprint("<br>".join(hints), title=_("Hinweise für Google"), indicator="orange")
