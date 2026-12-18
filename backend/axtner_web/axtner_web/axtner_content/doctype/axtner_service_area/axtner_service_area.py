# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import re

import frappe
from frappe import _
from frappe.model.document import Document


class AxtnerServiceArea(Document):
	def validate(self):
		self.plz = (self.plz or "").strip()
		if not re.fullmatch(r"\d{5}", self.plz):
			frappe.throw(_("Die PLZ hat 5 Ziffern. Bitte prüfen Sie Ihre Eingabe."))
