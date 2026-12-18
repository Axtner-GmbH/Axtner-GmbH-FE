// 3D-Planer – Übersicht. Top: one sentence on what is waiting. Then the plans' path from "Entwurf" to "Angebot
// erstellt" as the same pipe ("Leitung") the Anfragen page uses, the plans that wait for an offer, what people plan,
// and whether the catalog behind the planner is complete.
frappe.pages["axtner-planer"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("3D-Planer"), single_column: true });
	page.main.addClass("axo");
	page.axpl = { days: 30 };
	page.set_primary_action(__("Planer öffnen"), () => axplOpenSite("/leistungen/planungshilfen/3d-planer"), "external-link");
	page.set_secondary_action(__("Aktualisieren"), () => axplLoad(page), "refresh-cw");
	wrapper.axpl_page = page;
};
frappe.pages["axtner-planer"].on_page_show = (wrapper) => axplLoad(wrapper.axpl_page);

const axplEsc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
const axplEuro = (v) => (v == null ? "–" : format_currency(v, "EUR", 0));
const axplArea = (v) => (v == null ? "–" : `${String(v).replace(".", ",")} m²`);
const axplRange = (a, b) => (b ? (a && a !== b ? `${axplEuro(a)} – ${axplEuro(b)}` : axplEuro(b)) : null);
const AXPL_DT = "Axtner Room Plan";

function axplOpenSite(path) {
	const base = (frappe.boot.axtner_website || "").replace(/\/$/, "");
	if (!base) return frappe.msgprint(__("Tragen Sie in den Website-Einstellungen die Adresse der Website ein, dann öffnet sich der Planer hier."));
	window.open(base + path, "_blank", "noopener");
}

function axplLoad(page) {
	if (!page.main.children().length) page.main.html(`<div class="axo-loading">${__("Übersicht wird geladen …")}</div>`);
	page.main.css("opacity", 0.6);
	frappe.call("axtner_web.overview.get_planner_overview", { days: page.axpl.days }).then(({ message: d }) => {
		page.main.css("opacity", "").html(axplRender(d));
		const $root = page.main;
		$root.off(".axpl");
		$root.on("click.axpl", "[data-days]", (e) => {
			page.axpl.days = +e.currentTarget.dataset.days;
			axplLoad(page);
		});
		$root.on("click.axpl", "[data-doc]", (e) => frappe.set_route("Form", e.currentTarget.dataset.doc, e.currentTarget.dataset.name));
		$root.on("click.axpl", "[data-status]", (e) => frappe.set_route("List", AXPL_DT, { status: e.currentTarget.dataset.status }));
		$root.on("click.axpl", "[data-route]", (e) => frappe.set_route(...JSON.parse(e.currentTarget.dataset.route)));
	});
}

function axplRender(d) {
	const p = d.plans;
	const days = [7, 30, 90, 365];
	let summary;
	if (!p) summary = __("Sie haben keinen Zugriff auf die 3D-Planungen.");
	else {
		const waiting = p.kpis.requested + p.kpis.review;
		summary = waiting
			? `<span class="is-alert">${waiting === 1 ? __("1 Planung wartet auf ein Angebot.") : __("{0} Planungen warten auf ein Angebot.", [waiting])}</span>`
			: __("Keine Planung wartet auf ein Angebot.");
		summary += " " + (p.kpis.saved === 1 ? __("1 Planung wurde im Zeitraum gespeichert.") : __("{0} Planungen wurden im Zeitraum gespeichert.", [p.kpis.saved]));
	}

	return `
	<div class="axo-bar">
		<p class="axo-summary">${summary}</p>
		<div class="axo-filters">
			<div class="axo-seg" role="group" aria-label="${__("Zeitraum")}">
				${days.map((n) => `<button data-days="${n}" class="${d.days === n ? "is-on" : ""}" aria-pressed="${d.days === n}">${n === 365 ? __("1 Jahr") : __("{0} Tage", [n])}</button>`).join("")}
			</div>
		</div>
	</div>
	${p ? axplPlans(p, d) : d.catalog ? `<div class="axo-three">${axplCatalog(d.catalog)}</div>` : ""}`;
}

