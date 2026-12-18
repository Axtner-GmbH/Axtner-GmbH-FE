// Product form: one stage on top shows the main photo, every further photo and the 3D model the website and the
// planner use (procedural shape, or the uploaded GLB scaled to the dimensions). Several photos can be uploaded at once.
const AXPR_SHAPES = {
	bathtub: "Badewanne (Einbau)",
	"bathtub-freestanding": "Badewanne (freistehend)",
	shower: "Dusche mit Glaswand",
	"shower-tray": "Duschfläche",
	"shower-column": "Duschsystem",
	basin: "Waschtisch",
	vanity: "Waschtisch mit Unterschrank",
	mirror: "Spiegel",
	toilet: "WC",
	bidet: "Bidet",
	tap: "Armatur (stehend)",
	"tap-wall": "Armatur (Wand)",
	"tap-floor": "Armatur (Boden)",
	accessory: "Accessoire",
	"flush-plate": "Betätigungsplatte",
	radiator: "Heizkörper",
	cabinet: "Schrank",
	box: "Quader",
	bed: "Bett",
	sofa: "Sofa",
	table: "Tisch",
	chair: "Stuhl",
	plant: "Pflanze",
	rug: "Teppich",
	"lamp-ceiling": "Deckenleuchte",
	"lamp-pendant": "Pendelleuchte",
	"lamp-wall": "Wandleuchte",
	spot: "Einbaustrahler",
	picture: "Bild",
	shelf: "Regal",
	"kitchen-base": "Küchenunterschrank",
	"kitchen-wall": "Küchenhängeschrank",
};
const AXPR_MOUNT = { floor: "steht am Boden", wall: "an der Wand", ceiling: "an der Decke", corner: "in der Ecke" };
const AXPR_3D_KEYS = ["shape", "width", "depth", "height", "glb"];

frappe.ui.form.on("Axtner Product", {
	refresh(frm) {
		frm.axpr = frm.axpr || { view: null };
		axprRender(frm);
	},
	image: (frm) => axprRender(frm),
	image_alt: (frm) => axprRender(frm),
	shape: (frm) => axprUpdate3d(frm),
	width: (frm) => axprUpdate3d(frm),
	depth: (frm) => axprUpdate3d(frm),
	height: (frm) => axprUpdate3d(frm),
	glb(frm) {
		if (frm.doc.glb && !/\.glb$/i.test(frm.doc.glb)) frappe.msgprint(__("Bitte laden Sie das 3D-Modell als .glb-Datei hoch. Andere Formate (z. B. .3ds, .obj) werden vorher umgewandelt."));
		axprRender(frm);
	},
});
frappe.ui.form.on("Axtner Product Image", {
	image: (frm) => axprRender(frm),
	alt: (frm) => axprRender(frm),
	gallery_remove: (frm) => axprRender(frm),
	gallery_move: (frm) => axprRender(frm),
});
frappe.ui.form.on("Axtner Product Variant", { color: (frm) => axprUpdate3d(frm), variants_remove: (frm) => axprUpdate3d(frm) });

function axprPhotos(frm) {
	const d = frm.doc;
	const list = [];
	if (d.image) list.push({ src: d.image, alt: d.image_alt || d.product_name, main: true });
	(d.gallery || []).forEach((g) => g.image && list.push({ src: g.image, alt: g.alt || "", row: g.name }));
	return list;
}

function axprProps(frm) {
	const d = frm.doc;
	return {
		shape: d.shape || "box",
		width: d.width || 600,
		depth: d.depth || 400,
		height: d.height || 600,
		color: ((d.variants || [])[0] || {}).color || "#f4f2ee",
		glb: d.glb && /\.glb$/i.test(d.glb) ? d.glb : undefined,
	};
}

