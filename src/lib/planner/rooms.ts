import { roomLabels } from "@/content/catalog";
import type { Product } from "@/lib/data/types";
import { inwardNormal, openingsOnWall, planBounds, pointInPolygon, walls, WALL_THICKNESS, type Pt, type Wall } from "./geometry";
import type { Opening, Plan, Room } from "./schema";

/**
 * Rooms next to each other.
 * A room's outline is its clear inner size. Neighbouring rooms stand one wall thickness apart, and that gap IS the one
 * wall between them: both rooms draw their half of it, doors cut through both halves.
 */

/** Rooms closer than this (mm) share one wall. 0 = older plans whose outlines touch directly. */
const SHARE_MAX = 260;
/** Thickness of the wall between rooms whose outlines touch (older plans). */
const THIN = 60;

export type SharedSpan = { from: number; to: number; gap: number; roomId: string; wall: number };

/** Stretches of wall `w` that are shared with a neighbouring room (mm along the wall). */
export function sharedSpans(plan: Plan, room: Room, w: Wall): SharedSpan[] {
  const n = inwardNormal(room, w);
  const dx = Math.cos(w.angle);
  const dy = Math.sin(w.angle);
  const out: SharedSpan[] = [];
  for (const r of plan.rooms) {
    if (r.id === room.id) continue;
    for (const v of walls(r)) {
      const m = inwardNormal(r, v);
      if (n[0] * m[0] + n[1] * m[1] > -0.999) continue; // must face each other
      const gap = -((v.a[0] - w.a[0]) * n[0] + (v.a[1] - w.a[1]) * n[1]);
      if (gap < -20 || gap > SHARE_MAX) continue;
      const s = (v.a[0] - w.a[0]) * dx + (v.a[1] - w.a[1]) * dy;
      const e = (v.b[0] - w.a[0]) * dx + (v.b[1] - w.a[1]) * dy;
      const from = Math.max(0, Math.min(s, e));
      const to = Math.min(w.length, Math.max(s, e));
      if (to - from > 50) out.push({ from, to, gap: Math.max(0, gap), roomId: r.id, wall: v.index });
    }
  }
  return out.sort((a, b) => a.from - b.from);
}

/** A stretch of wall: `out` mm outside and `inn` mm inside the room outline. Shared stretches are half a wall. */
export type WallSegment = { from: number; to: number; out: number; inn: number; shared: boolean };

export function wallSegments(plan: Plan, room: Room, w: Wall): WallSegment[] {
  const res: WallSegment[] = [];
  let cursor = 0;
  for (const s of sharedSpans(plan, room, w)) {
    const from = Math.max(cursor, s.from);
    if (s.to <= from) continue;
    if (from - cursor > 1) res.push({ from: cursor, to: from, out: WALL_THICKNESS, inn: 0, shared: false });
    res.push({ from, to: s.to, out: s.gap / 2, inn: s.gap < THIN ? (THIN - s.gap) / 2 : 0, shared: true });
    cursor = s.to;
  }
  if (w.length - cursor > 1) res.push({ from: cursor, to: w.length, out: WALL_THICKNESS, inn: 0, shared: false });
  return res;
}

/** The wall stretch at `along` mm. */
export const segmentAt = (plan: Plan, room: Room, w: Wall, along: number) => {
  const segs = wallSegments(plan, room, w);
  return segs.find((s) => along >= s.from - 1 && along <= s.to + 1) ?? segs[0];
};

/** True when the corner at the start of wall `index` points outwards (so outer wall faces must be extended to meet). */
export function convexCorner(room: Room, index: number) {
  const ws = walls(room);
  const prev = ws[(index - 1 + ws.length) % ws.length];
  const cur = ws[index];
  const n = inwardNormal(room, prev);
  return Math.cos(cur.angle) * n[0] + Math.sin(cur.angle) * n[1] > 0.01;
}

/* ───────── docking ───────── */

const shift = (pts: Pt[], dx: number, dy: number): Pt[] => pts.map(([x, y]) => [Math.round(x + dx), Math.round(y + dy)]);

function crosses(a: Pt, b: Pt, c: Pt, d: Pt) {
  const o = (p: Pt, q: Pt, r: Pt) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < -1 && o(c, d, a) * o(c, d, b) < -1;
}

/** Do two outlines overlap (touching edges do not count)? */
export function outlinesOverlap(a: Pt[], b: Pt[]) {
  const inset = (pts: Pt[]): Pt[] => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return pts.map(([x, y]) => {
      const l = Math.hypot(cx - x, cy - y) || 1;
      return [x + ((cx - x) / l) * 30, y + ((cy - y) / l) * 30];
    });
  };
  const A = inset(a);
  const B = inset(b);
  if (A.some((p) => pointInPolygon(p, b)) || B.some((p) => pointInPolygon(p, a))) return true;
  return A.some((p, i) => B.some((q, j) => crosses(p, A[(i + 1) % A.length], q, B[(j + 1) % B.length])));
}

