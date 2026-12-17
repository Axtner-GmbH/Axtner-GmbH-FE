import type { PlacementRule, Product, Style, StylePackage } from "@/lib/data/types";
import { isBuilding } from "./floors";
import { inwardNormal, openingsOnWall, pointInPolygon, polygonArea, walls, type Pt, type Wall } from "./geometry";
import type { Plan, PlanItem, Room } from "./schema";
import { band, blocksWalking, closedStretches, doorZones, footprint, frontZone, insideRoom, overlap, standingPoint, takesSpace, spaceInFront, walkable } from "./space";


/** Rotation (deg) so the item's front (local +y) faces along the inward normal. */
export function rotationFacing(n: Pt) {
  return (Math.atan2(-n[0], n[1]) * 180) / Math.PI;
}

/** Position of an item standing against wall `w` with its centre `along` mm from the wall start. */
export function placeOnWall(room: Room, w: Wall, along: number, depth: number, gap = 5) {
  const n = inwardNormal(room, w);
  const dx = Math.cos(w.angle);
  const dy = Math.sin(w.angle);
  return {
    x: Math.round(w.a[0] + dx * along + n[0] * (depth / 2 + gap)),
    y: Math.round(w.a[1] + dy * along + n[1] * (depth / 2 + gap)),
    rotation: Math.round(rotationFacing(n)),
  };
}

/* ───────── what belongs into a bathroom of this size ───────── */

/** Neutral double washbasin: the only one in the catalogue with two bowls. */
const DOUBLE = "waschtisch-doppel-120";
const DOUBLE_VARIANT: Record<Style, string> = { modern: "weiss", natuerlich: "eiche", klassisch: "weiss", abwechslungsreich: "salbei" };
/** Bathtubs and showers per style, for packages that bring only one of them. First one that fits wins. */
const TUBS: Record<Style, string[]> = {
  modern: ["einbau-badewannen-kaldewei-puro-duo", "einbau-badewannen-villeroy-boch-empora-2-0"],
  natuerlich: ["freistehende-badewannen-knief-fresh", "freistehende-badewannen-knief-fresh-xs", "einbau-badewannen-villeroy-boch-empora-2-0"],
  klassisch: ["einbau-badewannen-kaldewei-puro-duo", "einbau-badewannen-villeroy-boch-empora-2-0"],
  abwechslungsreich: ["freistehende-badewannen-nuovvo-vostok", "freistehende-badewannen-knief-fresh-xs", "einbau-badewannen-villeroy-boch-empora-2-0"],
};
const SHOWERS = ["duschabtrennungen-walk-in-ronal-bathrooms-easy-2-0", "duschabtrennungen-ecke-ronal-bathrooms-oriana"];
/** From these floor areas (m²) on there is room for a second washbasin, and for bathtub and shower together. */
const DOUBLE_FROM = 7;
const TUB_AND_SHOWER_FROM = 7.5;

type Piece = { p: Product; variant?: string; rule: PlacementRule };

