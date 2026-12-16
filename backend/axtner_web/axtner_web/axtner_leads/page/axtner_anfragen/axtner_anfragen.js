// Anfragen – Übersicht. One sentence on top says what matters now; below, each form's process is drawn as a
// pipe ("Leitung"): the joints are the stages, the number on a joint is how many requests stand there right now,
// and the pipe gets thinner where fewer requests move on.
frappe.pages["axtner-anfragen"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("Anfragen"), single_column: true });
	page.main.addClass("axo");
	page.axo = { days: 30, doctype: "" };
	page.set_secondary_action(__("Aktualisieren"), () => axoLoad(page), "refresh-cw");
	wrapper.axo_page = page;
};
frappe.pages["axtner-anfragen"].on_page_show = (wrapper) => axoLoad(wrapper.axo_page);

const axoEsc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
const axoIcon = (n, s = "sm") => frappe.utils.icon(n, s);
const axoMoney = (v) => format_currency(v || 0, "EUR", 0);
// Fixed colour per group of forms (never by rank), validated categorical order.
const AXO_GROUPS = [
	{ key: "verkauf", label: __("Anfragen"), color: "#2a6f97" },
	{ key: "wartung", label: __("Wartung & Service"), color: "#f47230" },
	{ key: "kontakt", label: __("Kontakt"), color: "#00b894" },
	{ key: "jobs", label: __("Bewerbungen"), color: "#f2a600" },
];
const axoGroupOf = (dt) =>
	dt === "Axtner Wartungsanfrage" ? "wartung" : dt === "Axtner Kontaktanfrage" ? "kontakt" : dt === "Axtner Job Application" ? "jobs" : "verkauf";

function axoLoad(page) {
	const st = page.axo;
	if (!page.main.children().length) page.main.html(`<div class="axo-loading">${__("Übersicht wird geladen …")}</div>`);
	page.main.css("opacity", 0.6);
	frappe.call("axtner_web.overview.get_leads_overview", { days: st.days, doctype: st.doctype || null }).then(({ message: d }) => {
		page.main.css("opacity", "").html(axoRender(d));
		axoBind(page);
		axoTimeline(page.main.find(".axo-timeline")[0], d);
	});
}

function axoHours(h) {
	if (h == null) return "–";
	if (h < 1) return __("{0} Min.", [Math.max(1, Math.round(h * 60))]);
	if (h < 48) return __("{0} Std.", [Math.round(h)]);
	return __("{0} Tage", [Math.round(h / 24)]);
}

