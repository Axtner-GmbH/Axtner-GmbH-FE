# Copyright (c) 2026, Axtner GmbH and contributors
# For license information, please see license.txt

import json

import frappe
from frappe.model.document import Document


def _area(points):
	a = 0.0
	for i, (x1, y1) in enumerate(points):
		x2, y2 = points[(i + 1) % len(points)]
		a += x1 * y2 - x2 * y1
	return abs(a) / 2 / 1_000_000  # mm² -> m²


class AxtnerRoomPlan(Document):
	def validate(self):
		plan = self.plan_json
		if isinstance(plan, str):
			plan = json.loads(plan or "{}")
		self.schema_version = plan.get("schemaVersion")
		self.plan_name = self.plan_name or plan.get("name")
		self.mode = self.mode or plan.get("mode")
		self.set("rooms", [])
		total = 0.0
		for r in plan.get("rooms", []):
			area = round(_area(r.get("points", [])), 2)
			total += area
			self.append("rooms", {"room_name": r.get("name"), "room_type": r.get("type"), "area_m2": area})
		self.total_area = round(total, 2)
		if not self.share_token:
			self.share_token = frappe.generate_hash(length=24)
