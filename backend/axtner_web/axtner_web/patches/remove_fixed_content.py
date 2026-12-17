import frappe

# Content that is part of the website since 2026-12-17 (src/content) and is no longer read from Frappe
UNUSED = [
	"Axtner Service Page",
	"Axtner Content Snippet",
	"Axtner Fact",
	"Axtner Funding Program",
	"Axtner Redirect",
	"Axtner Location",
	"Axtner Planner Template",
	"Axtner Budget Rule",
]


def execute():
	"""Remove the DocTypes. Frappe keeps their database tables (tabAxtner …) until `bench trim-database` is run."""
	for dt in UNUSED:
		frappe.delete_doc("DocType", dt, ignore_missing=True, force=True, ignore_permissions=True)
