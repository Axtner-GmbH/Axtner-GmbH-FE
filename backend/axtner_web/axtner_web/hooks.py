app_name = "axtner_web"
app_title = "Axtner Web"
app_publisher = "Axtner GmbH"
app_description = "Inhalte, Formulare und 3D-Planer der Axtner-Website (Headless-Backend für Next.js)"
app_email = "info@axtner-gmbh.de"
app_license = "mit"
required_apps = ["frappe"]
app_logo_url = "/assets/axtner_web/images/axtner-logo.svg"

# Icon on the Desk home / apps screen; opens the "Axtner" workspace
add_to_apps_screen = [
	{
		"name": "axtner_web",
		"logo": "/assets/axtner_web/images/axtner-logo.svg",
		"title": "Axtner",
		"route": "/desk/axtner-anfragen",
	}
]

# Roles + import of the website's existing content on install
after_install = "axtner_web.setup.install.after_install"
before_migrate = "axtner_web.setup.install.ensure_modules"
after_migrate = "axtner_web.setup.install.after_migrate"

# Desk: summary header on every request, list colours per stage, publish checklist for News/Ratgeber
# nginx lets browsers keep /assets for a year: the ?v= (hash of the file) makes them load a changed file at once
def _v(rel):
	import hashlib
	from pathlib import Path

	try:
		return hashlib.md5((Path(__file__).parent / "public" / rel).read_bytes()).hexdigest()[:10]
	except OSError:
		return "0"


app_include_js = [f"/assets/axtner_web/js/axtner_desk.js?v={_v('js/axtner_desk.js')}"]
app_include_css = [
	f"/assets/axtner_web/css/axtner_desk.css?v={_v('css/axtner_desk.css')}",
	f"/assets/axtner_web/css/axtner_form.css?v={_v('css/axtner_form.css')}",
]
viewer3d_version = _v("js/axtner_viewer3d.js")
doctype_js = {"Axtner Product": "public/js/axtner_product.js", "Axtner Planner Material": "public/js/axtner_material.js"}
boot_session = "axtner_web.leads.boot_session"

# Tell the Next.js site to refresh a page when its content changes (URL + secret in Axtner Website Settings)
_content = [
	"Axtner Service Page",
	"Axtner Ratgeber Article",
	"Axtner News Article",
	"Axtner Glossary Term",
	"Axtner Funding Program",
	"Axtner Fact",
	"Axtner Location",
	"Axtner Reference Project",
	"Axtner Redirect",
	"Axtner Job Opening",
	"Axtner Content Snippet",
	"Axtner Product",
	"Axtner Planner Material",
	"Axtner Style Package",
	"Axtner Website Settings",
]
doc_events = {dt: {"on_update": "axtner_web.utils.revalidate", "on_trash": "axtner_web.utils.revalidate"} for dt in _content}

# Leads and applications are personal data: delete them on request via the standard "Personal Data Deletion Request"
# Personal data in every form DocType (GDPR export / deletion requests)
_PERSONAL = ["anrede", "vorname", "nachname", "full_name", "kontakt", "telefon", "strasse", "hausnummer", "ort", "stadt", "nachricht", "answers_json"]


def _user_data_fields():
	import json
	from pathlib import Path

	forms = json.loads((Path(__file__).parent / "forms.json").read_text(encoding="utf-8"))
	out = []
	for form in forms.values():
		keys = {spec["field"] for spec in form["fields"].values()}
		out.append({"doctype": form["doctype"], "filter_by": "email" if "email" in keys else "kontakt", "redact_fields": [k for k in _PERSONAL if k in keys or k == "answers_json"], "partial": 1})
	return out


user_data_fields = _user_data_fields()
