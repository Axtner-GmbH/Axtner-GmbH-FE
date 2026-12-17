/**
 * Frappe form "Axtner Planner Material": shows the laid surface while the editor fills in the form, with the same
 * code the 3D planner uses, and stores how an irregular tile fits together.
 * Build: node backend/tools/build-material.mjs → public/js/axtner_material.js
 */
import { LAY_PATTERNS, patternFits, PATTERN_LABELS, patternsOf, type LayPattern, type TileLook, type TilePart, type TileShape } from "@/lib/tiles/layout";
import { layoutOf, paintSurface, type PaintMaterial } from "@/lib/tiles/paint";
import { onPhoto, tilePhoto } from "@/lib/tiles/photo";

type Doc = Record<string, string | number | null | undefined> & { parts?: Record<string, string | number | null | undefined>[] };
type Frm = { doc: Doc; get_field(name: string): { $wrapper: { 0: HTMLElement } } | undefined; set_value(field: string, value: unknown): Promise<unknown>; axmat?: { pattern?: LayPattern } };
declare const frappe: { ui: { form: { on(doctype: string, handlers: Record<string, (frm: Frm) => unknown>): void } } };
declare const cur_frm: Frm | undefined;

const SHAPES: Record<string, TileShape | "teile" | "flaeche"> = {
  Rechteck: "rechteck", Sechseck: "sechseck", Achteck: "achteck", Raute: "raute", Fischschuppe: "schuppe",
  "Umriss aus dem Foto": "umriss", "Mehrere Teile": "teile", "Ganze Musterfläche": "flaeche",
};
const n = (v: unknown) => Number(v) || 0;
const s = (v: unknown) => (typeof v === "string" && v ? v : undefined);

function materialOf(d: Doc): PaintMaterial & { accent: string } {
  const shape = SHAPES[String(d.tile_shape)] ?? "rechteck";
  const ticked = LAY_PATTERNS.filter((p) => d[`pattern_${p}`]);
  const first = LAY_PATTERNS.find((p) => PATTERN_LABELS[p] === d.default_pattern);
  const look: TileLook = {
    shape,
    photo: s(d.tile_photo),
    joint: n(d.joint_mm) ? n(d.joint_mm) / 1000 : undefined,
    patterns: first ? [first, ...ticked.filter((p) => p !== first)] : ticked,
    repeat: [n(d.tile_width), n(d.tile_height)],
    parts: (d.parts ?? [])
      .filter((p) => n(p.part_width) > 0 && n(p.part_height) > 0)
      .map((p): TilePart => ({ shape: (SHAPES[String(p.shape)] as TileShape) ?? "rechteck", width: n(p.part_width), height: n(p.part_height), x: n(p.pos_x), y: n(p.pos_y), rotation: n(p.rotation), photo: s(p.photo), color: s(p.color) })),
  };
  return {
    id: s(d.material_id) ?? "neu",
    name: s(d.material_name) ?? "",
    type: s(d.material_type) ?? "tile",
    color: s(d.color) ?? "#dddddd",
    accent: s(d.accent) ?? "#cccccc",
    tileSize: n(d.tile_width) > 0 && n(d.tile_height) > 0 ? [n(d.tile_width), n(d.tile_height)] : undefined,
    look,
  };
}

/** Hints in plain words: what was recognised and what is missing. */
function hints(m: PaintMaterial, d: Doc): string[] {
  const out: string[] = [];
  const look = m.look!;
  if (m.type === "paint") return out;
  if (look.shape !== "rechteck" && !m.tileSize) out.push("Bitte Breite und Höhe in Metern angeben, z. B. 0,3 für 30 cm.");
  if (look.shape === "umriss") {
    if (!look.photo) return [...out, "Bitte ein Foto einer einzelnen Fliese hochladen."];
    const p = tilePhoto(look.photo, "fit");
    if (p.failed) out.push("Das Foto lässt sich nicht öffnen. Bitte laden Sie es als JPG, PNG oder WebP hoch.");
    else if (!p.image) out.push("Das Foto wird geladen …");
    else if (p.found === "nichts") out.push("Auf dem Foto ist kein Umriss zu erkennen. Es braucht einen einfarbigen Hintergrund, der sich von der Fliese abhebt, oder einen transparenten (PNG).");
    else if (!p.fit) out.push("Aus diesem Umriss lässt sich kein Muster berechnen.");
    else {
      const gap = Math.round((1 - p.fit.coverage) * 100);
      out.push(gap <= 4 ? "Umriss erkannt, die Fliesen passen ineinander." : `Umriss erkannt. Zwischen den Fliesen bleiben etwa ${gap} % der Fläche als Fuge frei.`);
      if (gap > 15) out.push("Gibt es zu dieser Fliese ein Gegenstück, wählen Sie „Mehrere Teile“ und legen beide Teile an.");
    }
  }
  if (look.shape === "teile" && !look.parts!.length) out.push("Bitte unten die Teile mit Größe und Lage anlegen.");
  if (look.shape === "flaeche" && !look.photo) out.push("Bitte ein Foto der verlegten Fläche hochladen.");
  if (look.shape === "rechteck" && m.tileSize)
    for (const p of LAY_PATTERNS) if (d[`pattern_${p}`] && !patternFits(p, m.tileSize)) out.push(`„${PATTERN_LABELS[p]}“ passt nicht zu diesem Format und wird nicht angeboten.`);
  return out;
}

