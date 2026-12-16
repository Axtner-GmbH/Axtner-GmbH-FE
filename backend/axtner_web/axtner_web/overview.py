"""Data for the Desk pages "Anfragen" (axtner_leads/page/axtner_anfragen) and "Redaktion" (axtner_news/page/axtner_redaktion)."""

from collections import Counter, defaultdict

import frappe
from frappe.utils import add_days, add_months, flt, get_datetime, getdate, now_datetime, nowdate, time_diff_in_hours

from axtner_web.leads import forms_config

OPTIONAL = ["plz", "ort", "stadt", "outside_service_area", "next_contact_on", "next_step", "quote_amount", "lost_reason", "utm_source"]


def _can(doctype):
	return frappe.has_permission(doctype, "read")


def board_name(label: str) -> str:
	return f"Ablauf: {label}"


# ───────────────────────── Anfragen ─────────────────────────
@frappe.whitelist()
def get_leads_overview(days: int = 30, doctype: str | None = None):
	days = max(7, min(365, int(days or 30)))
	since = getdate(add_days(nowdate(), -days + 1))
	today = getdate(nowdate())
	now = now_datetime()

	forms, latest, due, waiting, lost = [], [], [], [], []
	plz, pages, utm = Counter(), Counter(), Counter()
	outside = with_plz = 0
	buckets_weekly = days > 45
	labels, index_of = _buckets(since, today, buckets_weekly)
	series = []

	available = [f for f in forms_config().values() if _can(f["doctype"])]
	for cfg in available:
		dt = cfg["doctype"]
		if doctype and dt != doctype:
			continue
		pipe = cfg["pipeline"]
		stages, won, lost_stage = pipe["stages"], pipe["won"], pipe["lost"]
		open_stages = [s for s in stages if s not in (won, lost_stage)]
		meta = frappe.get_meta(dt)
		fields = ["name", "lead_title", "status", "creation", "first_response_on", "closed_on", "assigned_to_user", "landing_page"]
		fields += [f for f in OPTIONAL if meta.has_field(f)]

		period = frappe.get_all(dt, filters={"creation": (">=", since)}, fields=fields, order_by="creation desc", limit_page_length=0)
		open_now = frappe.get_all(dt, filters={"status": ("in", open_stages)}, fields=fields, order_by="creation asc", limit_page_length=0)
		logs = _logs(dt, [r.name for r in period])

		# funnel: how far each request got (lost ones count up to the stage they reached)
		reached = Counter()
		lost_count = won_count = 0
		durations = defaultdict(list)
		for r in period:
			history = logs.get(r.name) or [{"status": r.status, "changed_on": r.creation}]
			top = max((stages.index(h["status"]) for h in history if h["status"] in stages and h["status"] != lost_stage), default=0)
			for i in range(top + 1):
				reached[stages[i]] += 1
			if r.status == lost_stage:
				lost_count += 1
			elif r.status == won:
				won_count += 1
			for a, b in zip(history, history[1:] + [None]):
				end = b["changed_on"] if b else (now if a["status"] in open_stages else None)
				if end:
					durations[a["status"]].append(time_diff_in_hours(end, a["changed_on"]) / 24)

		response = [time_diff_in_hours(r.first_response_on, r.creation) for r in period if r.first_response_on]
		closed = won_count + lost_count
		current = Counter(r.status for r in open_now)

		counts = [0] * len(labels)
		for r in period:
			counts[index_of(getdate(r.creation))] += 1
			if r.get("plz"):
				with_plz += 1
				plz[r.plz] += 1
				outside += 1 if r.get("outside_service_area") else 0
			if r.landing_page:
				pages[r.landing_page.split("?")[0]] += 1
			if r.get("utm_source"):
				utm[r.utm_source] += 1
			if r.status == lost_stage and lost_stage:
				lost.append({"doctype": dt, "name": r.name, "title": r.lead_title, "reason": r.get("lost_reason"), "form": cfg["label"]})
		series.append({"name": cfg["label"], "values": counts})

		for r in open_now:
			if r.get("next_contact_on") and getdate(r.next_contact_on) <= add_days(today, 1):
				due.append(_row(r, cfg, overdue=getdate(r.next_contact_on) < today))
			elif r.status == stages[0] and get_datetime(r.creation) < add_days(now, -2):
				waiting.append(_row(r, cfg))
		latest += [_row(r, cfg) for r in period[:10]]

		forms.append(
			{
				"doctype": dt,
				"label": cfg["label"],
				"icon": cfg["icon"],
				"stages": stages,
				"won": won,
				"lost": lost_stage,
				"is_pipeline": lost_stage is not None,
				"board": board_name(cfg["label"]),
				"total": len(period),
				"new": current.get(stages[0], 0),
				"open": len(open_now),
				"current": [{"stage": s, "count": current.get(s, 0)} for s in open_stages],
				"funnel": [{"stage": s, "count": reached.get(s, 0)} for s in stages if s != lost_stage],
				"won_count": won_count,
				"lost_count": lost_count,
				"conversion": round(100 * won_count / closed) if closed else None,
				"response_hours": round(sum(response) / len(response), 1) if response else None,
				"stage_days": [{"stage": s, "days": round(sum(durations[s]) / len(durations[s]), 1)} for s in open_stages if durations[s]],
				"quote_open": sum(flt(r.get("quote_amount")) for r in open_now if r.status == "Angebot erstellt"),
				"quote_won": sum(flt(r.get("quote_amount")) for r in period if r.status == won),
			}
		)

	latest.sort(key=lambda r: r["creation"], reverse=True)
	due.sort(key=lambda r: (r["next_contact_on"] or "", r["creation"]))
	waiting.sort(key=lambda r: r["creation"])
	sales = [f for f in forms if f["is_pipeline"] and f["doctype"] != "Axtner Job Application"]
	won_all = sum(f["won_count"] for f in sales)
	closed_all = won_all + sum(f["lost_count"] for f in sales)
	resp = [f["response_hours"] for f in forms if f["response_hours"] is not None]

	return {
		"user": frappe.utils.get_fullname(),
		"days": days,
		"doctype": doctype,
		"choices": [{"doctype": f["doctype"], "label": f["label"]} for f in available],
		"kpis": {
			"new": sum(f["new"] for f in forms),
			"total": sum(f["total"] for f in forms),
			"open": sum(f["open"] for f in forms),
			"overdue": sum(1 for r in due if r["overdue"]),
			"waiting": len(waiting),
			"conversion": round(100 * won_all / closed_all) if closed_all else None,
			"response_hours": round(sum(resp) / len(resp), 1) if resp else None,
			"quote_open": sum(f["quote_open"] for f in forms),
		},
		"forms": forms,
		"timeline": {"labels": labels, "series": series},
		"latest": latest[:12],
		"due": due[:15],
		"waiting": waiting[:10],
		"lost": lost[:8],
		"pages": pages.most_common(8),
		"utm": utm.most_common(6),
		"plz": plz.most_common(8),
		"outside": {"count": outside, "of": with_plz},
		"todos": _lead_todos(),
	}


