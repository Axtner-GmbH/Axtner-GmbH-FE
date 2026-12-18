/**
 * How tiles are laid: shapes, laying patterns and the resulting repeat. Pure geometry without browser or three.js,
 * used by the 3D planner, the pattern buttons, the quantities and the preview in the Frappe form.
 * Lengths in metres; y points down, like on a canvas. A tile's size includes its joint.
 */
import type { OutlineFit } from "./outline";

/* ───────── shapes ───────── */
export const TILE_SHAPES = ["rechteck", "sechseck", "achteck", "raute", "schuppe", "umriss"] as const;
/** "umriss" = the outline comes from the photo */
export type TileShape = (typeof TILE_SHAPES)[number];

export type TilePart = { shape: TileShape; width: number; height: number; x: number; y: number; rotation?: number; photo?: string; color?: string };

/** How one covering is made up. Missing = plain rectangular tiles. */
export type TileLook = {
  /** "teile" = several different parts in one repeat, "flaeche" = the photo shows a whole laid sheet */
  shape: TileShape | "teile" | "flaeche";
  photo?: string;
  /** "umriss": how the outline fits together, worked out once in the Frappe form; missing = worked out in the browser */
  fit?: OutlineFit;
  /** Laying patterns the customer may choose from; the first one is the default */
  patterns?: LayPattern[];
  /** Joint width in metres */
  joint?: number;
  parts?: TilePart[];
  /** Repeat of the parts: width × height */
  repeat?: [number, number];
};

/* ───────── patterns (rectangular tiles) ───────── */
export const LAY_PATTERNS = ["gerade", "halb", "drittel", "wild", "hochkant", "diagonal", "fischgraet"] as const;
export type LayPattern = (typeof LAY_PATTERNS)[number];
export const PATTERN_LABELS: Record<LayPattern, string> = {
  gerade: "Gerade",
  halb: "Halbverband",
  drittel: "Drittelverband",
  wild: "Wilder Verband",
  hochkant: "Hochkant",
  diagonal: "Diagonal",
  fischgraet: "Fischgrät",
};

export type LayMaterial = { id: string; name: string; type: string; tileSize?: [number, number]; look?: TileLook };

/** Herringbone closes only when the long side is a whole multiple of the short side. */
const herringbone = (w: number, h: number) => {
  const ratio = Math.max(w, h) / Math.min(w, h);
  const k = Math.round(ratio);
  return k >= 2 && Math.abs(ratio - k) / k < 0.06 ? k : 0;
};

export function patternFits(p: LayPattern, size: [number, number]) {
  if (p === "fischgraet") return herringbone(...size) > 0;
  if (p === "hochkant") return Math.abs(size[0] - size[1]) > 1e-4;
  return true;
}

/** Patterns to choose from, default first. Empty when the shape itself decides how the tiles meet. */
export function patternsOf(m: LayMaterial): LayPattern[] {
  if (!m.tileSize || m.type === "paint" || m.type === "wallpaper" || (m.look && m.look.shape !== "rechteck")) return [];
  const own = (m.look?.patterns ?? []).filter((p) => patternFits(p, m.tileSize!));
  if (own.length) return own;
  if (m.type === "wood") return [/fischgr/i.test(`${m.id} ${m.name}`) && herringbone(...m.tileSize) ? "fischgraet" : "wild"];
  return [/metro/i.test(m.id) ? "halb" : "gerade"];
}