function axoRender(d) {
	const k = d.kpis;
	const parts = [];
	parts.push(
		k.new
			? `<span class="is-alert">${k.new === 1 ? __("1 neue Anfrage wartet") : __("{0} neue Anfragen warten", [k.new])}</span> ${__("auf eine erste Antwort.")}`
			: __("Alle neuen Anfragen sind beantwortet.")
	);
	if (k.overdue) parts.push(`<span class="is-alert">${k.overdue === 1 ? __("1 Rückmeldung ist überfällig.") : __("{0} Rückmeldungen sind überfällig.", [k.overdue])}</span>`);
	else if (k.open) parts.push(k.open === 1 ? __("1 Vorgang ist in Bearbeitung.") : __("{0} Vorgänge sind in Bearbeitung.", [k.open]));
	const open = d.todos.filter((t) => !t.done);
	const days = [7, 30, 90, 365];

	return `
	<div class="axo-bar">
		<p class="axo-summary">${parts.join(" ")}</p>
		<div class="axo-filters">
			<div class="axo-seg" role="group" aria-label="${__("Zeitraum")}">
				${days.map((n) => `<button data-days="${n}" class="${d.days === n ? "is-on" : ""}" aria-pressed="${d.days === n}">${n === 365 ? __("1 Jahr") : __("{0} Tage", [n])}</button>`).join("")}
			</div>
			<select class="axo-select" aria-label="${__("Formular")}">
				<option value="">${__("Alle Formulare")}</option>
				${d.choices.map((c) => `<option value="${axoEsc(c.doctype)}" ${c.doctype === d.doctype ? "selected" : ""}>${axoEsc(c.label)}</option>`).join("")}
			</select>
		</div>
	</div>

	${
		open.length
			? `<div class="axo-setup">${__("Noch einzurichten:")} ${open.map((t) => `<button data-route='${axoEsc(JSON.stringify(t.route))}' title="${axoEsc(t.text)}">${axoEsc(t.title)}</button>`).join("")}</div>`
			: ""
	}

	<div class="axo-kpis" style="--cols:6">
		${axoKpi(__("Neu"), k.new, __("ohne erste Antwort"), k.new > 0)}
		${axoKpi(__("In Bearbeitung"), k.open, __("offene Vorgänge"))}
		${axoKpi(__("Überfällig"), k.overdue, __("Rückmeldung verpasst"), k.overdue > 0)}
		${axoKpi(__("Abschlussquote"), k.conversion == null ? "–" : `${k.conversion} %`, __("Aufträge / abgeschlossene"))}
		${axoKpi(__("Erste Antwort"), axoHours(k.response_hours), __("im Durchschnitt"))}
		${axoKpi(__("Offene Angebote"), axoMoney(k.quote_open), __("Summe „Angebot erstellt“"))}
	</div>

	<div class="axo-main">
		<div class="axo-col">
			<section class="axo-panel">
				<header>
					<h3>${__("Ablauf je Formular")}</h3>
					<div class="axo-flow-legend">
						<span><i class="axo-key-dot"></i>${__("Zahl = steht jetzt in dieser Stufe")}</span>
						<span><i class="axo-key-pipe"></i>${__("Leitung dünner = weniger kommen weiter")}</span>
					</div>
				</header>
				${axoFlow(d.forms)}
			</section>
			<section class="axo-panel">
				<header><h3>${__("Eingänge")}</h3><span>${d.days > 45 ? __("pro Woche") : __("pro Tag")}, ${__("{0} im Zeitraum", [k.total])}</span></header>
				<div class="axo-timeline"></div>
			</section>
		</div>
		<aside class="axo-col">
			<section class="axo-panel">
				<header><h3>${__("Heute zu tun")}</h3>${d.due.length + d.waiting.length ? `<span>${d.due.length + d.waiting.length}</span>` : ""}</header>
				${
					d.due.length || d.waiting.length
						? `<ul class="axo-list">${d.due.map((r) => axoRow(r, "due")).join("")}${d.waiting.map((r) => axoRow(r, "waiting")).join("")}</ul>`
						: `<p class="axo-empty">${__("Nichts fällig. Planen Sie bei einer Anfrage den nächsten Schritt, dann steht sie am richtigen Tag hier.")}</p>`
				}
			</section>
			<section class="axo-panel">
				<header><h3>${__("Neueste Eingänge")}</h3></header>
				${d.latest.length ? `<ul class="axo-list">${d.latest.map((r) => axoRow(r)).join("")}</ul>` : `<p class="axo-empty">${__("Keine Eingänge im gewählten Zeitraum.")}</p>`}
			</section>
	<section class="axo-panel">
			<header><h3>${__("Nicht zustande gekommen")}</h3></header>
			${
				d.lost.length
					? `<ul class="axo-list">${d.lost
							.map((r) => `<li><button data-doc="${axoEsc(r.doctype)}" data-name="${axoEsc(r.name)}"><span><b>${axoEsc(r.reason || __("ohne Grund"))}</b><small>${axoEsc(r.title)}, ${axoEsc(r.form)}</small></span></button></li>`)
							.join("")}</ul>`
					: `<p class="axo-empty">${__("Keine verlorenen Anfragen im Zeitraum.")}</p>`
			}
		</section>
		</aside>
	</div>

	<div class="axo-three axo-two">
		<section class="axo-panel">
			<header><h3>${__("Gesendet von Seite")}</h3></header>
			${axoBars(d.pages, __("Noch keine Daten im Zeitraum."))}
			${d.utm.length ? `<div class="axo-sub">${__("Kampagnen")}</div>${axoBars(d.utm)}` : ""}
		</section>
		<section class="axo-panel">
			<header><h3>${__("Postleitzahlen")}</h3></header>
			${axoBars(d.plz, __("Noch keine PLZ im Zeitraum."))}
			${d.outside.of ? `<p class="axo-note">${__("{0} von {1} Anfragen mit PLZ kommen von außerhalb des Einzugsgebiets.", [d.outside.count, d.outside.of])}</p>` : ""}
		</section>

	</div>`;
}

