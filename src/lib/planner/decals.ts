import type { Product } from "@/lib/data/types";
import { inwardNormal, openingsOnWall, pointInPolygon, walls, type Pt, type Wall } from "./geometry";
import type { Decal, Plan, Room } from "./schema";
import { footprint } from "./space";

/**
 * Wall decoration: pictures and stickers. They lie flat on one wall; positions are measured along the wall and from
 * the floor, so they keep their place when the room moves.
 */

export type Motif = {
  id: string;
  name: string;
  kind: "bild" | "sticker";
  /** Real size in mm */
  width: number;
  height: number;
  /** Stickers come in one colour the visitor can change */
  color?: string;
  /** Own drawings on a 100-unit grid: `s` = longer side 100; `c` is the sticker colour */
  svg: (c: string) => string;
};

const leaf = (x: number, y: number, r: number, l = 17, w = 7) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C${w} ${-l * 0.35} ${w} ${-l * 0.75} 0 ${-l}C${-w} ${-l * 0.75} ${-w} ${-l * 0.35} 0 0Z"/>`;

/** Built-in motifs, drawn for this planner (no product pictures, no licences needed). */
export const MOTIFS: Motif[] = [
  {
    id: "zweig",
    name: "Zweig",
    kind: "sticker",
    width: 500,
    height: 1000,
    color: "#5f7362",
    svg: (c) =>
      `<g fill="${c}"><path d="M25 99C23 70 27 40 25 8" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>${[
        [25, 88, 1],
        [25, 72, -1],
        [25.4, 58, 1],
        [25.6, 44, -1],
        [25.5, 31, 1],
      ]
        .map(([x, y, s]) => leaf(x, y, 52 * s, 21, 8) + leaf(x, y - 7, -50 * s, 20, 8))
        .join("")}${leaf(25, 11, 0, 11, 5)}</g>`,
  },
  {
    id: "tropfen",
    name: "Tropfen",
    kind: "sticker",
    width: 900,
    height: 600,
    color: "#2c6a6e",
    svg: (c) =>
      `<g fill="${c}">${[
        [14, 30, 1],
        [34, 46, 0.7],
        [50, 24, 1.25],
        [70, 48, 0.85],
        [87, 28, 0.6],
        [23, 60, 0.55],
        [58, 61, 0.5],
      ]
        .map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -13C5 -5 8 0 8 5A8 8 0 0 1 -8 5C-8 0 -5 -5 0 -13Z"/>`)
        .join("")}</g>`,
  },
  {
    id: "wellen",
    name: "Wellen",
    kind: "sticker",
    width: 1600,
    height: 400,
    color: "#2c6a6e",
    svg: (c) => `<g fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round">${[6, 12.5, 19].map((y, i) => `<path opacity="${1 - i * 0.22}" d="M2 ${y}c8 -6 16 -6 24 0s16 6 24 0s16 -6 24 0s16 6 24 0"/>`).join("")}</g>`,
  },
  {
    id: "berge",
    name: "Berge",
    kind: "sticker",
    width: 1800,
    height: 720,
    color: "#4b4d49",
    svg: (c) => `<g fill="${c}"><path opacity=".35" d="M0 40L22 14L34 26L54 4L76 28L86 20L100 40Z"/><path opacity=".65" d="M0 40L16 25L30 34L47 18L64 34L78 27L100 40Z"/><path d="M0 40L10 35L27 39L42 31L60 39L80 34L100 40Z"/></g>`,
  },
  {
    id: "punkte",
    name: "Punkte",
    kind: "sticker",
    width: 1000,
    height: 600,
    color: "#b8734e",
    svg: (c) => `<g fill="${c}">${Array.from({ length: 15 }, (_, i) => `<circle cx="${10 + (i % 5) * 20}" cy="${10 + Math.floor(i / 5) * 20}" r="${[4, 2.6, 3.4, 2.2][(i * 7) % 4]}"/>`).join("")}</g>`,
  },
  {
    id: "bogen",
    name: "Bogen und Sonne",
    kind: "bild",
    width: 500,
    height: 700,
    svg: () => `<rect width="71.4" height="100" fill="#f4efe6"/><circle cx="46" cy="28" r="11" fill="#c98a5e"/><path d="M12 88V58a23.7 23.7 0 0 1 47.4 0v30Z" fill="#8f9a8a"/><path d="M22 88V60a13.7 13.7 0 0 1 27.4 0v28Z" fill="#d9c8ae"/><path d="M8 88h55" stroke="#2a2723" stroke-width=".8"/>`,
  },
  {
    id: "see",
    name: "Stiller See",
    kind: "bild",
    width: 900,
    height: 600,
    svg: () => `<rect width="100" height="66.7" fill="#dfe6e4"/><circle cx="70" cy="18" r="6" fill="#f3ddb8"/><path d="M0 34L18 20L32 30L50 15L72 32L84 25L100 34Z" fill="#8ea3a3"/><path d="M0 34h100v32.7H0Z" fill="#5d7f82"/><path d="M0 42c14 -2 24 2 38 0s30 2 62 -1M0 52c20 -2 30 2 52 0s30 -1 48 1" stroke="#a9c0bf" stroke-width=".8" fill="none"/>`,
  },
  {
    id: "formen",
    name: "Ruhige Formen",
    kind: "bild",
    width: 700,
    height: 700,
    svg: () => `<rect width="100" height="100" fill="#efe9df"/><path d="M18 62C10 34 40 14 60 26S92 60 70 78S26 86 18 62Z" fill="#b8734e" opacity=".85"/><path d="M40 70C34 48 58 36 74 46S92 78 74 86S46 90 40 70Z" fill="#5f6b6d" opacity=".75"/><path d="M14 80C34 60 60 92 88 66" stroke="#2a2723" stroke-width="1" fill="none"/>`,
  },
];