const asRoom = (points: Pt[]): Room => ({ id: "_", name: "", type: "bad", points, height: 2500, floorMaterial: "", wallMaterial: "" });

/**
 * Magnetic move: pulls an outline to its neighbours so that exactly one wall fits between them, and lines up the corners.
 * Returns the corrected outline (unchanged when nothing is near).
 */
export function dockOutline(plan: Plan, roomId: string | null, points: Pt[], reach = 300): Pt[] {
  const others = plan.rooms.filter((r) => r.id !== roomId);
  const find = (pts: Pt[], along: Pt | null) => {
    let best: { d: number; v: Pt; dir: Pt } | null = null;
    const me = asRoom(pts);
    for (const w of walls(me)) {
      const n = inwardNormal(me, w);
      const dir: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
      if (along && Math.abs(n[0] * along[0] + n[1] * along[1]) < 0.99) continue;
      for (const r of others)
        for (const v of walls(r)) {
          const m = inwardNormal(r, v);
          if (n[0] * m[0] + n[1] * m[1] > -0.999) continue;
          const gap = -((v.a[0] - w.a[0]) * n[0] + (v.a[1] - w.a[1]) * n[1]);
          const s = (v.a[0] - w.a[0]) * dir[0] + (v.a[1] - w.a[1]) * dir[1];
          const e = (v.b[0] - w.a[0]) * dir[0] + (v.b[1] - w.a[1]) * dir[1];
          if (Math.min(w.length, Math.max(s, e)) - Math.max(0, Math.min(s, e)) < 200) continue;
          const d = gap - WALL_THICKNESS; // > 0: move towards the neighbour (against our inward normal)
          if (Math.abs(d) <= reach && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, v: [-n[0] * d, -n[1] * d], dir };
        }
    }
    return best as { d: number; v: Pt; dir: Pt } | null;
  };
  const first = find(points, null);
  if (!first) return points;
  const pts = shift(points, first.v[0], first.v[1]);
  // second axis: dock there as well, else line up with the closest corner of a neighbour
  const second = find(pts, first.dir);
  if (second) return shift(pts, second.v[0], second.v[1]);
  let align = Infinity;
  for (const r of others)
    for (const q of r.points)
      for (const p of pts) {
        const d = (q[0] - p[0]) * first.dir[0] + (q[1] - p[1]) * first.dir[1];
        if (Math.abs(d) <= reach && Math.abs(d) < Math.abs(align)) align = d;
      }
  return Number.isFinite(align) ? shift(pts, first.dir[0] * align, first.dir[1] * align) : pts;
}

/** Every free position directly beside another room (one wall apart, corners lined up). */
function dockPositions(plan: Plan, roomId: string | null, points: Pt[]): { pts: Pt[]; host: string }[] {
  const others = plan.rooms.filter((r) => r.id !== roomId);
  const me = asRoom(points);
  const out: { pts: Pt[]; host: string }[] = [];
  for (const w of walls(me)) {
    const n = inwardNormal(me, w);
    for (const r of others)
      for (const v of walls(r)) {
        const m = inwardNormal(r, v);
        if (n[0] * m[0] + n[1] * m[1] > -0.999) continue;
        for (const [from, to] of [
          [w.a, v.b],
          [w.b, v.a],
        ] as const) {
          const pts = shift(points, to[0] - from[0] + n[0] * WALL_THICKNESS, to[1] - from[1] + n[1] * WALL_THICKNESS);
          if (!others.some((o) => outlinesOverlap(pts, o.points as Pt[]))) out.push({ pts, host: r.id });
        }
      }
  }
  return out;
}

/** After dropping a room on top of another one: the nearest free place beside its neighbours. */
export function settleOutline(plan: Plan, roomId: string, points: Pt[]): Pt[] {
  if (!plan.rooms.some((r) => r.id !== roomId && outlinesOverlap(points, r.points as Pt[]))) return points;
  let best = points;
  let bestD = Infinity;
  for (const { pts } of dockPositions(plan, roomId, points)) {
    const d = Math.hypot(pts[0][0] - points[0][0], pts[0][1] - points[0][1]);
    if (d < bestD) [best, bestD] = [pts, d];
  }
  return best;
}

/**
 * Where a newly added room goes: beside `hostId` (or any room), where the floor plan stays most compact.
 * A hallway is preferred as neighbour, so every room can get a door to it.
 */