def _logs(doctype: str, names: list[str]) -> dict:
	if not names:
		return {}
	rows = frappe.db.sql(
		"""select parent, status, changed_on from `tabAxtner Lead Status Log`
		where parenttype=%s and parent in %s order by changed_on asc, idx asc""",
		(doctype, tuple(names)),
		as_dict=True,
	)
	out = defaultdict(list)
	for r in rows:
		out[r.parent].append({"status": r.status, "changed_on": r.changed_on})
	return out


def _buckets(since, today, weekly: bool):
	if weekly:
		n = (today - since).days // 7 + 1
		labels = [frappe.utils.formatdate(add_days(since, 7 * i), "dd.MM.") for i in range(n)]
		return labels, lambda d: min(n - 1, (d - since).days // 7)
	n = (today - since).days + 1
	labels = [frappe.utils.formatdate(add_days(since, i), "dd.MM.") for i in range(n)]
	return labels, lambda d: min(n - 1, max(0, (d - since).days))


def _row(r, cfg, overdue=False):
	return {
		"doctype": cfg["doctype"],
		"form": cfg["label"],
		"icon": cfg["icon"],
		"name": r.name,
		"title": r.lead_title or r.name,
		"status": r.status,
		"is_new": r.status == cfg["pipeline"]["stages"][0],
		"creation": str(r.creation),
		"plz": r.get("plz"),
		"place": r.get("ort") or r.get("stadt"),
		"outside": bool(r.get("outside_service_area")),
		"next_contact_on": str(r.next_contact_on) if r.get("next_contact_on") else None,
		"next_step": r.get("next_step"),
		"assigned": frappe.utils.get_fullname(r.assigned_to_user) if r.assigned_to_user else None,
		"overdue": overdue,
	}


def _lead_todos():
	s = frappe.get_cached_doc("Axtner Website Settings")
	return [
		{
			"done": bool(s.get("lead_notification_email")),
			"title": "E-Mail für neue Anfragen festlegen",
			"text": "An diese Adresse geht bei jeder neuen Anfrage und Bewerbung eine Nachricht.",
			"route": ["Form", "Axtner Website Settings"],
		},
		{
			"done": frappe.db.count("Axtner Service Area", {"active": 1}) > 0,
			"title": "Einzugsgebiet eintragen",
			"text": "Postleitzahlen, in denen Sie vor Ort arbeiten. Anfragen von außerhalb werden dann markiert.",
			"route": ["List", "Axtner Service Area"],
		},
	]


# ───────────────────────── Redaktion (News + Ratgeber) ─────────────────────────
@frappe.whitelist()
def get_editorial_overview():
	out = {"user": frappe.utils.get_fullname(), "website": frappe.db.get_single_value("Axtner Website Settings", "website_url")}
	month_start = getdate(nowdate()).replace(day=1)
	if _can("Axtner News Article"):
		news = frappe.get_all(
			"Axtner News Article",
			fields=["name", "title", "slug", "published", "published_on", "category", "cover", "cover_src", "modified"],
			order_by="published_on desc, modified desc",
			limit_page_length=0,
		)
		out["news"] = {
			"published": sum(1 for n in news if n.published),
			"drafts": [_short(n) for n in news if not n.published][:6],
			"draft_count": sum(1 for n in news if not n.published),
			"this_month": sum(1 for n in news if n.published and n.published_on and getdate(n.published_on) >= month_start),
			"last": str(news[0].published_on) if news and news[0].published_on else None,
			"latest": [_short(n) for n in news if n.published][:6],
			"by_category": Counter(n.category or "Ohne" for n in news if n.published).most_common(),
		}
	if _can("Axtner Ratgeber Article"):
		arts = frappe.get_all(
			"Axtner Ratgeber Article",
			fields=["name", "h1", "slug", "kind", "cluster", "cluster_key", "published", "updated_on", "reviewer", "author", "modified"],
			order_by="modified desc",
			limit_page_length=0,
		)
		stale_before = getdate(add_months(nowdate(), -12))
		clusters = {c.name: c.cluster_name for c in frappe.get_all("Axtner Topic Cluster", fields=["name", "cluster_name"])}
		by_cluster = defaultdict(lambda: {"published": 0, "drafts": 0})
		for a in arts:
			key = clusters.get(a.cluster) or ("Förderung" if a.cluster_key == "foerderung" else "Ohne Thema")
			by_cluster[key]["published" if a.published else "drafts"] += 1
		stale = [a for a in arts if a.published and (not a.updated_on or getdate(a.updated_on) < stale_before)]
		unconfirmed = set(frappe.get_all("Axtner Author", filters={"confirmed": 0}, pluck="name"))
		out["ratgeber"] = {
			"published": sum(1 for a in arts if a.published),
			"draft_count": sum(1 for a in arts if not a.published),
			"drafts": [_short_article(a) for a in arts if not a.published][:6],
			"latest": [_short_article(a) for a in arts if a.published][:6],
			"stale": [_short_article(a) for a in stale][:6],
			"stale_count": len(stale),
			"unconfirmed_reviewer": sum(1 for a in arts if a.published and a.reviewer in unconfirmed),
			"clusters": [{"name": k, **v} for k, v in sorted(by_cluster.items())],
			"glossary": frappe.db.count("Axtner Glossary Term") if _can("Axtner Glossary Term") else 0,
		}
	out["todos"] = _content_todos()
	return out


def _short(n):
	return {"name": n.name, "title": n.title, "date": str(n.published_on) if n.published_on else None, "category": n.category, "image": n.cover or None, "modified": str(n.modified)}


def _short_article(a):
	return {"name": a.name, "title": a.h1, "slug": a.slug, "kind": a.kind, "updated_on": str(a.updated_on) if a.updated_on else None, "modified": str(a.modified)}


def _content_todos():
	s = frappe.get_cached_doc("Axtner Website Settings")
	stale = add_days(nowdate(), -90)
	unchecked = frappe.db.count("Axtner Funding Program", {"last_verified": ("is", "not set")}) + frappe.db.count("Axtner Funding Program", {"last_verified": ("<", stale)})
	facts = frappe.db.count("Axtner Fact", {"verified": 0})
	authors = frappe.db.count("Axtner Author", {"confirmed": 0})
	return [
		{
			"done": bool(s.get("revalidate_url")),
			"title": "Website-Aktualisierung verbinden",
			"text": "Damit neue Beiträge sofort auf der Website erscheinen (Adresse und Schlüssel in den Website-Einstellungen).",
			"route": ["Form", "Axtner Website Settings"],
		},
		{
			"done": bool(s.get("website_url")),
			"title": "Adresse der Website eintragen",
			"text": "Für den Knopf „Auf der Website ansehen“ in jedem Beitrag.",
			"route": ["Form", "Axtner Website Settings"],
		},
		{
			"done": authors == 0,
			"title": f"{authors} Autoren bestätigen" if authors else "Autoren bestätigt",
			"text": "Ratgeber zeigen „Fachlich geprüft von“. Tragen Sie echte Personen mit Qualifikation ein.",
			"route": ["List", "Axtner Author", {"confirmed": 0}],
		},
		{
			"done": facts == 0,
			"title": f"{facts} Fakten prüfen" if facts else "Alle Fakten geprüft",
			"text": "Preise, Fördersätze und Regeln mit Quelle und Stand bestätigen.",
			"route": ["List", "Axtner Fact", {"verified": 0}],
		},
		{
			"done": unchecked == 0,
			"title": f"{unchecked} Förderprogramme prüfen" if unchecked else "Förderprogramme aktuell",
			"text": "Programme ändern sich oft. Prüfen Sie sie mindestens alle 90 Tage.",
			"route": ["List", "Axtner Funding Program"],
		},
	]


# ───────────────────────── 3D-Planer ─────────────────────────
PLAN_STAGES = ["Entwurf", "Angefragt", "In Prüfung", "Angebot erstellt"]
ROOM_LABELS = {
	"bad": "Bad",
	"wc": "WC",
	"kueche": "Küche",
	"wohnen": "Wohnzimmer",
	"schlafen": "Schlafzimmer",
	"flur": "Flur",
	"kinder": "Kinderzimmer",
	"abstell": "Abstellraum",
	"balkon": "Balkon / Terrasse",
}


@frappe.whitelist()
def get_planner_overview(days: int = 30):
	import json

	days = max(7, min(365, int(days or 30)))
	since = getdate(add_days(nowdate(), -days + 1))
	out = {"days": days}

	if _can("Axtner Room Plan"):
		counts = Counter(frappe.get_all("Axtner Room Plan", pluck="status", limit_page_length=0))
		fields = ["name", "plan_name", "mode", "status", "total_area", "est_price_min", "est_price_max", "customer_name", "creation", "modified"]
		period = frappe.get_all("Axtner Room Plan", filters={"creation": (">=", since)}, fields=fields + ["plan_json"], order_by="modified desc", limit_page_length=500)
		requested = frappe.get_all("Axtner Room Plan", filters={"status": ("in", ["Angefragt", "In Prüfung"])}, fields=fields, order_by="modified desc", limit_page_length=10)
		leads = {}
		if requested and _can("Axtner Planer Anfrage"):
			for r in frappe.get_all("Axtner Planer Anfrage", filters={"room_plan": ("in", [p.name for p in requested])}, fields=["name", "room_plan", "status"]):
				leads[r.room_plan] = {"name": r.name, "status": r.status}

		products = Counter()
		for p in period:
			try:
				plan = json.loads(p.plan_json) if isinstance(p.plan_json, str) else (p.plan_json or {})
			except ValueError:
				plan = {}
			for item in plan.get("items") or []:
				if item.get("productSlug"):
					products[item["productSlug"]] += 1
		names = {}
		if products:
			names = dict(frappe.get_all("Axtner Product", filters={"slug": ("in", list(products))}, fields=["slug", "product_name"], as_list=True))

		rooms = Counter()
		if period:
			for (room_type,) in frappe.db.sql(
				"select room_type from `tabAxtner Room Plan Room` where parenttype='Axtner Room Plan' and parent in %s", (tuple(p.name for p in period),)
			):
				rooms[ROOM_LABELS.get(room_type, room_type or "Ohne Typ")] += 1

		areas = [flt(p.total_area) for p in period if flt(p.total_area)]
		estimates = [(flt(p.est_price_min) + flt(p.est_price_max)) / 2 for p in period if flt(p.est_price_max)]
		out["plans"] = {
			"kpis": {
				"saved": len(period),
				"requested": counts.get("Angefragt", 0),
				"review": counts.get("In Prüfung", 0),
				"quoted": counts.get("Angebot erstellt", 0),
				"area": round(sum(areas) / len(areas), 1) if areas else None,
				"estimate": round(sum(estimates) / len(estimates)) if estimates else None,
			},
			"stages": [{"stage": s, "count": counts.get(s, 0), "reached": sum(counts.get(x, 0) for x in PLAN_STAGES[i:])} for i, s in enumerate(PLAN_STAGES)],
			"requested": [{**_plan(p), "lead": leads.get(p.name)} for p in requested],
			"latest": [_plan(p) for p in period[:8]],
			"modes": [("Bad" if m == "bad" else "Wohnung / Haus" if m == "wohnung" else "Ohne Angabe", n) for m, n in Counter(p.mode for p in period).most_common()],
			"rooms": rooms.most_common(8),
			"products": [(names.get(slug, slug), n) for slug, n in products.most_common(8)],
		}

	if _can("Axtner Product"):
		P = "Axtner Product"
		L = {"show_on_website": 1, "hidden": 0}  # what the catalogue lists
		out["catalog"] = [
			_check("Produkte im Katalog", frappe.db.count(P, L), ["List", P, L]),
			_check("Platzhalter (noch kein echtes Produkt)", frappe.db.count(P, {**L, "placeholder": 1}), ["List", P, {**L, "placeholder": 1}], problem=True),
			_check("Ohne Produktbild", frappe.db.count(P, {**L, "image": ("is", "not set")}), ["List", P, {**L, "image": ["is", "not set"]}], problem=True),
			_check("Mit Herstellermodell (GLB)", frappe.db.count(P, {**L, "glb": ("is", "set")}), ["List", P, {**L, "glb": ["is", "set"]}]),
			_check("Mit eigener 3D-Grundform", frappe.db.count(P, {**L, "glb": ("is", "not set")}), ["List", P, {**L, "glb": ["is", "not set"]}]),
			_check("Maße sind Richtwerte", frappe.db.count(P, {**L, "approx_dimensions": 1}), ["List", P, {**L, "approx_dimensions": 1}]),
			_check("Ohne Richtpreis (Preis auf Anfrage)", frappe.db.sql("select count(*) from `tabAxtner Product` where show_on_website = 1 and hidden = 0 and ifnull(price, 0) = 0")[0][0], ["List", P, {**L, "price": 0}]),
			_check("Materialien", frappe.db.count("Axtner Planner Material"), ["List", "Axtner Planner Material"]),
			_check("Stilpakete", frappe.db.count("Axtner Style Package"), ["List", "Axtner Style Package"]),
			_check("Raumvorlagen", frappe.db.count("Axtner Planner Template"), ["List", "Axtner Planner Template"]),
			_check("Preisregeln ohne „Stand“", frappe.db.count("Axtner Budget Rule", {"stand": ("is", "not set")}), ["List", "Axtner Budget Rule"], problem=True),
		]
	return out


def _plan(p):
	return {
		"name": p.name,
		"title": p.plan_name or p.name,
		"mode": p.mode,
		"status": p.status,
		"area": flt(p.total_area) or None,
		"min": flt(p.est_price_min) or None,
		"max": flt(p.est_price_max) or None,
		"customer": p.customer_name,
		"modified": str(p.modified),
	}


def _check(label, count, route, problem=False):
	return {"label": label, "count": count, "route": route, "problem": bool(problem and count)}
