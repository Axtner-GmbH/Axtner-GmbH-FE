// Axtner Desk additions (loaded once via app_include_js):
//  1. every form DocType (Anfragen, Bewerbungen): a summary header with stage stepper, contact buttons and next step
//  2. list colours per stage
//  3. News and Ratgeber: publish checklist and "Auf der Website ansehen"
(function () {
	const esc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
	const icon = (n, s = "sm") => frappe.utils.icon(n, s);

	// fields that are shown elsewhere in the header (or are bookkeeping), not under "Angaben"
	const SYSTEM = new Set([
		"status", "assigned_to_user", "next_contact_on", "next_step", "quote_amount", "lost_reason", "outside_service_area",
		"landing_page", "lead_title", "first_response_on", "closed_on", "notizen", "status_log", "datenschutz", "consent_timestamp",
		"consent_text_version", "consent_text", "utm_source", "utm_medium", "utm_campaign", "answers_json",
		"anrede", "vorname", "nachname", "full_name", "email", "telefon", "kontakt", "strasse", "hausnummer", "plz", "ort", "stadt",
		"nachricht", "price_min", "price_max", "room_plan", "schaetzung", "zusammenfassung", "antworten", "lebenslauf", "job_opening",
	]);
	const VALUE_TYPES = new Set(["Data", "Select", "Int", "Float", "Currency", "Small Text", "Text", "Check", "Date", "Link"]);

	function register() {
		const forms = (frappe.boot && frappe.boot.axtner_forms) || {};
		Object.keys(forms).forEach((dt) => {
			frappe.ui.form.on(dt, { refresh: renderLead, status: renderLead, next_contact_on: renderLead });
			frappe.listview_settings[dt] = Object.assign(frappe.listview_settings[dt] || {}, {
				add_fields: ["status", "outside_service_area"],
				get_indicator(doc) {
					const p = forms[dt].pipeline;
					const color = doc.status === p.stages[0] ? "red" : doc.status === p.won ? "green" : doc.status === p.lost ? "gray" : "blue";
					return [__(doc.status), color, `status,=,${doc.status}`];
				},
			});
		});
		["Axtner News Article", "Axtner Ratgeber Article"].forEach((dt) => {
			const live = (frm) => renderPublish(frm);
			const events = { refresh: live, published: live, title: live, description: live, h1: live, excerpt: live, cover: live, cover_src: live, cover_alt: live, content: live, image: live, image_name: live, image_alt: live, author: live, reviewer: live, sections_on_form_rendered: live, slug: live, cluster: live };
			frappe.ui.form.on(dt, events);
		});
		frappe.ui.form.on("Axtner Article Section", { section_type: (frm) => renderPublish(frm), sections_remove: (frm) => renderPublish(frm) });
	}

	/* ───────── 1. Anfragen ───────── */
	function renderLead(frm) {
		const $wrap = $(frm.layout.wrapper);
		$wrap.find(".axl-head").remove();
		const cfg = (frappe.boot.axtner_forms || {})[frm.doctype];
		if (!cfg || frm.is_new()) return;
		const d = frm.doc;
		const p = cfg.pipeline;
		const steps = p.stages.filter((s) => s !== p.lost);
		const current = steps.indexOf(d.status);
		const lost = p.lost && d.status === p.lost;
		const name = [d.vorname, d.nachname].filter(Boolean).join(" ") || d.full_name || d.email || d.kontakt || d.name;
		const phone = d.telefon || (d.kontakt && !d.kontakt.includes("@") ? d.kontakt : "");
		const mail = d.email || (d.kontakt && d.kontakt.includes("@") ? d.kontakt : "");
		const address = [[d.strasse, d.hausnummer].filter(Boolean).join(" "), [d.plz, d.ort || d.stadt].filter(Boolean).join(" ")].filter(Boolean).join(", ");
		const today = frappe.datetime.get_today();
		const overdue = d.next_contact_on && d.next_contact_on < today && !(d.status === p.won || lost);

		const html = `<div class="axl-head">
			<div class="axl-top">
				<div class="axl-who">
					<div class="axl-form">${esc(cfg.label)} · ${esc(d.name)} · ${__("eingegangen {0}", [esc(frappe.datetime.prettyDate(d.creation))])}</div>
					<h2>${esc(name)}</h2>
					<div class="axl-contact">
						${address ? `<span>${icon("map-pin")} ${esc(address)}</span>` : ""}
						${d.outside_service_area ? `<span class="axl-flag">${__("außerhalb des Einzugsgebiets")}</span>` : ""}
						${phone ? `<span>${icon("phone")} ${esc(phone)}</span>` : ""}
						${mail ? `<span>${icon("mail")} ${esc(mail)}</span>` : ""}
					</div>
				</div>
				<div class="axl-actions">
					${phone ? `<a class="btn btn-default btn-sm" href="tel:${esc(phone.replace(/[^+\d]/g, ""))}">${icon("phone")} ${__("Anrufen")}</a>` : ""}
					${mail ? `<button class="btn btn-default btn-sm" data-axl="mail">${icon("mail")} ${__("E-Mail schreiben")}</button>` : ""}
				</div>
			</div>

			<ol class="axl-steps ${lost ? "is-lost" : ""}" aria-label="${__("Ablauf")}">
				${steps
					.map((s, i) => {
						const state = lost ? "" : i < current ? "is-done" : i === current ? "is-current" : "";
						return `<li class="${state}"><button data-axl="stage" data-stage="${esc(s)}" ${i === current && !lost ? 'aria-current="step"' : ""}>
							<span class="axl-dot">${i < current && !lost ? icon("check") : i + 1}</span><span>${esc(s)}</span></button></li>`;
					})
					.join("")}
				${p.lost ? `<li class="axl-lost ${lost ? "is-current" : ""}"><button data-axl="lost"><span class="axl-dot">${icon("x")}</span><span>${esc(p.lost)}</span></button></li>` : ""}
			</ol>
			${lost && d.lost_reason ? `<div class="axl-note is-lost"><b>${__("Grund")}:</b> ${esc(d.lost_reason)}</div>` : ""}

			<div class="axl-body">
				<div class="axl-main">
					${summary(frm)}
					${d.nachricht ? `<div class="axl-block"><h4>${__("Nachricht")}</h4><blockquote>${esc(d.nachricht).replace(/\n/g, "<br>")}</blockquote></div>` : ""}
				</div>
				<aside class="axl-side">
					${
						p.lost
							? `<div class="axl-next ${overdue ? "is-over" : ""}">
						<h4>${__("Nächster Schritt")}</h4>
						${
							d.next_contact_on || d.next_step
								? `<p><b>${esc(d.next_step || __("Melden"))}</b><br>${d.next_contact_on ? (overdue ? __("überfällig seit {0}", [frappe.datetime.str_to_user(d.next_contact_on)]) : __("am {0}", [frappe.datetime.str_to_user(d.next_contact_on)])) : ""}</p>`
								: `<p class="axl-muted">${__("Noch nichts geplant.")}</p>`
						}
						<button class="btn btn-xs btn-default" data-axl="plan">${__("Nächsten Schritt planen")}</button>
					</div>`
							: ""
					}
					<dl class="axl-facts">
						<dt>${__("Zuständig")}</dt><dd>${d.assigned_to_user ? esc(frappe.user.full_name(d.assigned_to_user)) : `<button class="btn btn-xs btn-default" data-axl="me">${__("Mir zuweisen")}</button>`}</dd>
						${d.first_response_on ? `<dt>${__("Erste Reaktion")}</dt><dd>${esc(frappe.datetime.prettyDate(d.first_response_on))}</dd>` : ""}
						${d.quote_amount ? `<dt>${__("Angebot")}</dt><dd>${format_currency(d.quote_amount, "EUR", 0)}</dd>` : ""}
						${d.landing_page ? `<dt>${__("Gesendet von")}</dt><dd>${esc(d.landing_page)}</dd>` : ""}
						${d.utm_source ? `<dt>${__("Kampagne")}</dt><dd>${esc([d.utm_source, d.utm_medium, d.utm_campaign].filter(Boolean).join(" / "))}</dd>` : ""}
					</dl>
				</aside>
			</div>
		</div>`;
		$wrap.prepend(html);
		const $h = $wrap.find(".axl-head");
		$h.on("click", "[data-axl=stage]", (e) => setStatus(frm, e.currentTarget.dataset.stage));
		$h.on("click", "[data-axl=lost]", () => markLost(frm, p.lost));
		$h.on("click", "[data-axl=plan]", () => planNext(frm));
		$h.on("click", "[data-axl=me]", () => frm.set_value("assigned_to_user", frappe.session.user).then(() => frm.save()));
		$h.on("click", "[data-axl=mail]", () => new frappe.views.CommunicationComposer({ doc: d, frm, recipients: mail, subject: `${cfg.label}: ${d.lead_title || d.name}` }));
	}

	function summary(frm) {
		const d = frm.doc;
		const rows = [];
		(d.antworten || []).forEach((a) => a.answer && rows.push([a.question, a.answer]));
		frm.meta.fields.forEach((df) => {
			if (SYSTEM.has(df.fieldname) || !VALUE_TYPES.has(df.fieldtype) || df.hidden) return;
			const v = d[df.fieldname];
			if (v === undefined || v === null || v === "" || (df.fieldtype === "Check" && !v)) return;
			rows.push([df.label, df.fieldtype === "Check" ? __("Ja") : df.fieldtype === "Date" ? frappe.datetime.str_to_user(v) : v]);
		});
		const extra = [];
		if (d.price_min || d.price_max) {
			extra.push(`<div class="axl-estimate"><span>${__("Geschätzter Kostenrahmen")}</span><b>${format_currency(d.price_min, "EUR", 0)} – ${format_currency(d.price_max, "EUR", 0)}</b></div>`);
		}
		if (d.room_plan) {
			extra.push(`<div class="axl-estimate"><span>${__("3D-Planung")}</span><b><a href="/desk/axtner-room-plan/${encodeURIComponent(d.room_plan)}">${esc(d.room_plan)}</a></b>${d.schaetzung ? `<small>${__("geschätzt {0}", [format_currency(d.schaetzung, "EUR", 0)])}</small>` : ""}</div>`);
		}
		if (d.zusammenfassung) extra.push(`<div class="axl-block"><h4>${__("Räume und Produkte")}</h4><p>${esc(d.zusammenfassung).replace(/\n/g, "<br>")}</p></div>`);
		if (d.lebenslauf) extra.push(`<div class="axl-estimate"><span>${__("Unterlagen")}</span><b><a href="${esc(d.lebenslauf)}" target="_blank" rel="noopener">${__("Lebenslauf öffnen")}</a></b></div>`);
		if (d.job_opening) extra.push(`<div class="axl-estimate"><span>${__("Ausschreibung")}</span><b><a href="/desk/axtner-job-opening/${encodeURIComponent(d.job_opening)}">${esc(d.job_opening)}</a></b></div>`);
		return `${extra.join("")}${
			rows.length
				? `<div class="axl-block"><h4>${__("Angaben")}</h4><dl class="axl-answers">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>`
				: ""
		}`;
	}

	function setStatus(frm, stage) {
		if (frm.doc.status === stage) return;
		frm.set_value("status", stage).then(() => frm.save());
	}

	function markLost(frm, lost) {
		frappe.prompt(
			[{ fieldname: "reason", fieldtype: "Small Text", label: __("Grund"), reqd: 1, description: __("z. B. zu teuer, anderer Anbieter, Projekt verschoben") }],
			(v) => frm.set_value({ status: lost, lost_reason: v.reason }).then(() => frm.save()),
			__("Warum ist es nicht zustande gekommen?"),
			__("Speichern")
		);
	}

	function planNext(frm) {
		frappe.prompt(
			[
				{ fieldname: "next_step", fieldtype: "Data", label: __("Was ist zu tun?"), default: frm.doc.next_step, description: __("z. B. Rückruf, Termin vor Ort, Angebot nachfassen") },
				{ fieldname: "next_contact_on", fieldtype: "Date", label: __("Wann?"), reqd: 1, default: frm.doc.next_contact_on || frappe.datetime.add_days(frappe.datetime.get_today(), 2) },
				{ fieldname: "assigned_to_user", fieldtype: "Link", options: "User", label: __("Wer?"), default: frm.doc.assigned_to_user || frappe.session.user },
			],
			(v) => frm.set_value(v).then(() => frm.save()),
			__("Nächsten Schritt planen"),
			__("Speichern")
		);
	}

	/* ───────── 3. News and Ratgeber ───────── */
	function renderPublish(frm) {
		const field = frm.fields_dict.preview_html;
		if (!field) return;
		const d = frm.doc;
		const news = frm.doctype === "Axtner News Article";
		const len = (s) => (s || "").trim().length;
		const sections = (d.sections || []).filter((s) => s.section_type).length;
		const checks = news
			? [
					[len(d.title) > 0, __("Titel")],
					[len(d.excerpt) > 0, __("Anreißer")],
					[Boolean(d.cover || d.cover_src), __("Titelbild")],
					[len(d.cover_alt) > 0, __("Bildbeschreibung")],
					[len((d.content || "").replace(/<[^>]*>/g, "")) > 0, __("Text")],
					[len(d.description || d.excerpt) >= 120 && len(d.description || d.excerpt) <= 165, __("Beschreibung bei Google: {0} von 120–165 Zeichen", [len(d.description || d.excerpt)]), true],
			  ]
			: [
					[len(d.title) >= 30 && len(d.title) <= 65, __("Titel bei Google: {0} von 30–65 Zeichen", [len(d.title)])],
					[len(d.description) >= 120 && len(d.description) <= 165, __("Beschreibung bei Google: {0} von 120–165 Zeichen", [len(d.description)])],
					[len(d.lead) > 0, __("Kurz beantwortet")],
					[Boolean(d.image || d.image_name) && len(d.image_alt) > 0, __("Titelbild mit Bildbeschreibung")],
					[sections >= 3, __("Inhalt: {0} Abschnitte (mind. 3)", [sections])],
					[Boolean(d.author && d.reviewer), __("Autor und fachliche Prüfung")],
			  ];
		const website = (frappe.boot.axtner_website || "").replace(/\/$/, "");
		const path = d.slug ? (news ? `/news/${d.slug}` : `/${d.slug}`) : "";
		const ready = checks.every(([ok, , hint]) => ok || hint);
		const state = d.published && !frm.is_new() ? (website && path ? `<a href="${esc(website + path)}" target="_blank" rel="noopener">${__("Online: {0}", [esc(path)])} ${icon("external-link")}</a>` : __("Online unter {0}", [esc(path)])) : ready ? __("Bereit zum Veröffentlichen: „Veröffentlicht“ anhaken und speichern.") : __("Entwurf – noch nicht auf der Website.");
		field.$wrapper.html(`<div class="axp ${d.published ? "is-live" : ""}">
			<div class="axp-state">${icon(d.published ? "globe" : "file-pen")}<span>${state}</span></div>
			<ul>${checks.map(([ok, label, hint]) => `<li class="${ok ? "is-ok" : hint ? "is-hint" : ""}">${icon(ok ? "check" : hint ? "info" : "circle")}<span>${esc(label)}</span></li>`).join("")}</ul>
		</div>`);
	}

	if (frappe.boot && frappe.boot.axtner_forms) register();
	else $(document).on("app_ready", register);
})();