/* ───────── layout ───────── */
/** One laid piece: centre, its own size before turning, angle, and which part (photo, shape) it shows. */
export type Piece = { cx: number; cy: number; w: number; h: number; rot: number; face: number };
export type Layout = {
  /** One exact repeat */
  size: [number, number];
  pieces: Piece[];
  /** The whole surface is turned by this angle */
  rotation: number;
  /** Area one tile covers incl. joint (0 = not countable, e.g. several different parts) */
  module: number;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const none = (size: [number, number]): Layout => ({ size, pieces: [], rotation: 0, module: 0 });

/** Repeats a cell of pieces so the same shades do not come back too soon. */
function tiled(cell: Piece[], w: number, h: number, module: number, rotation = 0): Layout {
  const nx = clamp(Math.round(1.2 / w), 1, 4);
  const ny = clamp(Math.round(1.2 / h), 1, 4);
  const pieces: Piece[] = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (const p of cell) pieces.push({ ...p, cx: p.cx + x * w, cy: p.cy + y * h });
  return { size: [nx * w, ny * h], pieces, rotation, module };
}

/** Rows of rectangular tiles, every row shifted by its share of a tile width. */
function rows(w: number, h: number, shifts: number[], nx: number, ny: number, turned = false): Layout {
  const pieces: Piece[] = [];
  for (let r = 0; r < ny; r++)
    for (let i = 0; i < nx; i++)
      pieces.push({ cx: (i + 0.5 + shifts[r % shifts.length]) * w, cy: (r + 0.5) * h, w: turned ? h : w, h: turned ? w : h, rot: turned ? Math.PI / 2 : 0, face: 0 });
  return { size: [nx * w, ny * h], pieces, rotation: 0, module: w * h };
}

export function layoutTiles(m: LayMaterial, pattern?: LayPattern, fit?: OutlineFit | null): Layout {
  const look = m.look;
  if (m.type === "paint") return none([1, 1]);
  if (look?.shape === "flaeche") return none(m.tileSize ?? [0.3, 0.3]);
  if (look?.shape === "teile") {
    const [W, H] = look.repeat ?? [0, 0];
    if (!(W > 0 && H > 0) || !look.parts?.length) return none([1, 1]);
    const cell = look.parts.map((p, face) => ({ cx: p.x + p.width / 2, cy: p.y + p.height / 2, w: p.width, h: p.height, rot: ((p.rotation ?? 0) * Math.PI) / 180, face }));
    return tiled(cell, W, H, 0);
  }
  if (!m.tileSize || m.type === "wallpaper") return none([1, 1]);
  const [w, h] = m.tileSize;
  const at = (cx: number, cy: number, rot = 0): Piece => ({ cx, cy, w, h, rot, face: 0 });

  switch (look?.shape) {
    case "sechseck":
      return h >= w
        ? tiled([at(w / 2, h / 2), at(w, h * 1.25)], w, h * 1.5, w * h * 0.75)
        : tiled([at(w / 2, h / 2), at(w * 1.25, h)], w * 1.5, h, w * h * 0.75);
    case "raute":
    case "schuppe":
      return tiled([at(w / 2, h / 2), at(w, h)], w, h, (w * h) / 2);
    case "achteck":
      return tiled([at(w / 2, h / 2)], w, h, w * h);
    case "umriss": {
      fit = look.fit ?? fit;
      if (!fit) return none([1, 1]);
      const a = fit.a * w;
      const c = fit.c * h;
      const cell: Piece[] = [];
      for (let r = 0; r < fit.q; r++) {
        const x = (((r * fit.p) % fit.q) / fit.q) * a;
        cell.push(at(x + w / 2, r * c + h / 2));
        if (fit.second) cell.push(at(x + w / 2 + fit.second[0] * w, r * c + h / 2 + fit.second[1] * h, Math.PI));
      }
      return tiled(cell, a, c * fit.q, (a * c) / (fit.second ? 2 : 1));
    }
  }

  const allowed = patternsOf(m);
  const p = pattern && allowed.includes(pattern) ? pattern : allowed[0];
  if (p === "fischgraet") {
    // blocks of one lying and one upright stave, shifted by one stave width per step
    const k = herringbone(w, h);
    const s = Math.min(w, h);
    const S = 2 * k * s;
    const turn = w >= h ? 0 : Math.PI / 2;
    const pieces: Piece[] = [];
    const long = { w: w >= h ? k * s : s, h: w >= h ? s : k * s, face: 0 };
    for (let r = 0; r < 2 * k; r++) {
      pieces.push({ ...long, cx: (r + k / 2) * s, cy: (r + 0.5) * s, rot: turn });
      pieces.push({ ...long, cx: (r + k + 0.5) * s, cy: (r + 1 - k / 2) * s, rot: turn + Math.PI / 2 });
    }
    return { size: [S, S], pieces, rotation: Math.PI / 4, module: w * h };
  }
  if (p === "wild") return rows(w, h, [0, 0.43, 0.81, 0.27, 0.62, 0.12, 0.71, 0.36], clamp(Math.round(1.2 / w), 2, 4), 8);
  if (p === "hochkant") return rows(h, w, [0], clamp(Math.round(1.2 / h), 1, 4), clamp(Math.round(1.2 / w), 1, 4), true);
  const nx = clamp(Math.round(1.2 / w), 1, 4);
  if (p === "halb") return rows(w, h, [0, 0.5], nx, 2 * clamp(Math.round(0.6 / h), 1, 2));
  if (p === "drittel") return rows(w, h, [0, 1 / 3, 2 / 3], nx, 3 * clamp(Math.round(0.4 / h), 1, 2));
  return { ...rows(w, h, [0], nx, clamp(Math.round(1.2 / h), 1, 4)), rotation: p === "diagonal" ? Math.PI / 4 : 0 };
}

/* ───────── outlines ───────── */
/** Outline of a shape in a box from −0.5 to 0.5; `portrait` decides which way a hexagon stands. */
export function shapePoints(shape: TileShape, portrait = true): [number, number][] {
  switch (shape) {
    case "sechseck":
      return portrait
        ? [[0, -0.5], [0.5, -0.25], [0.5, 0.25], [0, 0.5], [-0.5, 0.25], [-0.5, -0.25]]
        : [[-0.5, 0], [-0.25, -0.5], [0.25, -0.5], [0.5, 0], [0.25, 0.5], [-0.25, 0.5]];
    case "achteck": {
      const c = 0.5 - 1 / (2 + Math.SQRT2);
      return [[-c, -0.5], [c, -0.5], [0.5, -c], [0.5, c], [c, 0.5], [-c, 0.5], [-0.5, c], [-0.5, -c]];
    }
    case "raute":
      return [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]];
    case "schuppe": {
      // round below; the hollow shoulders take the two scales of the row above
      const arc = (cx: number, cy: number, from: number, to: number): [number, number][] =>
        Array.from({ length: 13 }, (_, i) => {
          const t = from + ((to - from) * i) / 12;
          return [cx + Math.cos(t) / 2, cy + Math.sin(t) / 2];
        });
      return [...arc(0, 0, 0, Math.PI), ...arc(-0.5, -0.5, Math.PI / 2, 0), ...arc(0.5, -0.5, Math.PI, Math.PI / 2)];
    }
    default:
      return [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];
  }
}