function axplPlans(p, d) {
	const k = p.kpis;
	return `
	<div class="axo-kpis" style="--cols:6">
		${axplKpi(__("Gespeichert"), k.saved, __("Planungen im Zeitraum"))}
		${axplKpi(__("Angefragt"), k.requested, __("warten auf Sichtung"), k.requested > 0, "Angefragt")}
		${axplKpi(__("In Prüfung"), k.review, __("Angebot in Arbeit"), false, "In Prüfung")}
		${axplKpi(__("Angebot erstellt"), k.quoted, __("insgesamt"), false, "Angebot erstellt")}
		${axplKpi(__("Fläche"), axplArea(k.area), __("im Durchschnitt"))}
		${axplKpi(__("Schätzung"), axplEuro(k.estimate), __("Mitte der Preisspanne, Ø"))}
	</div>

	<div class="axo-main">
		<div class="axo-col">
			<section class="axo-panel">
				<header>
					<h3>${__("Weg einer Planung")}</h3>
					<div class="axo-flow-legend">
						<span><i class="axo-key-dot"></i>${__("Zahl = steht jetzt in dieser Stufe")}</span>
						<span><i class="axo-key-pipe"></i>${__("Leitung dünner = weniger kommen weiter")}</span>
					</div>
				</header>
				${axplFlow(p.stages)}
			</section>
			<section class="axo-panel">
				<header><h3>${__("Warten auf ein Angebot")}</h3>${p.requested.length ? `<span>${p.requested.length}</span>` : ""}</header>
				${
					p.requested.length
						? `<ul class="axo-list axpl-plans">${p.requested.map((x) => axplRow(x, true)).join("")}</ul>`
						: `<p class="axo-empty">${__("Sobald ein Besucher seine Planung mit Kontaktdaten absendet, steht sie hier.")}</p>`
				}
			</section>
			<section class="axo-panel">
				<header><h3>${__("Zuletzt gespeichert")}</h3></header>
				${p.latest.length ? `<ul class="axo-list">${p.latest.map((x) => axplRow(x, false)).join("")}</ul>` : `<p class="axo-empty">${__("Im gewählten Zeitraum wurde keine Planung gespeichert.")}</p>`}
			</section>
		</div>
		<aside class="axo-col">
			${d.catalog ? axplCatalog(d.catalog) : ""}
		</aside>
	</div>

	<div class="axo-three">
		<section class="axo-panel">
			<header><h3>${__("Was geplant wird")}</h3></header>
			${axplBars(p.modes, __("Noch keine Planungen im Zeitraum."))}
		</section>
		<section class="axo-panel">
			<header><h3>${__("Räume")}</h3></header>
			${axplBars(p.rooms, __("Noch keine Räume im Zeitraum."))}
		</section>
		<section class="axo-panel">
			<header><h3>${__("Meistgeplante Produkte")}</h3></header>
			${axplBars(p.products, __("Noch keine Produkte in gespeicherten Planungen."))}
		</section>
	</div>`;
}

function axplKpi(label, value, hint, alert, status) {
	const tag = status ? "button" : "div";
	return `<${tag} class="axo-kpi ${alert ? "is-alert" : ""}" ${status ? `data-status="${axplEsc(status)}"` : ""}><span class="axo-kpi-l">${axplEsc(label)}</span><span class="axo-kpi-v">${axplEsc(value)}</span><small>${axplEsc(hint)}</small></${tag}>`;
}