/** Sets of main fixtures from generous to modest; the first that fits with enough space to move is used. */
function bathSets(area: number, pkg: StylePackage, catalog: Map<string, Product>): Piece[][] {
  const own = pkg.items.flatMap((e): Piece[] => {
    const p = catalog.get(e.productSlug);
    return p ? [{ p, variant: e.variant, rule: e.rule }] : [];
  });
  const pick = (slugs: string[], rule: PlacementRule): Piece[] => slugs.flatMap((s) => (catalog.has(s) ? [{ p: catalog.get(s)!, rule }] : []));
  const of = (c: Product["category"]) => own.filter((e) => e.p.category === c);
  const unique = (list: Piece[]) => list.filter((e, i) => list.findIndex((x) => x.p.slug === e.p.slug) === i);

  const tubs = unique([...of("badewanne"), ...pick(TUBS[pkg.style], "longest-wall")]);
  const showers = unique([...of("dusche").filter((e) => e.p.shape === "shower"), ...pick(SHOWERS, "corner")]);
  const single = of("waschtisch").find((e) => e.p.shape === "vanity") ?? of("waschtisch")[0];
  const double = catalog.get(DOUBLE) ? [{ p: catalog.get(DOUBLE)!, variant: DOUBLE_VARIANT[pkg.style], rule: "longest-wall" as const }] : [];
  const compact = [...catalog.values()].filter((p) => !p.hidden && p.shape === "vanity" && p.width <= 620).sort((a, b) => a.width - b.width)[0];
  const basins: Piece[] = [...(area >= DOUBLE_FROM ? double : []), ...(single ? [single] : [])];
  const small: Piece[] = [...(single ? [single] : []), ...(compact ? [{ p: compact, rule: "any-wall" as const }] : [])];
  const wc = of("wc").filter((e) => e.p.shape === "toilet").slice(0, 1);
  const bidet = area >= 10 ? of("bidet").slice(0, 1) : [];

  const sets: Piece[][] = [];
  const tubFirst = of("badewanne").length > 0 && !of("dusche").length;
  if (area >= TUB_AND_SHOWER_FROM) {
    for (const extra of bidet.length ? [bidet, []] : [[]]) for (const b of basins) for (const t of tubs) for (const s of showers) sets.push([t, s, b, ...wc, ...extra]);
  }
  const withTub = () => {
    if (area >= 4.5) for (const b of area >= 6 ? [...basins, ...small] : small) for (const t of tubs.filter((x) => x.p.shape === "bathtub" || area >= 7)) sets.push([t, b, ...wc]);
  };
  if (tubFirst) withTub();
  for (const b of [...basins, ...small]) for (const s of showers) sets.push([s, b, ...wc]);
  if (!tubFirst) withTub();
  for (const b of small) sets.push([b, ...wc]);
  if (wc.length) sets.push(wc);
  if (single) sets.push([single]);
  return sets;
}

/* ───────── placing ───────── */

type Placed = { piece: Piece; spot: { x: number; y: number; rotation: number }; wall?: number; along?: number; box: Pt[]; front: Pt[] | null };
type Layout = { placed: Placed[]; score: number };

/** Free space to the left and right of fixtures (mm), so nobody sits wedged between two walls. */
const SIDE: Partial<Record<Product["shape"], number>> = { toilet: 200, bidet: 200, vanity: 20, basin: 100 };

class Space {
  ws: Wall[];
  area: number;
  doors: ReturnType<typeof doorZones>;
  constructor(
    readonly plan: Plan,
    readonly room: Room,
    /** Stairs and stair openings: always in place */
    readonly fixed: Placed[] = [],
  ) {
    this.ws = walls(room);
    this.area = polygonArea(room.points as Pt[]) / 1e6;
    this.doors = doorZones(plan, room);
  }
  /** The piece at this spot if it fits with everything already placed, else null. */
  fit(piece: Piece, spot: Placed["spot"], placed: Placed[], extra: Partial<Placed> = {}): Placed | null {
    const { p } = piece;
    const box = footprint(spot, p);
    if (!insideRoom(box, this.room)) return null;
    const [lo, hi] = band(p);
    if (takesSpace(p) && lo < 2000 && this.doors.some((d) => overlap(box, d.zone, 20))) return null;
    const need = spaceInFront(p);
    const front = need ? frontZone(spot, p, need) : null;
    if (front && !insideRoom(front, this.room)) return null;
    const side = SIDE[p.shape] ?? 0;
    const wide = side ? footprint(spot, { width: p.width + side * 2, depth: p.depth }) : box;
    for (const o of this.fixed.length ? [...this.fixed, ...placed] : placed) {
      const q = o.piece.p;
      if (!takesSpace(q) || !takesSpace(p)) continue;
      const [lo2, hi2] = band(q);
      if (lo < hi2 && lo2 < hi) {
        if (overlap(box, o.box, 5)) return null;
        const gap = Math.max(side, SIDE[q.shape] ?? 0);
        if (gap && overlap(wide, footprint(o.spot, { width: q.width + (SIDE[q.shape] ?? 0) * 2, depth: q.depth }), side + (SIDE[q.shape] ?? 0) - gap + 5)) return null;
      }
      if (front && blocksWalking(q) && overlap(front, o.box, 10)) return null;
      if (o.front && blocksWalking(p) && overlap(o.front, box, 10)) return null;
    }
    return { piece, spot, box, front, ...extra };
  }
  /** Positions along every wall where the piece stands with its back to it. */
  *alongWalls(p: Product, step = 100): Generator<{ w: Wall; along: number; end: boolean }> {
    const half = p.width / 2;
    const [lo, hi] = band(p);
    const side = SIDE[p.shape] ?? 0;
    for (const w of this.ws) {
      const first = half + Math.max(5, side);
      const last = w.length - half - Math.max(5, side);
      if (last < first) continue;
      const closed = closedStretches(this.plan, this.room, w, lo, hi);
      const free = (a: number) => !closed.some(([s, e]) => a + half > s && a - half < e);
      const at = [first];
      for (let a = Math.ceil(first / step) * step; a < last; a += step) at.push(a);
      at.push(last);
      for (const along of at) if (free(along)) yield { w, along, end: along === first || along === last };
    }
  }
  hasWindow(w: Wall) {
    return openingsOnWall(this.plan, this.room, w).some((o) => o.kind === "window");
  }
}

