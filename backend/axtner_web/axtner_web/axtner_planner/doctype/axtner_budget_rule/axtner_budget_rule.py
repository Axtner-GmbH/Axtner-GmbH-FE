# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document


class AxtnerBudgetRule(Document):
	def validate(self):
		if (self.price_max or 0) < (self.price_min or 0):
			frappe.throw(_("„Bis“ muss größer oder gleich „Von“ sein."))
		self.rule_label = " / ".join(x for x in [self.calculator, self.size, self.standard, self.scope] if x)