function render(frm: Frm) {
  const box = frm.get_field("preview_html")?.$wrapper[0];
  if (!box) return;
  const m = materialOf(frm.doc);
  const patterns = patternsOf(m);
  const state = (frm.axmat ??= {});
  if (!state.pattern || !patterns.includes(state.pattern)) state.pattern = patterns[0];

  box.replaceChildren();
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-bottom:12px";
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 600;
  canvas.style.cssText = "width:480px;max-width:100%;border-radius:8px;border:1px solid var(--border-color)";
  const side = document.createElement("div");
  side.style.cssText = "flex:1 1 220px;min-width:200px";
  const line = (text: string, strong = false) => {
    const p = document.createElement("p");
    p.textContent = text;
    p.style.cssText = `margin:0 0 8px;${strong ? "font-weight:600" : "color:var(--text-muted)"}`;
    side.append(p);
  };

  const l = layoutOf(m, state.pattern);
  const unit = m.look!.shape === "teile" || m.look!.shape === "flaeche" ? Math.max(...l.size) / (m.look!.shape === "teile" ? 2 : 1) : Math.max(...(m.tileSize ?? [0.3, 0.3]));
  const metres = Math.max(0.3, Math.min(4, unit * 4.5));
  paintSurface(canvas, m, metres, state.pattern, m.accent);
  line("So liegt das Material im 3D-Planer", true);
  line(`Ausschnitt: ${metres.toLocaleString("de-DE", { maximumFractionDigits: 2 })} m breit`);
  if (patterns.length > 1) {
    const row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px";
    for (const p of patterns) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `btn btn-xs ${p === state.pattern ? "btn-primary" : "btn-default"}`;
      b.textContent = PATTERN_LABELS[p];
      b.onclick = () => {
        state.pattern = p;
        render(frm);
      };
      row.append(b);
    }
    side.append(row);
  }
  if (l.module) line(`Ein Quadratmeter braucht etwa ${(1 / l.module).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Stück.`);
  hints(m, frm.doc).forEach((h) => line(h));
  wrap.append(canvas, side);
  box.append(wrap);
  storeFit(frm, m);
}

/** Keeps the worked-out fit with the material, so the customer's phone does not have to calculate it. */
function storeFit(frm: Frm, m: PaintMaterial) {
  if (m.look!.shape !== "umriss" || !m.look!.photo) return;
  const p = tilePhoto(m.look!.photo, "fit");
  if (!p.fit || p.found === "nichts") return;
  const fit = JSON.stringify(p.fit);
  if (frm.doc.outline_fit !== fit) void frm.set_value("outline_fit", fit);
  // the photo knows the proportions: fill in the missing side
  const w = n(frm.doc.tile_width);
  if (w > 0 && !n(frm.doc.tile_height) && p.cut) void frm.set_value("tile_height", Math.round(((w * p.cut.height) / p.cut.width) * 1e4) / 1e4);
}

let timer = 0;
const later = (frm: Frm) => {
  clearTimeout(timer);
  timer = window.setTimeout(() => render(frm), 120);
};
onPhoto(() => {
  if (typeof cur_frm !== "undefined" && cur_frm && "tile_shape" in (cur_frm.doc ?? {}) && cur_frm.get_field("preview_html")) later(cur_frm);
});
const FIELDS = ["material_type", "color", "accent", "tile_shape", "tile_photo", "tile_width", "tile_height", "joint_mm", "default_pattern", ...LAY_PATTERNS.map((p) => `pattern_${p}`)];
frappe.ui.form.on("Axtner Planner Material", { refresh: render, ...Object.fromEntries(FIELDS.map((f) => [f, later])) });
frappe.ui.form.on("Axtner Material Part", {
  parts_add: later, parts_remove: later, parts_move: later,
  ...Object.fromEntries(["shape", "photo", "color", "part_width", "part_height", "pos_x", "pos_y", "rotation"].map((f) => [f, later])),
});