export function placeNewRoom(plan: Plan, points: Pt[], hostId?: string): Pt[] {
  if (!plan.rooms.length) return points;
  let best: Pt[] | null = null;
  let bestScore = Infinity;
  for (const { pts, host } of dockPositions(plan, null, points)) {
    const b = planBounds({ ...plan, rooms: [...plan.rooms, asRoom(pts)] });
    const w = (b.maxX - b.minX) / 1000;
    const d = (b.maxY - b.minY) / 1000;
    const type = plan.rooms.find((r) => r.id === host)?.type;
    const score = w * d + Math.abs(w - d) * 1.5 - (host === hostId ? 15 : 0) - (type === "flur" ? 8 : 0);
    if (score < bestScore - 0.001) [best, bestScore] = [pts, score];
  }
  if (best) return best;
  const b = planBounds(plan);
  return shift(points, b.maxX + WALL_THICKNESS - Math.min(...points.map((p) => p[0])), b.minY - Math.min(...points.map((p) => p[1])));
}

/** Move whole rooms together with the furniture standing in them. */
export function moveRooms(plan: Plan, moves: Map<string, Pt>): Plan {
  if (![...moves.values()].some(([x, y]) => x || y)) return plan;
  return {
    ...plan,
    rooms: plan.rooms.map((r) => {
      const m = moves.get(r.id);
      return m ? { ...r, points: shift(r.points as Pt[], m[0], m[1]) } : r;
    }),
    items: plan.items.map((it) => {
      const r = plan.rooms.find((x) => pointInPolygon([it.x, it.y], x.points as Pt[]));
      const m = r && moves.get(r.id);
      return m ? { ...it, x: it.x + m[0], y: it.y + m[1] } : it;
    }),
  };
}

/** Change a room's size; the rooms behind each moved wall move along, so shared walls stay shared. */
export function resizeRoom(plan: Plan, roomId: string, points: Pt[]): Plan {
  const room = plan.rooms.find((r) => r.id === roomId);
  if (!room) return plan;
  const moves = new Map<string, Pt>();
  if (points.length === room.points.length) {
    const before = walls(room);
    const after = walls({ ...room, points });
    const queue: { id: string; v: Pt }[] = [];
    for (const w of before) {
      const n = inwardNormal(room, w);
      const d = (after[w.index].a[0] - w.a[0]) * n[0] + (after[w.index].a[1] - w.a[1]) * n[1];
      if (Math.abs(d) < 1) continue;
      for (const s of sharedSpans(plan, room, w)) queue.push({ id: s.roomId, v: [n[0] * d, n[1] * d] });
    }
    while (queue.length) {
      const { id, v } = queue.shift()!;
      if (moves.has(id) || id === roomId) continue;
      moves.set(id, v);
      const r = plan.rooms.find((x) => x.id === id)!;
      for (const w of walls(r)) {
        // carry on only in the direction of movement
        const n = inwardNormal(r, w);
        if (n[0] * v[0] + n[1] * v[1] < -0.5) for (const s of sharedSpans(plan, r, w)) queue.push({ id: s.roomId, v });
      }
    }
  }
  const moved = moveRooms(plan, moves);
  const ws = walls({ ...room, points });
  return {
    ...moved,
    rooms: moved.rooms.map((r) => (r.id === roomId ? { ...r, points } : r)),
    openings: moved.openings
      .map((o) => {
        const w = o.roomId === roomId ? ws[o.wall] : undefined;
        return w ? { ...o, offset: Math.max(o.width / 2 + 20, Math.min(w.length - o.width / 2 - 20, o.offset)) } : o;
      })
      .filter((o) => o.roomId !== roomId || (ws[o.wall] && o.width + 40 <= ws[o.wall].length)),
  };
}

/* ───────── doors and windows ───────── */

export const OPENING_DEFAULT = {
  door: { width: 885, height: 2010, sill: 0 },
  window: { width: 1000, height: 1200, sill: 900 },
} as const;

/** Closest free position for an opening around `along` on this wall, or null when it does not fit. */
export function fitOpening(plan: Plan, room: Room, w: Wall, width: number, along: number, ignoreId?: string): number | null {
  const half = width / 2;
  if (w.length < width + 100) return null;
  const taken = openingsOnWall(plan, room, w)
    .filter((o) => o.id !== ignoreId)
    .map((o) => [o.offset - o.width / 2 - 60, o.offset + o.width / 2 + 60]);
  const ok = (x: number) => x - half >= 49 && x + half <= w.length - 49 && !taken.some(([s, e]) => x + half > s && x - half < e);
  const start = Math.max(half + 50, Math.min(w.length - half - 50, Math.round(along / 10) * 10));
  for (let k = 0; k <= w.length / 10; k++) for (const sign of [1, -1]) if (ok(start + sign * k * 10)) return start + sign * k * 10;
  return null;
}