function axprRender(frm) {
	const field = frm.get_field("preview_html");
	if (!field) return;
	const esc = (v) => frappe.utils.escape_html(v == null ? "" : String(v));
	const d = frm.doc;
	const photos = axprPhotos(frm);
	const st = frm.axpr;
	if (st.view == null || (st.view !== "3d" && !photos[st.view])) st.view = photos.length ? 0 : "3d";
	axprUnmount(frm);

	const model = d.glb
		? __("Herstellermodell (GLB), auf die Maße skaliert")
		: __("Grundform „{0}“", [AXPR_SHAPES[d.shape] || d.shape || "–"]);
	const dims = d.width && d.depth && d.height ? `${d.width} × ${d.depth} × ${d.height} mm` : __("Maße fehlen");
	const site = (frappe.boot.axtner_website || "").replace(/\/$/, "");
	const live = site && d.slug && d.show_on_website && !d.hidden && !frm.is_new();

	const thumbs = photos
		.map(
			(p, i) => `<button type="button" class="axpr-thumb ${st.view === i ? "is-on" : ""}" data-view="${i}" title="${esc(p.alt || __("ohne Bildbeschreibung"))}" aria-label="${esc(
				p.main ? __("Hauptbild") : __("Bild {0}", [i + 1])
			)}"><img src="${esc(p.src)}" alt="" loading="lazy">${p.main ? `<span>${__("Haupt")}</span>` : ""}${p.alt || p.main ? "" : `<i title="${esc(__("Bildbeschreibung fehlt"))}"></i>`}</button>`
		)
		.join("");

	field.$wrapper.html(`
		<div class="axpr">
			<div class="axpr-stage" data-stage>
				${st.view === "3d" ? `<div class="axpr-3d"><div class="axpr-loading">${__("3D-Ansicht wird geladen …")}</div></div>` : axprPhoto(photos[st.view], esc)}
			</div>
			<div class="axpr-side">
				<div class="axpr-thumbs">
					${thumbs}
					<button type="button" class="axpr-thumb axpr-thumb-3d ${st.view === "3d" ? "is-on" : ""}" data-view="3d" aria-label="${__("3D-Ansicht")}"><b>3D</b></button>
					<button type="button" class="axpr-thumb axpr-add" data-add title="${__("Weitere Bilder hochladen")}" aria-label="${__("Bilder hochladen")}">+</button>
				</div>
				<dl class="axpr-facts">
					<dt>${__("Maße (B × T × H)")}</dt><dd>${esc(dims)}${d.approx_dimensions ? ` <small>${__("Richtwerte")}</small>` : ""}</dd>
					<dt>${__("Montage")}</dt><dd>${esc(AXPR_MOUNT[d.mount] || "–")}${d.mount === "wall" && d.elevation ? `, ${__("Unterkante {0} mm", [d.elevation])}` : ""}</dd>
					<dt>${__("3D im Planer")}</dt><dd>${esc(model)}</dd>
					<dt>${__("Bilder")}</dt><dd>${photos.length ? __("{0} Bild(er)", [photos.length]) : `<span class="axpr-warn">${__("noch kein Bild")}</span>`}${
						photos.some((p) => !p.main && !p.alt) ? `, <span class="axpr-warn">${__("Bildbeschreibung fehlt")}</span>` : ""
					}</dd>
				</dl>
				<div class="axpr-actions">
					<button type="button" class="btn btn-default btn-xs" data-add>${__("Bilder hochladen")}</button>
					${live ? `<a class="btn btn-default btn-xs" href="${esc(site)}/produkte/${esc(d.slug)}" target="_blank" rel="noopener">${__("Auf der Website ansehen")}</a>` : ""}
				</div>
			</div>
		</div>`);

	field.$wrapper.off(".axpr");
	field.$wrapper.on("click.axpr", "[data-view]", (e) => {
		const v = e.currentTarget.dataset.view;
		st.view = v === "3d" ? "3d" : +v;
		axprRender(frm);
	});
	field.$wrapper.on("click.axpr", "[data-add]", () => axprUpload(frm));
	field.$wrapper.on("click.axpr", "[data-main]", (e) => axprMakeMain(frm, e.currentTarget.dataset.main));
	if (st.view === "3d") axprMount3d(frm);
}

function axprPhoto(p, esc) {
	return `<figure class="axpr-photo"><img src="${esc(p.src)}" alt="${esc(p.alt)}"><figcaption>${
		p.alt ? esc(p.alt) : `<span class="axpr-warn">${__("Bildbeschreibung fehlt: in der Tabelle „Weitere Bilder“ ergänzen")}</span>`
	}${p.main ? "" : ` <button type="button" class="btn btn-link btn-xs" data-main="${esc(p.row)}">${__("Als Hauptbild verwenden")}</button>`}</figcaption></figure>`;
}

/* Swap a gallery photo with the main photo (both keep their descriptions). */
function axprMakeMain(frm, rowName) {
	const row = (frm.doc.gallery || []).find((g) => g.name === rowName);
	if (!row) return;
	const old = { image: frm.doc.image, alt: frm.doc.image_alt };
	frm.set_value("image", row.image);
	frm.set_value("image_alt", row.alt || "");
	if (old.image) {
		frappe.model.set_value(row.doctype, row.name, "image", old.image);
		frappe.model.set_value(row.doctype, row.name, "alt", old.alt || "");
	} else {
		frm.get_field("gallery").grid.grid_rows_by_docname[row.name].remove();
	}
	frm.axpr.view = 0;
	frm.refresh_field("gallery");
	axprRender(frm);
}

function axprUpload(frm) {
	new frappe.ui.FileUploader({
		doctype: frm.doctype,
		docname: frm.is_new() ? null : frm.doc.name,
		folder: "Home/Attachments",
		allow_multiple: true,
		restrictions: { allowed_file_types: ["image/*"] },
		on_success(file) {
			if (!frm.doc.image) {
				frm.set_value("image", file.file_url);
			} else {
				frm.add_child("gallery", { image: file.file_url });
				frm.refresh_field("gallery");
			}
			frm.dirty();
			axprRender(frm);
		},
	});
}

function axprMount3d(frm) {
	const el = frm.get_field("preview_html").$wrapper.find(".axpr-3d")[0];
	if (!el) return;
	window.__AXTNER_DRACO__ = "/assets/axtner_web/draco/";
	frappe.require(`/assets/axtner_web/js/axtner_viewer3d.js?v=${frappe.boot.axtner_viewer3d || 0}`).then(() => {
		if (!el.isConnected || !window.axtner3d) return;
		el.innerHTML = "";
		frm.axpr.viewer = window.axtner3d.mount(el, axprProps(frm));
	});
}

// dimensions and shape also change the facts beside the stage, so redraw both
function axprUpdate3d(frm) {
	axprRender(frm);
}

function axprUnmount(frm) {
	if (frm.axpr && frm.axpr.viewer) {
		frm.axpr.viewer.unmount();
		frm.axpr.viewer = null;
	}
}
