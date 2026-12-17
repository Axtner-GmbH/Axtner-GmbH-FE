"use client";

import type { Product } from "@/lib/data/types";
import { roomLabels } from "@/content/catalog";
import { formatEuro } from "@/lib/utils";
import { areaM2, centroid, formatMm, inwardNormal, planBounds, walls, type Pt } from "./geometry";
import { doorLeaf } from "./doors";
import { coveringName, tileNeeds, WASTE_NOTE } from "./covering";
import { wallMaterialOf } from "./rooms";
import type { Plan } from "./schema";
import { isBuilding, isWell, usedFloors } from "./floors";
import { estimatePlan, estimateText, priceLabel } from "./price";
import { FITTING_LABELS } from "./start";
import { decorationText, type Catalog } from "./store";

type RGB = [number, number, number];
const INK: RGB = [7, 6, 4];
const SCHIEFER: RGB = [75, 77, 73];
const KALK: RGB = [236, 234, 228];
const KERAMIK: RGB = [248, 247, 244];
const FUGE: RGB = [211, 208, 200];
const WASSER: RGB = [44, 106, 110];
const KUPFER: RGB = [156, 90, 50];
const SIGNAL: RGB = [203, 36, 30];

/**
 * A4 "Planungsmappe": cover with the visualisation (AI image if one was made, else the 3D snapshot),
 * key figures, floor plan on a grid (one page per further storey), room and product tables, price estimate and the next step.
 * Design follows the site: limestone paper, ink rules, the pipe line (water → copper → red) as the one accent.
 * jsPDF is loaded on demand; built-in Helvetica keeps the file small.
 */
