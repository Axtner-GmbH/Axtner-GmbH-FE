"""API for the Next.js website (called server-side only, never by browsers).

Read:   /api/method/axtner_web.api.get_page?slug=leistungen/bad/badmodernisierung
Write:  /api/method/axtner_web.api.submit_lead  (POST, JSON body)

Every endpoint belongs to one module and needs that module's API token (api_access.py): Inhalte, Ratgeber,
News, Planer, Anfragen. Guests have no access. Only published content is returned; form endpoints check the
honeypot and require consent, exactly like the website's own validation.
"""

import json
import re
import secrets
from pathlib import Path

import frappe
from frappe import _

from axtner_web.api_access import module_api
from axtner_web.content_blocks import news_nodes, sections_to_nodes


def _json(v):
	if isinstance(v, str):
		try:
			return json.loads(v)
		except ValueError:
			return v
	return v


def _blocks(rows):
	return [_json(r.data) for r in rows]


def _published(doctype, slug):
	name = frappe.db.get_value(doctype, {"slug": slug, "published": 1}, "name")
	if not name:
		raise frappe.DoesNotExistError(_("Nicht gefunden"))
	return frappe.get_doc(doctype, name)


def _clean(doc):
	d = doc.as_dict(no_default_fields=True, convert_dates_to_str=True)
	for k in ("doctype", "name", "owner", "modified_by", "docstatus", "idx"):
		d.pop(k, None)
	return d


# ───────── content ─────────
@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_settings():
	d = _clean(frappe.get_single("Axtner Website Settings"))
	d.pop("revalidate_secret", None)
	for k in ("main_navigation", "legal_navigation"):
		d[k] = _json(d.get(k))
	return d


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_page(slug: str):
	doc = _published("Axtner Service Page", slug)
	d = _clean(doc)
	d["blocks"] = _blocks(doc.blocks)
	d["answer_facts"] = _json(doc.answer_facts)
	return d


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_paths():
	"""Every published address of the dynamic routes (the website answers unknown ones with a real 404)."""
	published = {"published": 1}
	paths = [f"/{s}" for s in frappe.get_all("Axtner Service Page", filters=published, pluck="slug")]
	paths += [f"/{s}" for s in frappe.get_all("Axtner Ratgeber Article", filters=published, pluck="slug")]
	paths += [f"/news/{s}" for s in frappe.get_all("Axtner News Article", filters=published, pluck="slug")]
	paths += [f"/{s}" for s in frappe.get_all("Axtner Job Opening", filters=published, pluck="slug")]
	paths += [f"/produkte/{s}" for s in frappe.get_all("Axtner Product", filters={"show_on_website": 1, "hidden": 0}, pluck="slug")]
	return sorted({p.rstrip("/") for p in paths if p and p != "/"})


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_page_slugs():
	return frappe.get_all("Axtner Service Page", filters={"published": 1, "noindex": 0}, pluck="slug", order_by="slug asc")


@frappe.whitelist(methods=["GET"])
@module_api("ratgeber")
def get_article(slug: str):
	doc = _published("Axtner Ratgeber Article", slug)
	d = _clean(doc)
	d["body"] = sections_to_nodes(doc.sections) if doc.sections else _blocks(doc.body)
	d.pop("sections", None)
	return d


@frappe.whitelist(methods=["GET"])
@module_api("ratgeber")
def get_articles(cluster: str | None = None):
	filters = {"published": 1}
	if cluster:
		filters["cluster_key"] = cluster
	return frappe.get_all(
		"Axtner Ratgeber Article",
		filters=filters,
		fields=["slug", "kind", "cluster_key", "title", "h1", "nav_label", "eyebrow", "description", "lead", "author", "reviewer", "published_on", "updated_on", "haeufig", "image", "image_name", "image_alt"],
		order_by="slug asc",
	)


@frappe.whitelist(methods=["GET"])
@module_api("news")
def get_news(page: int = 1, page_size: int = 12):
	page, page_size = max(1, int(page)), min(50, max(1, int(page_size)))
	rows = frappe.get_all(
		"Axtner News Article",
		filters={"published": 1},
		fields=["slug", "title", "card_title", "excerpt", "published_on", "category", "brand", "cover", "cover_src", "cover_alt"],
		order_by="published_on desc",
		start=(page - 1) * page_size,
		page_length=page_size,
	)
	return {"items": rows, "total": frappe.db.count("Axtner News Article", {"published": 1})}


@frappe.whitelist(methods=["GET"])
@module_api("news")
def get_news_article(slug: str):
	doc = _published("Axtner News Article", slug)
	d = _clean(doc)
	d["body"] = news_nodes(doc.content) if (doc.content or "").strip() else _blocks(doc.body)
	d.pop("content", None)
	d["h1"] = doc.h1 or doc.title
	d["card_title"] = doc.card_title or doc.title
	d["description"] = doc.description or doc.excerpt
	return d


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_jobs():
	docs = frappe.get_all("Axtner Job Opening", filters={"published": 1}, pluck="name", order_by="date_posted desc")
	return [_clean(frappe.get_doc("Axtner Job Opening", n)) for n in docs]


