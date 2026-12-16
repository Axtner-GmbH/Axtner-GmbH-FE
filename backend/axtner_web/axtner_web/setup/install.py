import frappe

ROLES = ["Axtner Vertrieb"]


def ensure_roles():
	for role in ROLES:
		if not frappe.db.exists("Role", role):
			frappe.get_doc({"doctype": "Role", "role_name": role, "desk_access": 1}).insert(ignore_permissions=True)


def after_install():
	ensure_roles()
	from axtner_web.setup.import_content import run

	run()


def ensure_api_roles():
	from axtner_web.api_access import API_MODULES, OTHER_APIS

	for role, _user, _module in [*API_MODULES.values(), *OTHER_APIS.values()]:
		if not frappe.db.exists("Role", role):
			frappe.get_doc({"doctype": "Role", "role_name": role, "desk_access": 0}).insert(ignore_permissions=True)


def create_api_users(keys=None, env_file=None):
	"""One API user per module (api_access.API_MODULES) and per other app (OTHER_APIS, e.g. heatmap), each with its own token and only its own role.
	Every call issues NEW secrets for the given modules (all by default); the old ones stop working.
	Without env_file the lines FRAPPE_TOKEN_<KEY>=key:secret are printed; with env_file they replace the
	matching lines in that file (e.g. the website's .env.production.local) and nothing is printed.
	bench --site <site> execute axtner_web.setup.install.create_api_users [--kwargs "{'env_file': '…'}"]"""
	import os

	from axtner_web.api_access import API_MODULES, OTHER_APIS

	ensure_api_roles()
	all_apis = {**API_MODULES, **OTHER_APIS}
	lines = {}
	for key in keys or all_apis:
		role, email, module = all_apis[key]
		if frappe.db.exists("User", email):
			user = frappe.get_doc("User", email)
		else:
			user = frappe.get_doc({"doctype": "User", "email": email, "first_name": f"API {module}", "user_type": "Website User", "send_welcome_email": 0})
			user.insert(ignore_permissions=True)
		# exactly one role: the module's API role
		user.set("roles", [{"role": role}])
		user.enabled = 1
		user.api_key = user.api_key or frappe.generate_hash(length=15)
		secret = frappe.generate_hash(length=15)
		user.api_secret = secret
		user.save(ignore_permissions=True)
		lines[f"FRAPPE_TOKEN_{key.upper()}"] = f"{user.api_key}:{secret}"
	frappe.db.commit()

	if not env_file:
		print("\n".join(f"{k}={v}" for k, v in lines.items()))
		return
	old = open(env_file, encoding="utf-8").read().splitlines() if os.path.exists(env_file) else []
	kept = [line for line in old if line.split("=", 1)[0] not in lines]
	with open(env_file, "w", encoding="utf-8") as f:
		f.write("\n".join(kept + [f"{k}={v}" for k, v in lines.items()]) + "\n")
	os.chmod(env_file, 0o600)
	print(f"{len(lines)} Tokens in {env_file} geschrieben: {', '.join(lines)}")


MODULES = ["Axtner Content", "Axtner Leads", "Axtner Planner", "Axtner News", "Axtner Ratgeber"]


def ensure_modules():
	"""Module Defs must exist before DocTypes move into a new module."""
	for m in MODULES:
		if not frappe.db.exists("Module Def", m):
			frappe.get_doc({"doctype": "Module Def", "module_name": m, "app_name": "axtner_web", "custom": 0}).insert(ignore_permissions=True)


def after_migrate():
	ensure_roles()
	ensure_api_roles()
	ensure_kanban_boards()


def ensure_kanban_boards():
	"""One board per form ("Ablauf: …"): columns = stages, drag a card to move a request on."""
	from axtner_web.leads import forms_config
	from axtner_web.overview import board_name

	for form in forms_config().values():
		dt, stages = form["doctype"], form["pipeline"]["stages"]
		name = board_name(form["label"])
		if frappe.db.exists("Kanban Board", name):
			board = frappe.get_doc("Kanban Board", name)
			have = [c.column_name for c in board.columns]
			if have == stages:
				continue
			board.set("columns", [])
		else:
			board = frappe.get_doc({"doctype": "Kanban Board", "kanban_board_name": name, "reference_doctype": dt, "field_name": "status", "private": 0})
		colors = {stages[0]: "Red", form["pipeline"]["won"]: "Green", form["pipeline"]["lost"]: "Gray"}
		for s in stages:
			board.append("columns", {"column_name": s, "status": "Active", "indicator": colors.get(s, "Blue")})
		board.flags.ignore_permissions = True
		board.save()