/** Corner points of a laid piece (same unit as the layout), shrunk by `gap` on the whole width and height. */
export function pieceOutline(p: Piece, shape: TileShape, gap = 0): [number, number][] {
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  return shapePoints(shape, p.h >= p.w).map(([x, y]) => {
    const px = x * Math.max(0, p.w - gap);
    const py = y * Math.max(0, p.h - gap);
    return [p.cx + px * c - py * s, p.cy + px * s + py * c];
  });
}

/** Parts of a covering, so every piece knows its shape and photo (`face` is the index). */
export function facesOf(m: LayMaterial & { color: string }): { shape: TileShape; photo?: string; color: string }[] {
  const look = m.look;
  if (look?.shape === "teile") return (look.parts ?? []).map((p) => ({ shape: p.shape, photo: p.photo, color: p.color ?? m.color }));
  return [{ shape: !look || look.shape === "flaeche" ? "rechteck" : look.shape, photo: look?.photo, color: m.color }];
}

/** Joint in metres: as set in Frappe, otherwise usual widths (fine for mosaic, a shadow gap for boards). */
export const jointOf = (m: LayMaterial) => m.look?.joint ?? (m.type === "wood" ? 0.0012 : m.tileSize && Math.min(...m.tileSize) < 0.1 ? 0.002 : 0.003);