export async function exportPlanPdf(plan: Plan, catalog: Catalog, productMap: Map<string, Product>, opts: { snapshot?: string | null; render?: string | null; code?: string | null; phone: string }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const HGT = 297;
  const M = 16;
  const CW = W - 2 * M;
  let y = 0;

  const fill = (c: RGB) => doc.setFillColor(c[0], c[1], c[2]);
  const stroke = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2]);
  const ink = (c: RGB) => doc.setTextColor(c[0], c[1], c[2]);
  const font = (weight: "normal" | "bold", size: number) => {
    doc.setFont("helvetica", weight);
    doc.setFontSize(size);
  };
  /** the pipe: one line in three flowing segments */
  const pipe = (x: number, yy: number, w: number, h = 1) => {
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const [a, b, u] = t < 0.5 ? [WASSER, KUPFER, t * 2] : [KUPFER, SIGNAL, (t - 0.5) * 2];
      doc.setFillColor(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
      doc.rect(x + (w / steps) * i, yy, w / steps + 0.2, h, "F");
    }
  };
  const paper = () => {
    fill(KERAMIK);
    doc.rect(0, 0, W, HGT, "F");
  };
  const label = (t: string, x: number, yy: number) => {
    font("bold", 7.5);
    ink(SCHIEFER);
    doc.text(t.toUpperCase(), x, yy, { charSpace: 0.35 });
  };
  const masthead = () => {
    font("bold", 13);
    ink(INK);
    doc.text("AXTNER", M, 15);
    fill(SIGNAL);
    doc.circle(M + doc.getTextWidth("AXTNER") + 1.3, 14.2, 0.9, "F");
    font("normal", 7);
    ink(SCHIEFER);
    doc.text("HEIZUNG & BAD", M, 19, { charSpace: 0.6 });
    font("normal", 8);
    doc.text("Planungsmappe", W - M, 15, { align: "right" });
    stroke(INK);
    doc.setLineWidth(0.4);
    doc.line(M, 23, W - M, 23);
  };
  const newPage = () => {
    doc.addPage();
    paper();
    masthead();
    y = 34;
  };
  const ensure = (need: number) => {
    if (y + need > 272) newPage();
  };

  const est = estimatePlan(plan, catalog, productMap);
  const totalArea = plan.rooms.reduce((n, r) => n + areaM2(r), 0);
  const hero = opts.render || opts.snapshot || null;

  /* ───────── Cover ───────── */
  paper();
  masthead();
  y = 36;
  label("Ihre Planung", M, y);
  y += 9;
  font("bold", 26);
  ink(INK);
  const titleLines = doc.splitTextToSize(plan.name || "Meine Planung", CW) as string[];
  doc.text(titleLines.slice(0, 2), M, y);
  y += titleLines.slice(0, 2).length * 10.5;
  pipe(M, y - 3, 42, 1.1);
  y += 6;

  if (hero) {
    const props = doc.getImageProperties(hero);
    // keep the aspect ratio; a limestone mat fills the rest of the frame
    const h = Math.min(84, CW * (props.height / props.width));
    const iw = h * (props.width / props.height);
    fill(KALK);
    doc.rect(M, y, CW, h, "F");
    doc.addImage(hero, props.fileType || "JPEG", M + (CW - iw) / 2, y, iw, h, undefined, "FAST");
    stroke(INK);
    doc.setLineWidth(0.3);
    doc.rect(M, y, CW, h);
    y += h + 4;
    font("normal", 7.5);
    ink(SCHIEFER);
    doc.text(opts.render ? "KI-Visualisierung auf Basis Ihrer 3D-Planung. Zeigt eine mögliche Wirkung, keine verbindliche Darstellung." : "Ansicht aus dem 3D-Planer.", M, y);
    y += 8;
  }

  // key figures: three cells with a top rule each
  const cells: [string, string][] = [
    ["Fläche", `${totalArea.toLocaleString("de-DE", { maximumFractionDigits: 1 })} m²`],
    ["Räume", String(plan.rooms.length)],
    ["Produkte", String(plan.items.length)],
    [opts.code ? "Planungscode" : "Erstellt am", opts.code ?? new Date().toLocaleDateString("de-DE")],
  ];
  const cw = (CW - 3 * 4) / 4;
  cells.forEach(([k, v], i) => {
    const x = M + i * (cw + 4);
    fill(KALK);
    doc.rect(x, y, cw, 21, "F");
    fill(i === 0 ? WASSER : i === 3 ? KUPFER : INK);
    doc.rect(x, y, cw, 0.9, "F");
    label(k, x + 3.5, y + 7);
    font("bold", 14);
    ink(INK);
    doc.text(v, x + 3.5, y + 16);
  });
  y += 29;
  if (opts.code) {
    font("normal", 8);
    ink(SCHIEFER);
    doc.text(`Erstellt am ${new Date().toLocaleDateString("de-DE")}. Mit dem Planungscode laden Sie Ihre Planung im 3D-Planer wieder.`, M, y);
    y += 8;
  }

  /* ───────── Floor plans ───────── */
  const floors = usedFloors(plan);
  const drawFloor = (plan: Plan, title: string, boxH: number) => {
  label(title, M, y);
  y += 4;
  fill([255, 255, 255]);
  doc.rect(M, y, CW, boxH, "F");
  // 5 mm paper grid
  stroke([236, 234, 228]);
  doc.setLineWidth(0.1);
  for (let gx = M + 5; gx < M + CW; gx += 5) doc.line(gx, y, gx, y + boxH);
  for (let gy = y + 5; gy < y + boxH; gy += 5) doc.line(M, gy, M + CW, gy);
  stroke(FUGE);
  doc.setLineWidth(0.3);
  doc.rect(M, y, CW, boxH);

  const b = planBounds(plan);
  const s = Math.min((CW - 16) / Math.max(1, b.maxX - b.minX), (boxH - 16) / Math.max(1, b.maxY - b.minY));
  const ox = M + (CW - (b.maxX - b.minX) * s) / 2 - b.minX * s;
  const oy = y + (boxH - (b.maxY - b.minY) * s) / 2 - b.minY * s;
  const P = (p: Pt | [number, number]): [number, number] => [ox + p[0] * s, oy + p[1] * s];

  for (const it of plan.items) {
    const p = productMap.get(it.productSlug);
    if (!p || p.mount === "ceiling") continue;
    const well = isWell(it.productSlug);
    const a = (it.rotation * Math.PI) / 180;
    const corners: [number, number][] = [
      [-p.width / 2, -p.depth / 2],
      [p.width / 2, -p.depth / 2],
      [p.width / 2, p.depth / 2],
      [-p.width / 2, p.depth / 2],
    ].map(([x, yy]) => P([it.x + x * Math.cos(a) - yy * Math.sin(a), it.y + x * Math.sin(a) + yy * Math.cos(a)]));
    fill(well ? [255, 255, 255] : KALK);
    stroke(SCHIEFER);
    doc.setLineWidth(0.2);
    if (well) doc.setLineDashPattern([1, 0.8], 0);
    doc.lines(
      corners.slice(1).map((c, i) => [c[0] - corners[i][0], c[1] - corners[i][1]]),
      corners[0][0],
      corners[0][1],
      [1, 1],
      "FD",
      true,
    );
    doc.setLineDashPattern([], 0);
    if (isBuilding(it.productSlug)) {
      const c = P([it.x, it.y]);
      font("normal", 6);
      ink(SCHIEFER);
      doc.text(well ? "Öffnung" : "Treppe", c[0], c[1] + 0.8, { align: "center" });
    }
  }
  for (const r of plan.rooms) {
    stroke(INK);
    doc.setLineWidth(0.9);
    for (const w of walls(r)) {
      const a = P(w.a);
      const c = P(w.b);
      doc.line(a[0], a[1], c[0], c[1]);
      const mid = P([(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]);
      font("normal", 6.5);
      // inside the room, beside its wall, on a small clear field so furniture lines do not run through the figure
      const text = formatMm(w.length);
      const tw = doc.getTextWidth(text);
      if (tw + 2 > w.length * s) continue;
      const n = inwardNormal(r, w);
      const tx = mid[0] + n[0] * 2.6;
      const ty = mid[1] + n[1] * 2.6;
      // upright walls: the figure reads from bottom to top
      const upright = Math.abs(w.b[1] - w.a[1]) > Math.abs(w.b[0] - w.a[0]);
      fill([255, 255, 255]);
      if (upright) doc.rect(tx - 1.4, ty - tw / 2 - 0.5, 2.8, tw + 1, "F");
      else doc.rect(tx - tw / 2 - 0.5, ty - 1.4, tw + 1, 2.8, "F");
      ink(SCHIEFER);
      if (upright) doc.text(text, tx + 0.8, ty + tw / 2, { angle: 90 });
      else doc.text(text, tx - tw / 2, ty + 0.8);
    }
    const c = P(centroid(r.points as Pt[]));
    font("bold", 7.5);
    ink(INK);
    doc.text(`${r.name || roomLabels[r.type]}`, c[0], c[1], { align: "center" });
    font("normal", 7);
    ink(SCHIEFER);
    doc.text(`${areaM2(r).toLocaleString("de-DE")} m²`, c[0], c[1] + 3.5, { align: "center" });
  }
  stroke(WASSER);
  doc.setLineWidth(1.3);
  for (const o of plan.openings) {
    const r = plan.rooms.find((x) => x.id === o.roomId);
    const w = r && walls(r)[o.wall];
    if (!w) continue;
    const dx = Math.cos(w.angle);
    const dy = Math.sin(w.angle);
    const a = P([w.a[0] + dx * (o.offset - o.width / 2), w.a[1] + dy * (o.offset - o.width / 2)]);
    const c = P([w.a[0] + dx * (o.offset + o.width / 2), w.a[1] + dy * (o.offset + o.width / 2)]);
    doc.line(a[0], a[1], c[0], c[1]);
    if (o.kind !== "door") continue;
    // which way the leaf opens
    const leaf = doorLeaf(r, w, o);
    const open = Math.atan2(leaf.tip[1] - leaf.hinge[1], leaf.tip[0] - leaf.hinge[0]);
    doc.setLineWidth(0.25);
    let from = P(leaf.hinge);
    for (let i = 0; i <= 12; i++) {
      const t = open + ((leaf.sweep ? 1 : -1) * (Math.PI / 2) * i) / 12;
      const to = P([leaf.hinge[0] + Math.cos(t) * o.width, leaf.hinge[1] + Math.sin(t) * o.width]);
      doc.line(from[0], from[1], to[0], to[1]);
      from = to;
    }
    doc.setLineWidth(1.3);
  }
  y += boxH + 4;
  font("normal", 7);
  ink(SCHIEFER);
  doc.text("Lichte Innenmaße. Türen und Fenster farbig markiert.", M, y);
  };
  const boxH = hero ? 74 : 120;
  if (y + boxH + 12 > 280) newPage();
  const ground = floors[0] ?? { name: plan.floors[0], view: plan };
  drawFloor(ground.view, floors.length > 1 ? `Grundriss ${ground.name}` : "Grundriss", boxH);
  for (const f of floors.slice(1)) {
    newPage();
    drawFloor(f.view, `Grundriss ${f.name}`, 170);
  }

  /* ───────── Details ───────── */
  newPage();
  const heading = (t: string) => {
    ensure(20);
    label(t, M, y);
    y += 3;
    stroke(INK);
    doc.setLineWidth(0.5);
    doc.line(M, y, W - M, y);
    y += 6;
  };
  const row = (left: string, right = "", bold = false) => {
    font(bold ? "bold" : "normal", 9.5);
    const lines = doc.splitTextToSize(left, CW - 38) as string[];
    ensure(8 + (lines.length - 1) * 4.2);
    font(bold ? "bold" : "normal", 9.5);
    ink(INK);
    doc.text(lines, M, y, { lineHeightFactor: 1.25 });
    if (right) doc.text(right, W - M, y, { align: "right" });
    y += 3 + (lines.length - 1) * 4.2;
    stroke(FUGE);
    doc.setLineWidth(0.15);
    doc.line(M, y, W - M, y);
    y += 5.5;
  };

  heading("Räume und Oberflächen");
  for (const r of [...plan.rooms].sort((a, b) => (a.level ?? 0) - (b.level ?? 0))) {
    const floor = coveringName(catalog.materials, r.floorMaterial);
    const wall = [...new Set(walls(r).map((w) => wallMaterialOf(r, w.index)))].map((ref) => coveringName(catalog.materials, ref)).join("; ");
    row(`${floors.length > 1 ? `${plan.floors[r.level ?? 0]}, ` : ""}${r.name || roomLabels[r.type]}. Boden: ${floor}. Wand: ${wall}`, `${areaM2(r).toLocaleString("de-DE")} m²`);
  }
  const tiles = tileNeeds(plan, catalog.materials);
  for (const t of tiles) row(`Fliesenbedarf ${t.name}`, `${t.pieces ? `ca. ${t.pieces.toLocaleString("de-DE")} Stück, ` : ""}${t.m2.toLocaleString("de-DE", { maximumFractionDigits: 1 })} m²`);
  if (tiles.length) row(WASTE_NOTE);
  if (plan.rooms.some((r) => r.type === "bad" || r.type === "wc")) row("Oberfläche der Armaturen", FITTING_LABELS[plan.fittings]);
  if (plan.stairs.length) row("Treppen", String(plan.stairs.length));
  const decoration = decorationText(plan);
  if (decoration) row(`Wanddekoration: ${decoration}`);
  y += 6;

  heading("Produkte");
  const counts = new Map<string, number>();
  for (const it of plan.items) counts.set(it.productSlug, (counts.get(it.productSlug) ?? 0) + 1);
  for (const [slug, n] of counts) {
    const p = productMap.get(slug);
    if (p) row(`${n} × ${p.name}${p.sku && !p.placeholder ? `  (${p.sku})` : ""}`, priceLabel({ price: p.price * n, placeholder: p.placeholder }));
  }
  if (!counts.size) row("Noch keine Produkte ausgewählt.");
  y += 6;

  // estimate: a limestone box with the pipe on top
  ensure(66);
  const price = estimateText(est);
  const part = (sum: number, open: number) => (open ? `${sum > 0 ? `${formatEuro(sum)}, dazu ` : ""}${open} ohne Preis` : formatEuro(sum));
  fill(KALK);
  doc.rect(M, y, CW, 44, "F");
  pipe(M, y, CW, 1.1);
  label("Unverbindliche Kostenschätzung", M + 5, y + 9);
  font("normal", 9.5);
  ink(INK);
  doc.text("Produkte", M + 5, y + 18);
  doc.text(part(est.products, est.openProducts), W - M - 5, y + 18, { align: "right" });
  doc.text("Boden- und Wandbeläge (Material)", M + 5, y + 25);
  doc.text(part(est.materials, est.openMaterials), W - M - 5, y + 25, { align: "right" });
  stroke(INK);
  doc.setLineWidth(0.4);
  doc.line(M + 5, y + 29, W - M - 5, y + 29);
  font("bold", 12);
  doc.text(price.title, M + 5, y + 38);
  doc.text(price.amount, W - M - 5, y + 38, { align: "right" });
  y += 49;
  font("normal", 8);
  ink(est.complete ? SCHIEFER : INK);
  const note = doc.splitTextToSize(price.note, CW) as string[];
  doc.text(note, M, y);
  y += note.length * 3.6 + 8;

  // second view, when the cover shows the AI image
  if (opts.render && opts.snapshot) {
    const props = doc.getImageProperties(opts.snapshot);
    const w = CW * 0.6;
    const h = w * (props.height / props.width);
    ensure(h + 16);
    label("Ansicht aus dem 3D-Planer", M, y);
    y += 4;
    doc.addImage(opts.snapshot, "JPEG", M, y, w, h, undefined, "FAST");
    y += h + 10;
  }

  // next step
  ensure(34);
  stroke(INK);
  doc.setLineWidth(0.5);
  doc.rect(M, y, CW, 28);
  fill(SIGNAL);
  doc.rect(M, y, 1.4, 28, "F");
  label("Ihr nächster Schritt", M + 7, y + 8);
  font("bold", 12);
  ink(INK);
  doc.text("Termin für das Aufmaß vereinbaren", M + 7, y + 16);
  font("normal", 9);
  ink(SCHIEFER);
  doc.text(`Telefon ${opts.phone}${opts.code ? `  ·  Planungscode ${opts.code} bereithalten` : ""}`, M + 7, y + 22.5);

  /* ───────── Footer on every page ───────── */
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    pipe(M, 283, CW, 0.6);
    font("normal", 7.5);
    ink(SCHIEFER);
    doc.text(`Axtner GmbH  ·  Heizung & Bad  ·  Bad Wörishofen  ·  Telefon ${opts.phone}`, M, 288.5);
    doc.text(`${String(i).padStart(2, "0")} / ${String(pages).padStart(2, "0")}`, W - M, 288.5, { align: "right" });
  }

  doc.save(`${(plan.name || "Planung").replace(/[^\wäöüÄÖÜß -]/g, "")}.pdf`);
}