const center = (poly: Pt[]): Pt => [(poly[0][0] + poly[2][0]) / 2, (poly[0][1] + poly[2][1]) / 2];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** How well a fixture sits here, apart from fitting at all. */
function rate(s: Space, c: Placed, placed: Placed[]): number {
  const { p } = c.piece;
  const at = center(c.box);
  let score = 0;
  // narrow leftovers next to a fixture are dirt traps: either flush or clearly apart
  if (c.wall !== undefined && c.along !== undefined && p.shape !== "toilet" && p.shape !== "bidet") {
    const w = s.ws[c.wall];
    for (const gap of [c.along - p.width / 2, w.length - c.along - p.width / 2]) if (gap > 30 && gap < 350) score -= 1;
  }
  for (const d of s.doors) {
    const away = dist(d.step, at) / 1000;
    score += Math.min(away, 3) * 0.35;
    // the WC should not be the first thing you see
    if (p.shape === "toilet") {
      const v: Pt = [at[0] - d.step[0], at[1] - d.step[1]];
      const n: Pt = [d.zone[3][0] - d.zone[0][0], d.zone[3][1] - d.zone[0][1]];
      const cos = (v[0] * n[0] + v[1] * n[1]) / (Math.hypot(...v) * Math.hypot(...n) || 1);
      if (cos > 0.9) score -= 1.6;
    }
  }
  const w = c.wall === undefined ? undefined : s.ws[c.wall];
  if (w) {
    if (p.category === "badewanne") score += (s.hasWindow(w) ? 1 : 0) + w.length / 5000;
    if (p.category === "waschtisch") {
      // a mirror has to fit above it
      const closed = closedStretches(s.plan, s.room, w, 1100, 1900);
      if (closed.some(([a, b]) => c.along! + 400 > a && c.along! - 400 < b)) score -= 5;
      if (placed.some((o) => o.piece.p.category === "dusche" && o.wall === c.wall)) score += 0.2;
    }
    if (p.shape === "toilet" || p.shape === "bidet") {
      // beside its neighbours, not in the middle of an empty wall
      const gap = Math.min(c.along! - p.width / 2, w.length - c.along! - p.width / 2);
      score -= Math.min(gap, 1200) / 1500;
      const partner = placed.find((o) => o.piece.p.shape === "toilet" && p.shape === "bidet");
      if (partner) score -= dist(partner.spot as unknown as Pt, at) / 1000;
      if (s.hasWindow(w)) score -= 0.2;
      // not on a short or slanted wall when there is a straight one
      const long = s.ws.reduce((a, b) => (b.length > a.length ? b : a));
      if (w.length < 1200 || Math.abs(Math.sin(2 * (w.angle - long.angle))) > 0.1) score -= 2;
    }
  }
  return score;
}