/** A sensible door or window for a room without one: doors to the hallway, windows on an outside wall. */
export function suggestOpening(plan: Plan, room: Room, kind: Opening["kind"], productMap: Map<string, Product>): Omit<Opening, "id"> | null {
  let best: Omit<Opening, "id"> | null = null;
  let bestScore = -Infinity;
  for (const w of walls(room)) {
    const spans = sharedSpans(plan, room, w);
    const size = { ...OPENING_DEFAULT[kind] };
    const places =
      kind === "door" && spans.length
        ? spans.map((s) => ({ at: (s.from + s.to) / 2, flur: plan.rooms.find((r) => r.id === s.roomId)?.type === "flur", room: s.to - s.from }))
        : [0.5, 0.2, 0.8].map((t) => ({ at: w.length * t, flur: false, room: 0 }));
    for (const p of places) {
      const offset = fitOpening(plan, room, w, size.width, p.at);
      if (offset === null) continue;
      const inside = spans.some((s) => offset > s.from - size.width / 2 && offset < s.to + size.width / 2);
      if (kind === "window" && inside) continue; // windows only look outside
      const o = { roomId: room.id, wall: w.index, kind, offset, ...size };
      const blocked = itemsInFront({ ...plan, openings: [] }, { ...o, id: "_" }, productMap).length;
      const score = (p.flur ? 30 : 0) + (p.room >= size.width ? 20 : 0) + w.length / 2000 - blocked * 25 - (p.at === w.length / 2 ? 0 : 1);
      if (score > bestScore) [best, bestScore] = [o, score];
    }
  }
  return best;
}

/** Furniture standing in a door's way, or covering a window. */
export function itemsInFront(plan: Plan, o: Opening, productMap: Map<string, Product>) {
  const room = plan.rooms.find((r) => r.id === o.roomId);
  const w = room && walls(room)[o.wall];
  if (!room || !w) return [];
  const n = inwardNormal(room, w);
  // a door needs its whole width where the leaf swings, and a step's depth on the other side
  const depth = o.kind === "window" ? 150 : o.swing === "out" ? 600 : Math.max(600, o.width);
  const behind = o.swing === "out" ? Math.max(600, o.width + WALL_THICKNESS) : 600;
  const d: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
  return plan.items.filter((it) => {
    const p = productMap.get(it.productSlug);
    if (!p || p.mount === "ceiling" || p.shape === "rug") return false;
    const base = p.elevation ?? 0;
    if (base + p.height <= o.sill + 50 || base >= o.sill + o.height) return false;
    const v: Pt = [it.x - w.a[0], it.y - w.a[1]];
    const along = v[0] * d[0] + v[1] * d[1];
    const perp = v[0] * n[0] + v[1] * n[1];
    // half extents of the rotated footprint along the wall and away from it
    const a = (it.rotation * Math.PI) / 180 - w.angle;
    const c = Math.abs(Math.cos(a));
    const s = Math.abs(Math.sin(a));
    const ha = (p.width * c + p.depth * s) / 2;
    const hp = (p.width * s + p.depth * c) / 2;
    // both sides of a door must stay clear
    const near = o.kind === "door" ? perp + hp > -behind && perp - hp < depth : perp + hp > 0 && perp - hp < depth;
    return near && along + ha > o.offset - o.width / 2 + 30 && along - ha < o.offset + o.width / 2 - 30;
  });
}

export type PlanIssue = { id: string; kind: "door" | "window" | "blocked"; roomId: string; openingId?: string; text: string };

const NEEDS_WINDOW = new Set<Room["type"]>(["bad", "kueche", "wohnen", "schlafen", "kinder"]);

/** What is still missing before a plan can be built: doors, windows, and furniture in front of them. */
export function planIssues(plan: Plan, productMap: Map<string, Product>): PlanIssue[] {
  const out: PlanIssue[] = [];
  for (const r of plan.rooms) {
    const name = r.name || roomLabels[r.type];
    const ops = walls(r).flatMap((w) => openingsOnWall(plan, r, w));
    if (!ops.some((o) => o.kind === "door")) out.push({ id: `d-${r.id}`, kind: "door", roomId: r.id, text: `${name}: Es fehlt eine Tür.` });
    if (NEEDS_WINDOW.has(r.type) && !r.noWindow && !ops.some((o) => o.kind === "window")) out.push({ id: `w-${r.id}`, kind: "window", roomId: r.id, text: `${name}: Es fehlt ein Fenster.` });
  }
  for (const o of plan.openings) {
    const blocked = itemsInFront(plan, o, productMap);
    if (!blocked.length) continue;
    const name = productMap.get(blocked[0].productSlug)?.name ?? "Ein Objekt";
    out.push({ id: `b-${o.id}`, kind: "blocked", roomId: o.roomId, openingId: o.id, text: `${name} steht ${o.kind === "door" ? "vor der Tür" : "vor dem Fenster"}.` });
  }
  return out;
}

/** Material of one wall: its own, or the room's. */
export const wallMaterialOf = (room: Room, wall: number) => room.wallMaterials?.[String(wall)] ?? room.wallMaterial;
