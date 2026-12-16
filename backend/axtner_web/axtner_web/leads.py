"""Shared behaviour of every form DocType (Kontaktanfrage, Heizungsanfrage, Bewerbung, …)."""

import json
from functools import cache
from pathlib import Path

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import now_datetime

from axtner_web.utils import is_outside_service_area


@cache
def forms_config() -> dict:
	"""forms.json: source → {doctype, label, icon, pipeline, fields}"""
	return json.loads((Path(__file__).parent / "forms.json").read_text(encoding="utf-8"))


def pipeline_of(doctype: str) -> dict:
	"""{stages, won, lost} of a form DocType"""
	for form in forms_config().values():
		if form["doctype"] == doctype:
			return form["pipeline"]
	return {"stages": ["Neu"], "won": None, "lost": None}


def form_of(doctype: str) -> dict | None:
	return next((f for f in forms_config().values() if f["doctype"] == doctype), None)


class AxtnerLead(Document):
	def validate(self):
		if not self.datenschutz:
			frappe.throw(_("Ohne Zustimmung zur Datenschutzerklärung kann die Anfrage nicht gespeichert werden."))
		if not self.consent_timestamp:
			self.consent_timestamp = now_datetime()
		if self.meta.has_field("outside_service_area") and self.get("plz"):
			self.plz = self.plz.strip()
			self.outside_service_area = 1 if is_outside_service_area(self.plz) else 0
		name = " ".join(x for x in [self.get("vorname"), self.get("nachname")] if x) or self.get("full_name") or self.get("email") or self.get("kontakt")
		topic = self.get("thema") or self.get("betreff") or self.get("bewerbung_als")
		self.lead_title = f"{name} – {topic}" if topic else name
		self._track_status()

	def _track_status(self):
		pipe = pipeline_of(self.doctype)
		stages = pipe["stages"]
		if not self.status or self.status not in stages:
			self.status = stages[0]
		if not (self.is_new() or self.has_value_changed("status")):
			return
		now = now_datetime()
		self.append("status_log", {"status": self.status, "changed_on": now, "changed_by": frappe.session.user})
		if self.status != stages[0] and not self.first_response_on:
			self.first_response_on = now
		if self.status in (pipe["won"], pipe["lost"]):
			self.closed_on = self.closed_on or now
		else:
			self.closed_on = None
		if pipe["lost"] and self.status == pipe["lost"] and self.meta.has_field("lost_reason") and not (self.lost_reason or "").strip():
			frappe.throw(_("Bitte geben Sie kurz den Grund an (Feld „Grund“), damit die Auswertung stimmt."))

	def after_insert(self):
		from axtner_web.utils import notify_new_lead

		notify_new_lead(self)


def boot_session(bootinfo):
	"""Stages of every form for the Desk (form header, list colours, overview)."""
	bootinfo.axtner_forms = {f["doctype"]: {"label": f["label"], "icon": f["icon"], "pipeline": f["pipeline"]} for f in forms_config().values()}
	bootinfo.axtner_website = frappe.db.get_single_value("Axtner Website Settings", "website_url") or ""
	bootinfo.axtner_viewer3d = (frappe.get_hooks("viewer3d_version", app_name="axtner_web") or ["0"])[-1]