function candidates(s: Space, piece: Piece, placed: Placed[]): Placed[] {
  const { p } = piece;
  const out: Placed[] = [];
  const add = (c: Placed | null) => c && out.push(c);
  if (p.shape === "shower") {
    // the closed glass side stands right, the open side leans on the wall: only corners where that wall is long enough
    for (const w of s.ws) {
      const n = inwardNormal(s.room, w);
      const start = -Math.sin(w.angle) * n[0] + Math.cos(w.angle) * n[1] > 0; // wall runs left to right, seen from inside
      const along = start ? p.width / 2 + 5 : w.length - p.width / 2 - 5;
      const next = s.ws[(w.index + (start ? -1 : 1) + s.ws.length) % s.ws.length];
      if (next.length < p.depth || Math.abs(Math.cos(next.angle - w.angle)) > 0.05 || w.length < p.width + 5) continue;
      const [lo, hi] = band(p);
      const tooLow = (wall: Wall, from: number, to: number) => closedStretches(s.plan, s.room, wall, lo, hi).some(([a, b]) => from < b && to > a);
      if (tooLow(w, along - p.width / 2, along + p.width / 2)) continue;
      const corner = start ? next.length : 0;
      if (tooLow(next, Math.min(corner, start ? corner - p.depth : 0), Math.max(corner, start ? corner : p.depth))) continue;
      add(s.fit(piece, placeOnWall(s.room, w, along, p.depth), placed, { wall: w.index, along }));
    }
    return out;
  }
  const big = p.category === "badewanne";
  const gaps = p.shape === "bathtub-freestanding" ? (s.area > 12 ? [250, 120] : [120, 60]) : [5];
  for (const { w, along, end } of s.alongWalls(p, big ? 200 : 100)) {
    if (p.shape === "bathtub" && !end) continue; // built-in tubs belong in a corner
    for (const gap of gaps) add(s.fit(piece, placeOnWall(s.room, w, along, p.depth, gap), placed, { wall: w.index, along }));
  }
  return out;
}

const KEEP = 45;

/** Best arrangement of a set of fixtures (beam search), or null when they do not fit with enough space to move. */
function arrange(s: Space, set: Piece[]): Placed[] | null {
  let beam: Layout[] = [{ placed: [], score: 0 }];
  for (const piece of set) {
    const next: Layout[] = [];
    for (const b of beam) for (const c of candidates(s, piece, b.placed)) next.push({ placed: [...b.placed, c], score: b.score + rate(s, c, b.placed) });
    if (!next.length) return null;
    beam = next.sort((a, b) => b.score - a.score).slice(0, KEEP);
  }
  let best: Layout | null = null;
  for (const b of beam.slice(0, 24)) {
    const open = comfort(s, b.placed);
    if (open === null) continue;
    const score = b.score + open * 1.2;
    if (!best || score > best.score) best = { placed: b.placed, score };
  }
  return best?.placed ?? null;
}

/** Free floor (m²) when every fixture and door can be reached, otherwise null. */
function comfort(s: Space, placed: Placed[]): number | null {
  const boxes = [...s.fixed, ...placed].filter((c) => blocksWalking(c.piece.p)).map((c) => c.box);
  const first = s.doors[0]?.step ?? placed.map((c) => standingPoint(c.spot, c.piece.p))[0];
  if (!first) return 0;
  const walk = walkable(s.room, boxes, first, 250);
  if (!s.doors.every((d) => walk.reaches(d.step, 250))) return null;
  if (!placed.every((c) => !spaceInFront(c.piece.p) || walk.reaches(standingPoint(c.spot, c.piece.p), 250))) return null;
  return walk.area;
}

/** Adds a piece in its best place if that keeps everything usable. */
function addOne(s: Space, placed: Placed[], piece: Piece, spots: Placed[], rating: (c: Placed) => number) {
  const ranked = spots.map((c) => ({ c, r: rating(c) })).sort((a, b) => b.r - a.r);
  for (const { c } of ranked.slice(0, 12)) if (!blocksWalking(piece.p) || comfort(s, [...placed, c]) !== null) return void placed.push(c);
}

const wallSpots = (s: Space, piece: Piece, placed: Placed[], step = 100) => {
  const out: Placed[] = [];
  for (const { w, along } of s.alongWalls(piece.p, step)) {
    const c = s.fit(piece, placeOnWall(s.room, w, along, piece.p.depth), placed, { wall: w.index, along });
    if (c) out.push(c);
  }
  return out;
};