export const STICKER_COLORS = [
  { id: "#5f7362", label: "Salbeigrün" },
  { id: "#2c6a6e", label: "Wasserblau" },
  { id: "#b8734e", label: "Kupfer" },
  { id: "#4b4d49", label: "Schiefer" },
  { id: "#f6f4f0", label: "Weiß" },
];

export const motifOf = (source: string) => (source.startsWith("motiv:") ? MOTIFS.find((m) => m.id === source.slice(6)) : undefined);

/** The motif as a complete SVG picture, for the thumbnail and the 3D texture. Pictures get a frame and a mat. */
export function motifSvg(m: Motif, color = m.color ?? "#4b4d49", px = 512) {
  const k = 100 / Math.max(m.width, m.height);
  const w = m.width * k;
  const h = m.height * k;
  const art = m.svg(color);
  const body = m.kind === "bild" ? `<rect width="${w}" height="${h}" fill="#26231f"/><rect x="1.6" y="1.6" width="${w - 3.2}" height="${h - 3.2}" fill="#fbf9f5"/><svg x="7" y="7" width="${w - 14}" height="${h - 14}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${art}</svg>` : art;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round((px * w) / 100)}" height="${Math.round((px * h) / 100)}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}
export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Address of the picture: a drawn motif, or the visitor's own image stored in the plan. */
export function decalUrl(plan: Pick<Plan, "images">, d: Pick<Decal, "source" | "color">, px = 512): string | null {
  const m = motifOf(d.source);
  if (m) return svgUrl(motifSvg(m, d.color, px));
  return d.source.startsWith("bild:") ? (plan.images[d.source.slice(5)] ?? null) : null;
}
export const decalName = (d: Pick<Decal, "source">) => motifOf(d.source)?.name ?? "Eigenes Bild";

/* ───────── placing ───────── */

