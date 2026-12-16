"""News and Ratgeber articles from the import: JSON blocks → editable text / sections (same content on the website)."""

import json

import frappe

from axtner_web.content_blocks import nodes_to_html, nodes_to_sections


def _nodes(rows):
	return [json.loads(r.data) if isinstance(r.data, str) else r.data for r in rows]


def execute():
	for name in frappe.get_all("Axtner News Article", pluck="name"):
		doc = frappe.get_doc("Axtner News Article", name)
		if doc.body and not (doc.content or "").strip():
			doc.content = nodes_to_html(_nodes(doc.body))
			doc.set("body", [])
			doc.flags.ignore_validate = True
			doc.flags.ignore_permissions = True
			doc.save()
	for name in frappe.get_all("Axtner Ratgeber Article", pluck="name"):
		doc = frappe.get_doc("Axtner Ratgeber Article", name)
		if doc.body and not doc.sections:
			for row in nodes_to_sections(_nodes(doc.body)):
				doc.append("sections", row)
			doc.set("body", [])
			doc.flags.ignore_validate = True
			doc.flags.ignore_permissions = True
			doc.save()