/** A point well inside the room, with the walls' direction of the longest wall. */
function middle(s: Space): { at: Pt; rotation: number } {
  const pts = s.room.points as Pt[];
  const long = [...s.ws].sort((a, b) => b.length - a.length)[0];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  let at: Pt = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  // L and U shapes: the bounding box centre can lie outside
  let bestD = -1;
  for (let i = 1; i < 12; i++)
    for (let j = 1; j < 12; j++) {
      const p: Pt = [Math.min(...xs) + ((Math.max(...xs) - Math.min(...xs)) * i) / 12, Math.min(...ys) + ((Math.max(...ys) - Math.min(...ys)) * j) / 12];
      const size = { width: 20, depth: 20 };
      if (!insideRoom(footprint({ x: p[0], y: p[1], rotation: 0 }, size), s.room)) continue;
      const d = Math.min(...s.ws.map((w) => Math.abs(-(p[0] - w.a[0]) * Math.sin(w.angle) + (p[1] - w.a[1]) * Math.cos(w.angle))));
      if (d > bestD + 1) [bestD, at] = [d, p];
    }
  return { at: [Math.round(at[0]), Math.round(at[1])], rotation: Math.round(rotationFacing(inwardNormal(s.room, long))) };
}

/** Free-standing pieces (tables, rugs) around the middle of the room, in both directions. */
function floorSpots(s: Space, piece: Piece, placed: Placed[], ring: number, focus?: Pt): Placed[] {
  const pts = s.room.points as Pt[];
  const { at, rotation } = middle(s);
  const c0 = focus ?? at;
  const out: Placed[] = [];
  const { p } = piece;
  for (let x = Math.min(...pts.map((q) => q[0])); x <= Math.max(...pts.map((q) => q[0])); x += 150)
    for (let y = Math.min(...pts.map((q) => q[1])); y <= Math.max(...pts.map((q) => q[1])); y += 150)
      for (const r of [rotation, rotation + 90]) {
        const spot = { x: Math.round(x), y: Math.round(y), rotation: ((r % 360) + 360) % 360 };
        const grown = footprint(spot, { width: p.width + ring * 2, depth: p.depth + ring * 2 });
        if (!insideRoom(ring ? grown : footprint(spot, p), s.room)) continue;
        if (ring && placed.some((o) => blocksWalking(o.piece.p) && overlap(grown, o.box, 10))) continue;
        const c = s.fit({ ...piece, p: { ...p, clearance: undefined } }, spot, placed);
        if (c) out.push({ ...c, piece });
      }
  return out.sort((a, b) => dist(center(a.box), c0) - dist(center(b.box), c0));
}

/* ───────── rooms ───────── */

function furnishBath(s: Space, pkg: StylePackage, catalog: Map<string, Product>): Placed[] {
  let placed: Placed[] = [];
  for (const set of bathSets(s.area, pkg, catalog)) {
    const hit = arrange(s, set);
    if (hit) {
      placed = [...hit];
      break;
    }
  }
  const basin = placed.find((c) => c.piece.p.category === "waschtisch");
  // a washbasin without a mirror looks unfinished
  const mirror = catalog.has("spiegel-emco-round") && !pkg.items.some((e) => catalog.get(e.productSlug)?.category === "spiegel");
  const extras: StylePackage["items"] = mirror ? [{ productSlug: "spiegel-emco-round", rule: "any-wall" }] : [];
  for (const e of [...extras, ...pkg.items]) {
    const asked = catalog.get(e.productSlug);
    // a low pendant belongs over a table, not where people stand and shower
    const p = asked?.shape === "lamp-pendant" ? catalog.get("deckenleuchte") : asked;
    if (!p) continue;
    const piece: Piece = { p, variant: p === asked ? e.variant : undefined, rule: e.rule };
    if (["badewanne", "dusche", "waschtisch", "wc", "bidet"].includes(p.category)) continue;
    if (p.mount === "ceiling") {
      const m = middle(s);
      placed.push({ piece, spot: { x: m.at[0], y: m.at[1], rotation: m.rotation }, box: [], front: null });
    } else if (p.category === "spiegel") {
      if (!basin || basin.wall === undefined) continue;
      const w = s.ws[basin.wall];
      const c = s.fit(piece, placeOnWall(s.room, w, Math.max(p.width / 2 + 5, Math.min(w.length - p.width / 2 - 5, basin.along!)), p.depth), placed, { wall: w.index, along: basin.along });
      const [lo, hi] = band(p);
      if (c && !closedStretches(s.plan, s.room, w, lo, hi).some(([a, b]) => basin.along! + p.width / 2 > a && basin.along! - p.width / 2 < b)) placed.push(c);
    } else if (p.category === "heizkoerper") {
      // reachable from shower or tub, never behind them
      const wet = placed.filter((c) => c.piece.p.category === "dusche" || c.piece.p.category === "badewanne");
      addOne(s, placed, piece, wallSpots(s, piece, placed), (c) => -Math.min(...wet.map((o) => dist(center(o.box), center(c.box))), 4000) / 1000 - (s.doors.some((d) => dist(d.step, center(c.box)) < 900) ? 1 : 0));
    } else if (p.mount === "wall") addOne(s, placed, piece, wallSpots(s, piece, placed, 200), (c) => -Math.abs(c.along! - s.ws[c.wall!].length / 2) / 1000);
    else if (p.shape !== "plant" || s.area >= 6) addOne(s, placed, piece, wallSpots(s, piece, placed), (c) => Math.min(...s.doors.map((d) => dist(d.step, center(c.box))), 4000) / 1000 - Math.min(c.along! - p.width / 2, s.ws[c.wall!].length - c.along! - p.width / 2) / 400);
  }
  return placed;
}

