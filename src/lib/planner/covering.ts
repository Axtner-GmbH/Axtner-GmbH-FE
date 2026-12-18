import type { PlannerMaterial } from "@/lib/data/types";
import { LAY_PATTERNS, layoutTiles, PATTERN_LABELS, patternsOf, type LayPattern } from "@/lib/tiles/layout";
import { openingsOnWall, polygonArea, walls, type Pt } from "./geometry";
import { wallMaterialOf } from "./rooms";
import type { Plan } from "./schema";

/**
 * A covering in a plan: "<material id>" or "<material id>~<pattern>~<joint colour without #>" (both parts may be empty).
 * Kept in one string so it goes wherever the material goes: walls that are split, storeys, share codes, older plans.
 */
export type Covering = { id: string; pattern?: LayPattern; grout?: string };

export function parseCovering(ref: string): Covering {
  const [id, p, g] = ref.split("~");
  return {
    id,
    ...((LAY_PATTERNS as readonly string[]).includes(p) ? { pattern: p as LayPattern } : {}),
    ...(/^[0-9a-f]{6}$/i.test(g ?? "") ? { grout: `#${g}` } : {}),
  };
}
export const coveringRef = (c: Covering) => (c.pattern || c.grout ? `${c.id}~${c.pattern ?? ""}~${c.grout?.slice(1) ?? ""}` : c.id);

export const materialOf = (materials: PlannerMaterial[], ref: string) => {
  const { id } = parseCovering(ref);
  return materials.find((m) => m.id === id);
};

/** Usual joint colours; the colour set for the tile in Frappe comes first in the planner. */
export const GROUTS = [
  { name: "Weiß", color: "#f1efea" },
  { name: "Beige", color: "#d8cbb5" },
  { name: "Hellgrau", color: "#c4c3be" },
  { name: "Grau", color: "#8f8e8a" },
  { name: "Anthrazit", color: "#45443f" },
] as const;

/** Coverings with joints that can be coloured (not boards, paint or the photo of a laid sheet). */
export const hasGrout = (m: PlannerMaterial) => (m.type === "tile" || m.type === "stone") && !!(m.tileSize || m.look?.parts) && m.look?.shape !== "flaeche";

/** "Metro-Fliese Weiß, Halbverband, Fuge Grau"; standard choices are not repeated. */
export function coveringName(materials: PlannerMaterial[], ref: string) {
  const m = materialOf(materials, ref);
  if (!m) return "–";
  const c = parseCovering(ref);
  const patterns = patternsOf(m);
  const grout = GROUTS.find((g) => g.color === c.grout)?.name;
  return [m.name, c.pattern && patterns.includes(c.pattern) && c.pattern !== patterns[0] && PATTERN_LABELS[c.pattern], grout && hasGrout(m) && `Fuge ${grout}`].filter(Boolean).join(", ");
}

/* ───────── quantities ───────── */
/** Same allowance as the calculator /rechner/fliesenbedarf (fact "fliesen-verschnitt"). */
const WASTE = 0.1;
export const WASTE_NOTE = "Mengen mit 10 % Verschnitt, Türen und Fenster abgezogen. Diagonale Verlegung, Fischgrät und unregelmäßige Formen brauchen mehr.";

export type TileNeed = { key: string; name: string; m2: number; pieces?: number };

/** Tiles and stone needed for the plan (or one room), incl. waste; `pieces` only where one tile has a fixed size. */
export function tileNeeds(plan: Plan, materials: PlannerMaterial[], roomId?: string): TileNeed[] {
  const area = new Map<string, number>();
  const add = (ref: string, m2: number) => area.set(ref, (area.get(ref) ?? 0) + m2);
  for (const r of plan.rooms) {
    if (roomId && r.id !== roomId) continue;
    add(r.floorMaterial, polygonArea(r.points as Pt[]) / 1e6);
    for (const w of walls(r)) {
      const holes = openingsOnWall(plan, r, w).reduce((s, o) => s + o.width * o.height, 0);
      add(wallMaterialOf(r, w.index), Math.max(0, w.length * r.height - holes) / 1e6);
    }
  }
  return [...area].flatMap(([key, net]) => {
    const m = materialOf(materials, key);
    if (!m || !hasGrout(m)) return m?.look?.shape === "flaeche" && m.type === "tile" ? [{ key, name: coveringName(materials, key), m2: net * (1 + WASTE) }] : [];
    const m2 = net * (1 + WASTE);
    const { module } = layoutTiles(m, parseCovering(key).pattern);
    return [{ key, name: coveringName(materials, key), m2, ...(module ? { pieces: Math.ceil(m2 / module) } : {}) }];
  });
}
