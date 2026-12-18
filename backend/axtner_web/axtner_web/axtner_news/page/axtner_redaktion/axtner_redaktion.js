// Redaktion: what is online, what is still a draft, what needs a check – for News and Ratgeber side by side.
frappe.pages["axtner-redaktion"].on_page_load = function (wrapper) {
	const page = frappe.ui.make_app_page({ parent: wrapper, title: __("Redaktion"), single_column: true });
	page.main.addClass("axo");
	page.set_primary_action(__("Neuer News-Beitrag"), () => frappe.new_doc("Axtner News Article"), "plus");
	page.add_inner_button(__("Neuer Ratgeber-Artikel"), () => frappe.new_doc("Axtner Ratgeber Article"));
	page.set_secondary_action(__("Aktualisieren"), () => axrLoad(page), "refresh-cw");
	wrapper.axr_page = page;
};
frappe.pages["axtner-redaktion"].on_page_show = (wrapper) => axrLoad(wrapper.axr_page);

const axrEsc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
const axrDate = (d) => (d ? frappe.datetime.str_to_user(d) : "–");

function axrLoad(page) {
	if (!page.main.children().length) page.main.html(`<div class="axo-loading">${__("Übersicht wird geladen …")}</div>`);
	frappe.call("axtner_web.overview.get_editorial_overview").then(({ message: d }) => {
		page.main.html(axrRender(d));
		const $root = page.main;
		$root.off(".axr");
		$root.on("click.axr", "[data-doc]", (e) => frappe.set_route("Form", e.currentTarget.dataset.doc, e.currentTarget.dataset.name));
		$root.on("click.axr", "[data-list]", (e) => {
			const el = e.currentTarget;
			frappe.set_route("List", el.dataset.list, el.dataset.filter ? JSON.parse(el.dataset.filter) : {});
		});
		$root.on("click.axr", "[data-route]", (e) => frappe.set_route(...JSON.parse(e.currentTarget.dataset.route)));
	});
}

function axrRender(d) {
	const n = d.news;
	const r = d.ratgeber;
	const open = d.todos.filter((t) => !t.done);
	const drafts = (n ? n.draft_count : 0) + (r ? r.draft_count : 0);
	const summary = [
		drafts ? (drafts === 1 ? __("1 Entwurf ist noch nicht veröffentlicht.") : __("{0} Entwürfe sind noch nicht veröffentlicht.", [drafts])) : __("Keine offenen Entwürfe."),
		r && r.stale_count ? (r.stale_count === 1 ? __("1 Ratgeber-Artikel wurde über ein Jahr nicht aktualisiert.") : __("{0} Ratgeber-Artikel wurden über ein Jahr nicht aktualisiert.", [r.stale_count])) : null,
	].filter(Boolean);

	return `
	<div class="axo-bar"><p class="axo-summary">${summary.map(axrEsc).join(" ")}</p></div>

	${
		open.length
			? `<div class="axo-setup">${__("Noch zu erledigen:")} ${open.map((t) => `<button data-route='${axrEsc(JSON.stringify(t.route))}' title="${axrEsc(t.text)}">${axrEsc(t.title)}</button>`).join("")}</div>`
			: ""
	}

	<div class="axo-kpis" style="--cols:4">
		${n ? axrKpi(__("News online"), n.published, n.last ? __("zuletzt am {0}", [axrDate(n.last)]) : __("noch keine"), "Axtner News Article", { published: 1 }) : ""}
		${n ? axrKpi(__("News diesen Monat"), n.this_month, __("veröffentlicht"), "Axtner News Article", { published: 1 }) : ""}
		${r ? axrKpi(__("Ratgeber online"), r.published, __("{0} Themen", [r.clusters.length]), "Axtner Ratgeber Article", { published: 1 }) : ""}
		${r ? axrKpi(__("Zu prüfen"), r.stale_count, __("älter als 12 Monate"), "Axtner Ratgeber Article", { published: 1 }, r.stale_count > 0) : ""}
	</div>

	<div class="axo-three axr-cols">
		${n ? axrNews(n) : ""}
		${r ? axrRatgeber(r) : ""}
	</div>`;
}