/** Half extents of the tilted picture. */
function halfBox(d: Pick<Decal, "width" | "height" | "rotation">) {
  const a = (d.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  return { hw: (d.width * c + d.height * s) / 2, hh: (d.width * s + d.height * c) / 2 };
}

/** Keeps a picture on its wall: inside the edges and beside doors and windows where there is room. */
export function fitDecal<T extends Omit<Decal, "id">>(plan: Plan, room: Room, d: T): T {
  const w = walls(room)[d.wall];
  if (!w) return d;
  // never larger than the wall
  const max = Math.min(1, (w.length - 20) / (halfBox(d).hw * 2), (room.height - 20) / (halfBox(d).hh * 2));
  const size = max < 1 ? { width: Math.max(80, Math.floor(d.width * max)), height: Math.max(80, Math.floor(d.height * max)) } : { width: d.width, height: d.height };
  const { hw, hh } = halfBox({ ...d, ...size });
  const clamp = (v: number, lo: number, hi: number) => Math.round(Math.max(lo, Math.min(hi, v)));
  const y = clamp(d.y, hh + 5, room.height - hh - 5);
  const closed = openingsOnWall(plan, room, w).filter((o) => y - hh < o.sill + o.height && y + hh > o.sill);
  const free = (x: number) => x - hw >= 4 && x + hw <= w.length - 4 && !closed.some((o) => x + hw > o.offset - o.width / 2 - 60 && x - hw < o.offset + o.width / 2 + 60);
  let offset = clamp(d.offset, hw + 5, w.length - hw - 5);
  if (!free(offset)) for (let k = 1; k < w.length / 20; k++) {
    const hit = [offset + k * 20, offset - k * 20].find(free);
    if (hit === undefined) continue;
    offset = Math.round(hit);
    break;
  }
  return { ...d, ...size, offset, y };
}

/** Stretches of a wall covered by furniture between two heights. */
function covered(plan: Plan, room: Room, w: Wall, productMap: Map<string, Product>, lo: number, hi: number): [number, number][] {
  const n = inwardNormal(room, w);
  return plan.items.flatMap((it): [number, number][] => {
    const p = productMap.get(it.productSlug);
    if (!p || p.mount === "ceiling" || !pointInPolygon([it.x, it.y], room.points as Pt[])) return [];
    const base = p.elevation ?? 0;
    if (base >= hi || base + p.height <= lo) return [];
    const pts = footprint(it, p);
    if (Math.min(...pts.map((q) => (q[0] - w.a[0]) * n[0] + (q[1] - w.a[1]) * n[1])) > 400) return [];
    const along = pts.map((q) => (q[0] - w.a[0]) * Math.cos(w.angle) + (q[1] - w.a[1]) * Math.sin(w.angle));
    return [[Math.min(...along), Math.max(...along)]];
  });
}

/** Where a new picture goes: the chosen wall, or the wall with the widest free stretch at eye level. */
export function suggestDecal(plan: Plan, room: Room, size: { width: number; height: number }, productMap: Map<string, Product>, wall?: number): Pick<Decal, "wall" | "offset" | "y" | "width" | "height"> {
  const y = Math.min(1500, room.height - size.height / 2 - 100);
  let best = { wall: wall ?? 0, offset: 0, free: -Infinity };
  for (const w of walls(room)) {
    if (wall !== undefined && w.index !== wall) continue;
    const taken = [
      ...covered(plan, room, w, productMap, y - size.height / 2, y + size.height / 2),
      ...openingsOnWall(plan, room, w)
        .filter((o) => y - size.height / 2 < o.sill + o.height && y + size.height / 2 > o.sill)
        .map((o): [number, number] => [o.offset - o.width / 2 - 60, o.offset + o.width / 2 + 60]),
      // pictures that already hang there
      ...plan.decals
        .filter((d) => d.roomId === room.id && d.wall === w.index && Math.abs(d.y - y) < size.height / 2 + halfBox(d).hh)
        .map((d): [number, number] => [d.offset - halfBox(d).hw - 60, d.offset + halfBox(d).hw + 60]),
      [w.length, w.length],
    ].sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [a, b] of taken) {
      if (a - from > best.free) best = { wall: w.index, offset: (from + a) / 2, free: a - from };
      from = Math.max(from, b);
    }
  }
  // a little smaller when the gap is narrow, but still recognisable
  const k = Math.max(0.35, Math.min(1, (best.free - 80) / size.width));
  const d = fitDecal(plan, room, { roomId: room.id, source: "motiv:zweig", rotation: 0, wall: best.wall, offset: best.offset, y, width: Math.round(size.width * k), height: Math.round(size.height * k) });
  return { wall: d.wall, offset: d.offset, y: d.y, width: d.width, height: d.height };
}