/* One pipe: the four plan statuses. "reached" = plans at this stage or further. */
function axplFlow(stages) {
	const total = stages[0].reached;
	const nodes = stages
		.map((s, i) => {
			const next = stages[i + 1];
			let seg = "";
			if (next) {
				const share = s.reached ? next.reached / s.reached : 0;
				seg = share > 0 ? `<span class="axo-seg-line" style="--w:${Math.round(3 + share * 9)}px"></span>` : `<span class="axo-seg-line is-dry"></span>`;
			}
			const last = i === stages.length - 1;
			const tip = [__("{0}: {1} stehen jetzt hier", [s.stage, s.count]), __("{0} haben diese Stufe erreicht", [s.reached])].join("\n");
			const cls = ["axo-node", s.count ? "" : "is-zero", last ? "is-won" : "", i === 1 && s.count ? "is-new" : ""].join(" ");
			return `<button class="${cls}" data-status="${axplEsc(s.stage)}" title="${axplEsc(tip)}" aria-label="${axplEsc(tip)}">${seg}<span class="axo-dot">${s.count}</span></button>`;
		})
		.join("");
	const asked = stages[1].reached;
	const meta = total ? __("{0} gesamt, {1} % mit Anfrage", [total, Math.round((100 * asked) / total)]) : __("noch keine");
	return `<div class="axo-group"><div class="axo-grid" style="--n:${stages.length}">
		<span class="axo-h">${__("Planungen")}</span>
		<div class="axo-heads">${stages.map((s) => `<span>${axplEsc(s.stage)}</span>`).join("")}</div>
		<span class="axo-h"></span>
		<button class="axo-name" data-route='${axplEsc(JSON.stringify(["List", AXPL_DT]))}' title="${axplEsc(__("Alle Planungen anzeigen"))}"><span class="axo-ic">${frappe.utils.icon("cuboid", "sm")}</span><span class="axo-name-t"><b>${__("Alle Planungen")}</b><small>${axplEsc(meta)}</small></span></button>
		<div class="axo-stages" style="--n:${stages.length}">${nodes}</div>
		<span></span>
	</div></div>`;
}

function axplRow(x, withLead) {
	const facts = [x.mode === "wohnung" ? __("Wohnung / Haus") : x.mode === "bad" ? __("Bad") : null, x.area ? axplArea(x.area) : null, axplRange(x.min, x.max)].filter(Boolean).join(", ");
	const who = x.customer || (x.title !== x.name ? x.title : __("ohne Namen"));
	const when = frappe.datetime.prettyDate(x.modified);
	if (!withLead) {
		return `<li><button data-doc="${AXPL_DT}" data-name="${axplEsc(x.name)}"><span><b>${axplEsc(who)}</b><small>${axplEsc(facts || x.name)}</small></span><span class="axo-right">${axplEsc(when)}</span></button></li>`;
	}
	const chip = `<span class="axo-chip ${x.status === "Angefragt" ? "is-new" : ""}">${axplEsc(x.status)}</span>`;
	const lead = x.lead
		? `<button class="axpl-lead" data-doc="Axtner Planer Anfrage" data-name="${axplEsc(x.lead.name)}" title="${axplEsc(__("Zur Anfrage mit den Kontaktdaten"))}">${__("Anfrage {0}", [axplEsc(x.lead.name)])}</button>`
		: "";
	return `<li><button data-doc="${AXPL_DT}" data-name="${axplEsc(x.name)}"><span><b>${axplEsc(who)}</b><small>${axplEsc(facts || x.name)}, ${axplEsc(when)}</small></span>${chip}</button>${lead}</li>`;
}

function axplBars(rows, empty) {
	if (!rows || !rows.length) return `<p class="axo-empty">${axplEsc(empty)}</p>`;
	const max = Math.max(...rows.map((r) => r[1]));
	return `<ul class="axo-bars">${rows
		.map(
			([label, n]) =>
				`<li title="${axplEsc(label)}: ${n}"><span class="axo-bar-label">${axplEsc(label)}</span><b>${n}</b><span class="axo-track"><span class="axo-fill" style="width:${(100 * n) / max}%"></span></span></li>`
		)
		.join("")}</ul>`;
}

/* Catalog health: what the planner can show. Problems first, each line opens the filtered list. */
function axplCatalog(rows) {
	const problems = rows.filter((r) => r.problem).length;
	return `<section class="axo-panel">
		<header><h3>${__("Katalog im Planer")}</h3><span class="${problems ? "axo-right is-alert" : ""}">${problems ? __("{0} offen", [problems]) : __("vollständig")}</span></header>
		<ul class="axo-list axpl-check">${rows
			.map(
				(r) => `<li><button data-route='${axplEsc(JSON.stringify(r.route))}' class="${r.problem ? "is-problem" : ""}"><span>${axplEsc(r.label)}</span><b>${r.count}</b></button></li>`
			)
			.join("")}</ul>
	</section>`;
}