@frappe.whitelist(methods=["GET"])
@module_api("ratgeber")
def get_glossary():
	return frappe.get_all("Axtner Glossary Term", fields=["term", "slug", "short_definition", "own_page"], order_by="term asc")


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_funding(topic: str | None = None):
	filters = {"topic": topic} if topic else {}
	return frappe.get_all("Axtner Funding Program", filters=filters, fields=["*"], order_by="provider asc, program_name asc")


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_facts():
	rows = frappe.get_all("Axtner Fact", fields=["fact_id", "label", "value", "stand", "verified", "source_title", "source_url", "note"])
	return {r.pop("fact_id"): r for r in rows}


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_redirects():
	return frappe.get_all("Axtner Redirect", fields=["from_path", "to_path", "code"])


@frappe.whitelist(methods=["GET"])
@module_api("inhalte")
def get_snippet(key: str):
	return _json(frappe.db.get_value("Axtner Content Snippet", key, "data"))


@frappe.whitelist(methods=["GET"])
@module_api("ratgeber")
def get_authors():
	return frappe.get_all("Axtner Author", fields=["author_id", "author_name", "author_type", "role", "qualification", "bio", "confirmed"])


@frappe.whitelist(methods=["GET"])
@module_api("ratgeber")
def get_clusters():
	return frappe.get_all("Axtner Topic Cluster", fields=["cluster_id", "cluster_name", "pillar", "service", "tone", "description"])


# ───────── catalogue + planner ─────────
def _product(doc):
	d = _clean(doc)
	d["room_types"] = [x.strip() for x in (doc.room_types or "").split(",") if x.strip()]
	d["styles"] = [x.strip() for x in (doc.styles or "").split(",") if x.strip()]
	d["features"] = [x.strip() for x in (doc.features or "").splitlines() if x.strip()]
	d["gallery"] = [{"image": r.image, "alt": r.alt or ""} for r in doc.gallery if r.image]
	d.pop("preview_html", None)
	return d


@frappe.whitelist(methods=["GET"])
@module_api("planer")
def get_products(category: str | None = None, brand: str | None = None):
	filters = {"show_on_website": 1}
	if category:
		filters["category"] = category
	if brand:
		filters["brand"] = brand
	return [_product(frappe.get_doc("Axtner Product", n)) for n in frappe.get_all("Axtner Product", filters=filters, pluck="name")]


@frappe.whitelist(methods=["GET"])
@module_api("planer")
def get_product(slug: str):
	if not frappe.db.exists("Axtner Product", {"slug": slug, "show_on_website": 1}):
		raise frappe.DoesNotExistError(_("Nicht gefunden"))
	return _product(frappe.get_doc("Axtner Product", slug))


@frappe.whitelist(methods=["GET"])
@module_api("planer")
def get_planner_catalog():
	return {
		"products": get_products(),
		"materials": [_clean(frappe.get_doc("Axtner Planner Material", n)) for n in frappe.get_all("Axtner Planner Material", order_by="sort_order asc, creation asc", pluck="name")],
		"stylePackages": [_clean(frappe.get_doc("Axtner Style Package", n)) for n in frappe.get_all("Axtner Style Package", pluck="name")],
		"templates": frappe.get_all("Axtner Planner Template", fields=["template_id", "template_name", "mode", "area", "description", "plan_json"]),
	}


@frappe.whitelist(methods=["GET"])
@module_api("planer")
def get_budget_rules(calculator: str = "bad-budget"):
	return frappe.get_all("Axtner Budget Rule", filters={"calculator": calculator}, fields=["size", "standard", "scope", "price_min", "price_max", "stand"])


def _plan_code():
	alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no 0/O/1/I
	while True:
		code = "".join(secrets.choice(alphabet) for _ in range(6))
		if not frappe.db.exists("Axtner Room Plan", code):
			return code


@frappe.whitelist(methods=["POST"])
@module_api("planer")
def save_plan(plan_json, code: str | None = None, token: str | None = None):
	"""Create a plan (no code) or update one by its code. Only the website server (planner token) can call this."""
	plan = _json(plan_json)
	if not isinstance(plan, dict) or "rooms" not in plan:
		frappe.throw(_("Die Planung ist ungültig."))
	if len(json.dumps(plan)) > 2_000_000:
		frappe.throw(_("Die Planung ist zu groß."))
	code = (code or "").strip().upper()
	if code and not re.fullmatch(r"[A-Z0-9]{6}", code):
		frappe.throw(_("Ungültiger Code."))
	if code and frappe.db.exists("Axtner Room Plan", code):
		doc = frappe.get_doc("Axtner Room Plan", code)
		doc.plan_json = json.dumps(plan)
		doc.save(ignore_permissions=True)
	else:
		new_code = code or _plan_code()
		doc = frappe.get_doc({"doctype": "Axtner Room Plan", "plan_code": new_code, "plan_json": json.dumps(plan)})
		doc.insert(ignore_permissions=True)
	return {"code": doc.plan_code, "token": doc.share_token}


