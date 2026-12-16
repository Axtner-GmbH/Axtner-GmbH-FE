# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import date_diff, getdate, today


class AxtnerFundingProgram(Document):
	def validate(self):
		if self.valid_from and self.valid_to and getdate(self.valid_to) < getdate(self.valid_from):
			frappe.throw(_("„Gültig bis“ liegt vor „Gültig ab“."))
		if not self.last_verified:
			frappe.msgprint(_("Dieses Programm wurde noch nicht gegen die offizielle Quelle geprüft."), indicator="orange", alert=True)
		elif date_diff(today(), self.last_verified) > 90:
			frappe.msgprint(
				_("Die letzte Prüfung ist älter als 90 Tage. Bitte Sätze und Bedingungen bei {0} prüfen.").format(self.source_url),
				indicator="orange",
				alert=True,
			)
