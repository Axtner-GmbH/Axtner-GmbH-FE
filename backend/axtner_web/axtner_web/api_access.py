"""Who may call the website API: one API user (with its own token) per module of axtner_web.

Every endpoint in api.py belongs to exactly one module and only accepts callers with that module's role.
Guests get no access: the Next.js server calls with the token of the module (FRAPPE_TOKEN_<KEY> in its env).
Create or renew the users and tokens with
	bench --site <site> execute axtner_web.setup.install.create_api_users
"""

import functools

import frappe
from frappe import _

# key → (role, API user, module whose data it reads/writes)
API_MODULES = {
	"inhalte": ("Axtner API Inhalte", "api-inhalte@axtner.local", "Axtner Content"),
	"ratgeber": ("Axtner API Ratgeber", "api-ratgeber@axtner.local", "Axtner Ratgeber"),
	"news": ("Axtner API News", "api-news@axtner.local", "Axtner News"),
	"planer": ("Axtner API Planer", "api-planer@axtner.local", "Axtner Planner"),
	"anfragen": ("Axtner API Anfragen", "api-anfragen@axtner.local", "Axtner Leads"),
}

# Other apps the website calls, each with its own user too. Heatmap: the role must be listed in the site config
# key heatmap_api_rollen (bench --site <site> set-config -p heatmap_api_rollen '["Axtner API Heatmap"]').
OTHER_APIS = {
	"heatmap": ("Axtner API Heatmap", "api-heatmap@axtner.local", "Heatmap"),
}


def module_api(key: str):
	"""Only callers with the API role of this module (System Manager for tests in the browser)."""
	role = API_MODULES[key][0]

	def deco(fn):
		@functools.wraps(fn)
		def wrapper(*args, **kwargs):
			roles = frappe.get_roles()
			if role not in roles and "System Manager" not in roles:
				frappe.throw(_("Kein Zugriff: Diese Schnittstelle gehört zum Modul „{0}“.").format(API_MODULES[key][2]), frappe.PermissionError)
			return fn(*args, **kwargs)

		return wrapper

	return deco