function axrKpi(label, value, hint, doctype, filter, alert) {
	return `<button class="axo-kpi ${alert ? "is-alert" : ""}" data-list="${axrEsc(doctype)}" data-filter='${axrEsc(JSON.stringify(filter))}'><span class="axo-kpi-l">${axrEsc(label)}</span><span class="axo-kpi-v">${axrEsc(value)}</span><small>${axrEsc(hint)}</small></button>`;
}

function axrNews(n) {
	const row = (x, draft) => {
		const date = x.date ? frappe.datetime.str_to_obj(x.date) : null;
		const thumb = x.image ? `<span class="axo-thumb" style="background-image:url('${encodeURI(x.image)}')"></span>` : `<span class="axo-thumb is-empty" title="${axrEsc(__("Kein Titelbild"))}">${frappe.utils.icon("image", "sm")}</span>`;
		return `<li><button data-doc="Axtner News Article" data-name="${axrEsc(x.name)}">
			<span class="axo-date">${date ? `<b>${date.getDate()}.${date.getMonth() + 1}.</b>${date.getFullYear()}` : "–"}</span>
			${thumb}
			<span><b>${axrEsc(x.title)}</b><small>${axrEsc(x.category || "")}</small></span>
			${draft ? `<span class="axo-chip is-draft">${__("Entwurf")}</span>` : "<span></span>"}
		</button></li>`;
	};
	return `<section class="axo-panel">
		<header><h3>${__("News")}</h3><button class="axo-right" data-list="Axtner News Article">${__("Alle {0} anzeigen", [n.published + n.draft_count])}</button></header>
		${n.drafts.length ? `<div class="axo-sub">${__("Entwürfe")}</div><ul class="axo-list axo-news">${n.drafts.map((x) => row(x, true)).join("")}</ul>` : ""}
		<div class="axo-sub">${__("Zuletzt veröffentlicht")}</div>
		${n.latest.length ? `<ul class="axo-list axo-news">${n.latest.map((x) => row(x, false)).join("")}</ul>` : `<p class="axo-empty">${__("Noch keine News online. Legen Sie oben den ersten Beitrag an.")}</p>`}
	</section>`;
}

function axrRatgeber(r) {
	const max = Math.max(1, ...r.clusters.map((c) => c.published + c.drafts));
	const list = (rows, meta, draft) =>
		`<ul class="axo-list">${rows
			.map(
				(x) => `<li><button data-doc="Axtner Ratgeber Article" data-name="${axrEsc(x.name)}"><span><b>${axrEsc(x.title)}</b><small>${axrEsc(meta(x))}</small></span>${
					draft ? `<span class="axo-chip is-draft">${__("Entwurf")}</span>` : ""
				}</button></li>`
			)
			.join("")}</ul>`;
	return `<section class="axo-panel">
		<header><h3>${__("Ratgeber")}</h3><button class="axo-right" data-list="Axtner Ratgeber Article">${__("Alle {0} anzeigen", [r.published + r.draft_count])}</button></header>
		<ul class="axo-bars">${r.clusters
			.map(
				(c) => `<li title="${axrEsc(c.name)}: ${c.published} ${__("online")}, ${c.drafts} ${__("Entwürfe")}"><span class="axo-bar-label">${axrEsc(c.name)}</span><b>${c.published}</b>
				<span class="axo-track"><span class="axo-fill" style="width:${(100 * c.published) / max}%"></span>${c.drafts ? `<span class="axo-fill is-draft" style="width:${(100 * c.drafts) / max}%"></span>` : ""}</span></li>`
			)
			.join("")}</ul>
		${r.unconfirmed_reviewer ? `<p class="axo-note">${__("{0} Artikel nennen einen fachlichen Prüfer, der noch nicht bestätigt ist.", [r.unconfirmed_reviewer])}</p>` : ""}
		${r.drafts.length ? `<div class="axo-sub" style="margin-top:16px">${__("Entwürfe")}</div>${list(r.drafts, (x) => "/" + x.slug, true)}` : ""}
		${r.stale.length ? `<div class="axo-sub" style="margin-top:16px">${__("Lange nicht aktualisiert")}</div>${list(r.stale, (x) => __("zuletzt {0}", [axrDate(x.updated_on)]))}` : ""}
		<div class="axo-sub" style="margin-top:16px">${__("Zuletzt bearbeitet")}</div>
		${list(r.latest.slice(0, 5), (x) => "/" + x.slug)}
	</section>`;
}