function axoKpi(label, value, hint, alert) {
	return `<div class="axo-kpi ${alert ? "is-alert" : ""}"><span class="axo-kpi-l">${axoEsc(label)}</span><span class="axo-kpi-v">${axoEsc(value)}</span><small>${axoEsc(hint)}</small></div>`;
}

/* Forms with the same stages share one block and one header row. */
function axoFlow(forms) {
	if (!forms.length) return `<p class="axo-empty">${__("Kein Formular gewählt.")}</p>`;
	const groups = [];
	forms.forEach((f) => {
		const key = f.stages.join("|");
		let g = groups.find((x) => x.key === key);
		if (!g) groups.push((g = { key, stages: f.stages.filter((s) => s !== f.lost), lost: f.lost, forms: [] }));
		g.forms.push(f);
	});
	return groups
		.map(
			(g) => `<div class="axo-group"><div class="axo-grid" style="--n:${g.stages.length}">
				<span class="axo-h">${__("Formular")}</span>
				<div class="axo-heads">${g.stages.map((s) => `<span>${axoEsc(s)}</span>`).join("")}</div>
				<span class="axo-h">${g.lost ? axoEsc(g.lost) : ""}</span>
				${g.forms.map((f) => axoFlowRow(f, g)).join("")}
			</div></div>`
		)
		.join("");
}

function axoFlowRow(f, g) {
	const now = Object.fromEntries(f.current.map((c) => [c.stage, c.count]));
	const reached = Object.fromEntries(f.funnel.map((c) => [c.stage, c.count]));
	const days = Object.fromEntries(f.stage_days.map((c) => [c.stage, c.days]));
	const nodes = g.stages
		.map((s, i) => {
			const isWon = s === f.won;
			const count = isWon ? f.won_count : now[s] || 0;
			const next = g.stages[i + 1];
			let seg = "";
			if (next) {
				const from = reached[s] || 0;
				const share = from ? (reached[next] || 0) / from : 0;
				seg = share > 0 ? `<span class="axo-seg-line" style="--w:${Math.round(3 + share * 9)}px"></span>` : `<span class="axo-seg-line is-dry"></span>`;
			}
			const tip = [
				isWon ? __("{0}: {1} im Zeitraum", [s, count]) : __("{0}: {1} stehen jetzt hier", [s, count]),
				reached[s] != null ? __("{0} haben diese Stufe im Zeitraum erreicht", [reached[s]]) : null,
				days[s] != null ? __("Ø {0} Tage in dieser Stufe", [days[s]]) : null,
			]
				.filter(Boolean)
				.join("\n");
			const cls = ["axo-node", count ? "" : "is-zero", isWon ? "is-won" : "", i === 0 && count && f.is_pipeline ? "is-new" : ""].join(" ");
			return `<button class="${cls}" data-list="${axoEsc(f.doctype)}" data-status="${axoEsc(s)}" title="${axoEsc(tip)}" aria-label="${axoEsc(tip)}">${seg}<span class="axo-dot">${count}</span></button>`;
		})
		.join("");
	const meta = [
		f.total === 1 ? __("1 Eingang") : __("{0} Eingänge", [f.total]),
		f.conversion == null ? null : __("{0} % Abschluss", [f.conversion]),
		f.response_hours == null ? null : __("1. Antwort {0}", [axoHours(f.response_hours)]),
	]
		.filter(Boolean)
		.join(", ");
	return `
		<button class="axo-name" data-list="${axoEsc(f.doctype)}" title="${axoEsc(__("Alle {0} anzeigen", [f.label]))}"><span class="axo-ic">${axoIcon(f.icon)}</span><span class="axo-name-t"><b>${axoEsc(f.label)}</b><small>${axoEsc(meta)}</small></span></button>
		<div class="axo-stages" style="--n:${g.stages.length}">${nodes}</div>
		${g.lost ? `<button class="axo-lost" data-list="${axoEsc(f.doctype)}" data-status="${axoEsc(g.lost)}" title="${axoEsc(__("{0} im Zeitraum", [g.lost]))}">${f.lost_count}</button>` : "<span></span>"}`;
}

