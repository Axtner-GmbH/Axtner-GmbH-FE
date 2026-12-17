import frappe
from frappe import _


def is_outside_service_area(plz: str) -> bool:
	"""True when service-area PLZ are maintained and this PLZ is not among them. Without a list nothing is flagged."""
	active = frappe.get_all("Axtner Service Area", filters={"active": 1}, pluck="plz")
	if not active:
		return False
	return (plz or "").strip() not in set(active)


def notify_new_lead(doc):
	"""E-mail the office about a new lead or application (address in Axtner Website Settings)."""
	to = frappe.db.get_single_value("Axtner Website Settings", "lead_notification_email")
	if not to:
		return
	link = frappe.utils.get_url_to_form(doc.doctype, doc.name)
	subject = _("Neue Anfrage: {0}").format(doc.get("lead_title") or doc.name)
	if doc.doctype == "Axtner Job Application":
		subject = _("Neue Bewerbung: {0}").format(doc.bewerbung_als)
	frappe.sendmail(recipients=[to], subject=subject, message=_("Zur Anfrage: {0}").format(f'<a href="{link}">{doc.name}</a>'), now=False)


# Cache tags of the website (src/lib/data/index.ts) per DocType; "{slug}" adds the tag of the single page.
_TAGS = {
	"Axtner Service Page": ["pages", "page:{slug}"],
	"Axtner Ratgeber Article": ["articles", "article:{slug}"],
	"Axtner Topic Cluster": ["articles"],
	"Axtner Author": ["articles"],
	"Axtner Glossary Term": ["articles"],
	"Axtner News Article": ["news", "news:{slug}"],
	"Axtner Funding Program": ["funding", "articles"],
	"Axtner Fact": ["facts", "articles", "pages"],
	"Axtner Job Opening": ["jobs", "job:{slug}"],
	"Axtner Product": ["products", "product:{slug}"],
	"Axtner Planner Material": ["planner"],
	"Axtner Style Package": ["planner"],
	"Axtner Website Settings": ["settings"],
}


def revalidate_tags(doc) -> list[str]:
	slug = (doc.get("slug") or "").strip("/")
	tags = []
	for t in _TAGS.get(doc.doctype, ["pages"]):
		if "{slug}" in t:
			if slug:
				tags.append(t.format(slug=slug))
		else:
			tags.append(t)
	before = doc.get_doc_before_save() if hasattr(doc, "get_doc_before_save") else None
	old = (before.get("slug") or "").strip("/") if before else ""
	if old and old != slug:  # renamed: the old address must disappear too
		tags += [t.format(slug=old) for t in _TAGS.get(doc.doctype, []) if "{slug}" in t]
	return tags


def revalidate(doc, method=None):
	"""Ask the Next.js site to refresh cached pages (runs after commit, never blocks saving)."""
	settings = frappe.get_cached_doc("Axtner Website Settings")
	if not settings.revalidate_url:
		return
	frappe.enqueue("axtner_web.utils._post_revalidate", tags=revalidate_tags(doc), enqueue_after_commit=True, queue="short")


def _post_revalidate(tags: list[str]):
	import requests

	settings = frappe.get_doc("Axtner Website Settings")
	try:
		r = requests.post(
			settings.revalidate_url,
			json={"tags": tags},
			headers={"x-revalidate-secret": settings.get_password("revalidate_secret", raise_exception=False) or ""},
			timeout=5,
		)
		r.raise_for_status()
	except Exception:
		frappe.log_error(title="Axtner: Website-Aktualisierung fehlgeschlagen", message=f"Tags: {tags}\n{frappe.get_traceback()}")