/** Base units side by side on the best wall, wall units above them where no window is in the way. */
function kitchenRun(s: Space, placed: Placed[], base: Piece, upper: Piece | undefined, wanted: number) {
  const { p } = base;
  let best: Placed[] = [];
  for (const w of s.ws)
    for (const from of [5, w.length - 5]) {
      const run: Placed[] = [];
      const dir = from === 5 ? 1 : -1;
      for (let i = 0; i < Math.max(wanted, s.area >= 9 ? 4 : 3); i++) {
        const along = from + dir * (p.width * (i + 0.5));
        const [lo, hi] = band(p);
        if (along < p.width / 2 || along > w.length - p.width / 2) break;
        if (closedStretches(s.plan, s.room, w, lo, hi).some(([a, b]) => along + p.width / 2 > a && along - p.width / 2 < b)) break;
        const c = s.fit(base, placeOnWall(s.room, w, along, p.depth), [...placed, ...run], { wall: w.index, along });
        if (!c) break;
        run.push(c);
      }
      if (run.length > best.length && comfort(s, [...placed, ...run]) !== null) best = run;
    }
  placed.push(...best);
  if (!upper) return;
  for (const b of best) {
    const w = s.ws[b.wall!];
    const [lo, hi] = band(upper.p);
    const half = upper.p.width / 2;
    if (closedStretches(s.plan, s.room, w, lo, hi).some(([a, c]) => b.along! + half > a && b.along! - half < c)) continue;
    const c = s.fit(upper, placeOnWall(s.room, w, b.along!, upper.p.depth), placed, { wall: w.index, along: b.along });
    if (c) placed.push(c);
  }
}

