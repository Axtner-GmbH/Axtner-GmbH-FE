import type { Opening, Plan, Room } from "./schema";

export type Pt = [number, number];
export type Wall = { a: Pt; b: Pt; length: number; angle: number; index: number };

export const GRID = 50; // mm snap
export const WALL_THICKNESS = 120; // mm, outside the room outline; also the gap between two rooms that share a wall

export const snap = (v: number, step = GRID) => Math.round(v / step) * step;

export function polygonArea(points: Pt[]) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
}

/** m² with one decimal */
export const areaM2 = (room: Room) => Math.round(polygonArea(room.points as Pt[]) / 100000) / 10;

export function centroid(points: Pt[]): Pt {
  const x = points.reduce((s, p) => s + p[0], 0) / points.length;
  const y = points.reduce((s, p) => s + p[1], 0) / points.length;
  return [x, y];
}

export function walls(room: Room): Wall[] {
  return room.points.map((a, i) => {
    const b = room.points[(i + 1) % room.points.length] as Pt;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return { a: a as Pt, b, length: Math.hypot(dx, dy), angle: Math.atan2(dy, dx), index: i };
  });
}

/**
 * Interior angle at every corner of a room (degrees, 0–360: an inner corner of an L-shaped room is 270°),
 * with unit vectors along both walls and the bisector pointing into the room – for angle labels and arcs.
 */
export function cornerAngles(room: Room): { deg: number; along: [Pt, Pt]; inward: Pt; sweep: 0 | 1 }[] {
  const pts = room.points as Pt[];
  let signed = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    signed += x1 * y2 - x2 * y1;
  }
  const dir = signed >= 0 ? 1 : -1;
  const unit = ([x, y]: Pt): Pt => {
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  return pts.map((c, i) => {
    const p = pts[(i - 1 + pts.length) % pts.length];
    const n = pts[(i + 1) % pts.length];
    const u = unit([p[0] - c[0], p[1] - c[1]]); // towards the previous corner
    const v = unit([n[0] - c[0], n[1] - c[1]]); // towards the next corner
    // angle turning from v to u; the room's winding decides which side is inside
    let a = Math.atan2(v[0] * u[1] - v[1] * u[0], v[0] * u[0] + v[1] * u[1]);
    if (a < 0) a += 2 * Math.PI;
    const inner = dir > 0 ? a : 2 * Math.PI - a;
    const half = (dir * inner) / 2;
    const inward: Pt = [v[0] * Math.cos(half) - v[1] * Math.sin(half), v[0] * Math.sin(half) + v[1] * Math.cos(half)];
    return { deg: (inner * 180) / Math.PI, along: [v, u], inward, sweep: dir > 0 ? 1 : 0 };
  });
}

export function perimeter(room: Room) {
  return walls(room).reduce((s, w) => s + w.length, 0);
}

export function pointInPolygon([x, y]: Pt, pts: Pt[]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Inward normal of a wall (points into the room). */
export function inwardNormal(room: Room, w: Wall): Pt {
  const nx = -Math.sin(w.angle);
  const ny = Math.cos(w.angle);
  const mid: Pt = [(w.a[0] + w.b[0]) / 2 + nx * 10, (w.a[1] + w.b[1]) / 2 + ny * 10];
  return pointInPolygon(mid, room.points as Pt[]) ? [nx, ny] : [-nx, -ny];
}

/** Closest wall to a point; returns the wall, the projected distance along it and the perpendicular distance. */
export function nearestWall(room: Room, p: Pt) {
  let best: { wall: Wall; along: number; dist: number } | null = null;
  for (const w of walls(room)) {
    const dx = w.b[0] - w.a[0];
    const dy = w.b[1] - w.a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dy) / (w.length * w.length || 1)));
    const px = w.a[0] + t * dx;
    const py = w.a[1] + t * dy;
    const dist = Math.hypot(p[0] - px, p[1] - py);
    if (!best || dist < best.dist) best = { wall: w, along: t * w.length, dist };
  }
  return best;
}

export function rectRoom(x: number, y: number, w: number, d: number): Pt[] {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + d],
    [x, y + d],
  ];
}

export function openingsOf(plan: Plan, roomId: string, wall: number): Opening[] {
  return plan.openings.filter((o) => o.roomId === roomId && o.wall === wall).sort((a, b) => a.offset - b.offset);
}

export function roomAt(plan: Plan, p: Pt) {
  return plan.rooms.find((r) => pointInPolygon(p, r.points as Pt[]));
}

export function planBounds(plan: Plan) {
  const pts = plan.rooms.flatMap((r) => r.points);
  if (!pts.length) return { minX: 0, minY: 0, maxX: 4000, maxY: 3000 };
  return {
    minX: Math.min(...pts.map((p) => p[0])),
    minY: Math.min(...pts.map((p) => p[1])),
    maxX: Math.max(...pts.map((p) => p[0])),
    maxY: Math.max(...pts.map((p) => p[1])),
  };
}

export const formatMm = (mm: number) => `${(mm / 1000).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m`;

/** World position of an opening's centre. */
export function openingCenter(room: Room, o: Opening): Pt | null {
  const w = walls(room)[o.wall];
  if (!w) return null;
  return [w.a[0] + Math.cos(w.angle) * o.offset, w.a[1] + Math.sin(w.angle) * o.offset];
}

/**
 * All openings that cut a wall: its own plus those of neighbouring rooms that sit on the same
 * line (shared walls), expressed as offsets along this wall. Avoids a door being walled up from the other side.
 */
export function openingsOnWall(plan: Plan, room: Room, w: Wall): Opening[] {
  const res: Opening[] = [];
  const dx = Math.cos(w.angle);
  const dy = Math.sin(w.angle);
  for (const o of plan.openings) {
    const r = o.roomId === room.id ? room : plan.rooms.find((x) => x.id === o.roomId);
    if (!r) continue;
    if (r.id === room.id) {
      if (o.wall === w.index) res.push(o);
      continue;
    }
    const c = openingCenter(r, o);
    if (!c) continue;
    const along = (c[0] - w.a[0]) * dx + (c[1] - w.a[1]) * dy;
    const perp = Math.abs(-(c[0] - w.a[0]) * dy + (c[1] - w.a[1]) * dx);
    if (perp < 265 && Math.abs(Math.sin(walls(r)[o.wall].angle - w.angle)) < 0.01 && along > 0 && along < w.length) res.push({ ...o, offset: along });
  }
  return res.sort((a, b) => a.offset - b.offset);
}