function axoRow(r, kind) {
	const place = [r.plz, r.place].filter(Boolean).join(" ");
	const meta = [r.form, place, r.outside ? __("außerhalb") : null, kind === "due" ? r.next_step : null, kind === "due" ? r.assigned : null].filter(Boolean).map(axoEsc).join(", ");
	let right = `<span class="axo-chip ${r.is_new ? "is-new" : ""}">${axoEsc(r.status)}</span>`;
	if (kind === "due")
		right = `<span class="axo-right ${r.overdue ? "is-alert" : ""}">${r.overdue ? __("überfällig") : frappe.datetime.str_to_user(r.next_contact_on) === frappe.datetime.str_to_user(frappe.datetime.get_today()) ? __("heute") : __("morgen")}</span>`;
	if (kind === "waiting") right = `<span class="axo-right is-alert">${__("wartet {0}", [frappe.datetime.prettyDate(r.creation)])}</span>`;
	return `<li><button data-doc="${axoEsc(r.doctype)}" data-name="${axoEsc(r.name)}"><span><b>${axoEsc(r.title)}</b><small>${meta}</small></span>${right}</button></li>`;
}

function axoBars(rows, empty) {
	if (!rows.length) return empty ? `<p class="axo-empty">${axoEsc(empty)}</p>` : "";
	const max = Math.max(...rows.map((r) => r[1]));
	return `<ul class="axo-bars">${rows
		.map(([label, n]) => `<li title="${axoEsc(label)}: ${n}"><span class="axo-bar-label">${axoEsc(label)}</span><b>${n}</b><span class="axo-track"><span class="axo-fill" style="width:${Math.round((100 * n) / max)}%"></span></span></li>`)
		.join("")}</ul>`;
}

function axoTimeline(el, d) {
	if (!el) return;
	const groups = AXO_GROUPS.map((g) => ({ ...g, values: d.timeline.labels.map(() => 0) }));
	d.timeline.series.forEach((s) => {
		const form = d.forms.find((f) => f.label === s.name);
		const g = groups.find((x) => x.key === axoGroupOf(form && form.doctype));
		s.values.forEach((v, i) => (g.values[i] += v));
	});
	const used = groups.filter((g) => g.values.some(Boolean));
	if (!used.length) {
		el.innerHTML = `<p class="axo-empty">${__("Keine Eingänge im gewählten Zeitraum.")}</p>`;
		return;
	}
	new frappe.Chart(el, {
		type: "bar",
		height: 200,
		colors: used.map((g) => g.color),
		axisOptions: { xIsSeries: 1, xAxisMode: "tick", yAxisMode: "span" },
		barOptions: { stacked: 1, spaceRatio: 0.35 },
		tooltipOptions: { formatTooltipY: (v) => (v ? __("{0} Eingänge", [v]) : "") },
		data: { labels: d.timeline.labels, datasets: used.map((g) => ({ name: g.label, values: g.values })) },
	});
}

function axoBind(page) {
	const $root = page.main;
	$root.off(".axo");
	$root.on("click.axo", "[data-days]", (e) => {
		page.axo.days = Number(e.currentTarget.dataset.days);
		axoLoad(page);
	});
	$root.on("change.axo", ".axo-select", (e) => {
		page.axo.doctype = e.currentTarget.value;
		axoLoad(page);
	});
	$root.on("click.axo", "[data-list]", (e) => {
		const el = e.currentTarget;
		frappe.set_route("List", el.dataset.list, el.dataset.status ? { status: el.dataset.status } : {});
	});
	$root.on("click.axo", "[data-doc]", (e) => frappe.set_route("Form", e.currentTarget.dataset.doc, e.currentTarget.dataset.name));
	$root.on("click.axo", "[data-route]", (e) => frappe.set_route(...JSON.parse(e.currentTarget.dataset.route)));
}