@frappe.whitelist(methods=["GET"])
@module_api("planer")
def load_plan(code: str):
	code = (code or "").strip().upper()
	if not re.fullmatch(r"[A-Z0-9]{6}", code) or not frappe.db.exists("Axtner Room Plan", code):
		raise frappe.DoesNotExistError(_("Unter diesem Code ist keine Planung gespeichert."))
	return _json(frappe.db.get_value("Axtner Room Plan", code, "plan_json"))


# ───────── forms ─────────
# Every website form has its own DocType (Axtner Kontaktanfrage, Axtner Heizungsanfrage, …). forms.json maps
# each form (source) to its DocType, every website field to a DocType field and answer values to their labels.
# It is generated with the DocTypes from backend/tools/forms.mjs.
FORMS = json.loads((Path(__file__).parent / "forms.json").read_text(encoding="utf-8"))
META_FIELDS = ("landing_page", "utm_source", "utm_medium", "utm_campaign", "consent_text", "consent_text_version")


def _consented(values):
	return values.get("datenschutz") in (True, 1, "1", "true", "on")


def _insert_form(source, values, meta):
	form = FORMS[source]
	doc = frappe.new_doc(form["doctype"])
	doc.datenschutz = 1
	for key, spec in form["fields"].items():
		v = values.get(key)
		if v in (None, ""):
			continue
		v = str(v).strip()[:5000]
		labels = spec.get("labels")
		if labels:
			if v not in labels:
				frappe.throw(_("Ungültige Auswahl: {0}").format(key))
			v = labels[v]
		doc.set(spec["field"], v)
	for k in META_FIELDS:
		if meta.get(k) and doc.meta.has_field(k):
			doc.set(k, str(meta[k])[:500])
	doc.answers_json = json.dumps({k: v for k, v in values.items() if k != "fax"}, ensure_ascii=False)
	return doc


@frappe.whitelist(methods=["POST"])
@module_api("anfragen")
def submit_lead(source: str, values, meta=None):
	"""values = the form fields as the website sends them; meta = {landing_page, utm_*, consent_text, consent_text_version, room_plan, estimate}."""
	values, meta = _json(values) or {}, _json(meta) or {}
	if source not in FORMS or source == "jobs":
		frappe.throw(_("Unbekanntes Formular."))
	if values.get("fax"):  # honeypot: pretend success, store nothing
		return {"ok": True}
	if not _consented(values):
		frappe.throw(_("Bitte stimmen Sie der Datenschutzerklärung zu."))

	doc = _insert_form(source, values, meta)
	if source == "leistung" and isinstance(values.get("antworten"), dict):
		for k, v in values["antworten"].items():
			doc.append("antworten", {"question": str(k)[:140], "answer": str(v)[:140]})
	if source == "bad-assistent" and isinstance(meta.get("estimate"), dict):
		doc.price_min = meta["estimate"].get("min")
		doc.price_max = meta["estimate"].get("max")
	if source == "planner":
		if meta.get("room_plan") and frappe.db.exists("Axtner Room Plan", str(meta["room_plan"]).upper()):
			doc.room_plan = str(meta["room_plan"]).upper()
		doc.zusammenfassung = str(values.get("zusammenfassung") or "")[:4000]
		if isinstance(values.get("schaetzung"), (int, float)):
			doc.schaetzung = values["schaetzung"]
	doc.insert(ignore_permissions=True)

	if source == "planner" and doc.room_plan:
		frappe.db.set_value("Axtner Room Plan", doc.room_plan, {"status": "Angefragt", "customer_name": doc.full_name, "customer_email": doc.email})
	message = None
	if doc.get("outside_service_area"):
		message = frappe.db.get_single_value("Axtner Website Settings", "outside_area_message")
	return {"ok": True, "id": doc.name, "doctype": doc.doctype, "outside_service_area": bool(doc.get("outside_service_area")), "message": message}


@frappe.whitelist(methods=["POST"])
@module_api("anfragen")
def submit_application(values, meta=None):
	values, meta = _json(values) or {}, _json(meta) or {}
	if values.get("fax"):
		return {"ok": True}
	if not _consented(values):
		frappe.throw(_("Bitte stimmen Sie der Datenschutzerklärung zu."))
	doc = _insert_form("jobs", values, meta)
	if meta.get("job_slug"):
		doc.job_opening = frappe.db.get_value("Axtner Job Opening", {"slug": meta["job_slug"]}, "name")
	doc.insert(ignore_permissions=True)
	return {"ok": True, "id": doc.name, "doctype": doc.doctype}