function furnishOther(s: Space, pkg: StylePackage, catalog: Map<string, Product>): Placed[] {
  const placed: Placed[] = [];
  const pieces = pkg.items.flatMap((e): Piece[] => (catalog.has(e.productSlug) ? [{ p: catalog.get(e.productSlug)!, variant: e.variant, rule: e.rule }] : []));
  const bases = pieces.filter((e) => e.p.shape === "kitchen-base");
  if (bases.length)
    kitchenRun(
      s,
      placed,
      bases[0],
      pieces.find((e) => e.p.shape === "kitchen-wall"),
      bases.length,
    );
  const rest = pieces.filter((e) => !e.p.shape.startsWith("kitchen"));
  // large pieces first, rugs and lamps last
  const order = (e: Piece) => (e.p.mount === "ceiling" ? 9 : e.p.shape === "rug" ? 8 : e.p.mount === "wall" ? 6 : -(e.p.width * e.p.depth) / 1e7);
  for (const piece of [...rest].sort((a, b) => order(a) - order(b))) {
    const { p } = piece;
    const seat = placed.find((c) => c.piece.p.shape === "sofa" || c.piece.p.shape === "bed");
    if (p.mount === "ceiling") {
      const m = middle(s);
      const table = placed.find((c) => c.piece.p.shape === "table");
      const at = table && p.shape === "lamp-pendant" ? center(table.box) : m.at;
      placed.push({ piece, spot: { x: Math.round(at[0]), y: Math.round(at[1]), rotation: m.rotation }, box: [], front: null });
    } else if (p.shape === "rug") {
      const focus = seat && standingPoint(seat.spot, seat.piece.p);
      const spot = floorSpots(s, piece, placed, 0, focus).find((c) => !s.doors.some((d) => overlap(c.box, d.zone, 20)) && !placed.some((o) => ["table", "chair", "cabinet"].includes(o.piece.p.shape) && overlap(c.box, o.box, 20)));
      if (spot) placed.push(spot);
    } else if (p.shape === "table") {
      // at the window, and clear of the sofa and the rug in front of it
      const ring = 650;
      const bright = s.ws.flatMap((w) => openingsOnWall(s.plan, s.room, w).flatMap((o): Pt[] => (o.kind === "window" ? [[w.a[0] + Math.cos(w.angle) * o.offset, w.a[1] + Math.sin(w.angle) * o.offset]] : [])))[0];
      const sofa = placed.find((c) => c.piece.p.shape === "sofa");
      const from = (c: Placed) => (sofa ? -dist(center(sofa.box), center(c.box)) : 0) + (bright ? dist(bright, center(c.box)) * 0.6 : 0) + dist(middle(s).at, center(c.box)) * 0.2;
      const ranked = floorSpots(s, piece, placed, ring)
        .map((c) => ({ c, r: from(c) }))
        .sort((a, b) => a.r - b.r);
      const spot = ranked.slice(0, 20).find(({ c }) => comfort(s, [...placed, c]) !== null)?.c;
      if (!spot) continue;
      placed.push(spot);
      const chair = catalog.get("stuhl");
      if (!chair) continue;
      const a = (spot.spot.rotation * Math.PI) / 180;
      for (const side of [1, -1])
        for (const x of p.width >= 1400 ? [-380, 380] : [0]) {
          const y = side * (p.depth / 2 + chair.depth / 2 + 20);
          const c = s.fit(
            { p: chair, rule: "any-wall" },
            { x: Math.round(spot.spot.x + x * Math.cos(a) - y * Math.sin(a)), y: Math.round(spot.spot.y + x * Math.sin(a) + y * Math.cos(a)), rotation: (spot.spot.rotation + (side > 0 ? 180 : 0)) % 360 },
            placed,
          );
          if (c) placed.push(c);
        }
    } else {
      const long = piece.rule === "longest-wall";
      const corner = p.shape === "cabinet" || p.shape === "plant";
      addOne(s, placed, piece, wallSpots(s, piece, placed), (c) => {
        const w = s.ws[c.wall!];
        const off = Math.abs(c.along! - w.length / 2) / 1000;
        return (long ? w.length / 1500 : 0) + (corner ? off : -off) - (s.hasWindow(w) && p.height > 900 ? 0.5 : 0) + Math.min(...s.doors.map((d) => dist(d.step, center(c.box))), 4000) / 2500;
      });
    }
  }
  return placed;
}

/**
 * Auto-furnishing with a style package. Bathrooms get what their size allows: bathtub and shower together and a double
 * washbasin in large rooms, shower, washbasin and WC in small ones. Nothing overlaps, every door opens, and every
 * fixture can be reached and used.
 */
export function autoFurnish(plan: Plan, room: Room, pkg: StylePackage, catalog: Map<string, Product>, newId: () => string): PlanItem[] {
  const fixed = plan.items.flatMap((it): Placed[] => {
    const p = isBuilding(it.productSlug) && pointInPolygon([it.x, it.y], room.points as Pt[]) ? catalog.get(it.productSlug) : undefined;
    return p ? [{ piece: { p, rule: "any-wall" }, spot: { x: it.x, y: it.y, rotation: it.rotation }, box: footprint(it, p), front: null }] : [];
  });
  const space = new Space(plan, room, fixed);
  const placed = room.type === "bad" || room.type === "wc" ? furnishBath(space, pkg, catalog) : furnishOther(space, pkg, catalog);
  return placed.map(({ piece, spot }) => ({ id: newId(), productSlug: piece.p.slug, variant: piece.variant ?? piece.p.variants[0]?.id, ...spot }));
}

