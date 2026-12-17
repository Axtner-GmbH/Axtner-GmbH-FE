"use client";

import type { PlannerMaterial } from "@/lib/data/types";
import { coveringRef, GROUTS, hasGrout, materialOf, parseCovering } from "@/lib/planner/covering";
import { coveringLabel } from "@/lib/planner/price";
import { layoutTiles, pieceOutline, PATTERN_LABELS, patternsOf, type LayPattern } from "@/lib/tiles/layout";
import { cn } from "@/lib/utils";

/** Coverings for a wall or a floor; one that is no longer offered stays visible where it is in use. */
export const coveringsFor = (materials: PlannerMaterial[], where: "wall" | "floor", value: string) =>
  materials.filter((m) => (where === "wall" ? m.type !== "wood" : m.type !== "paint" && m.type !== "wallpaper") && (!m.hidden || m.id === parseCovering(value).id));

const swatch = (m: PlannerMaterial) => {
  const photo = m.image ?? m.look?.photo;
  return photo ? `center / cover url("${photo}") ${m.color}` : m.accent ? `linear-gradient(135deg, ${m.color} 60%, ${m.accent})` : m.color;
};

export function Swatches({ options, value, onPick, className, itemClassName }: { options: PlannerMaterial[]; value: string; onPick: (id: string) => void; className?: string; itemClassName?: string }) {
  const { id } = parseCovering(value);
  return (
    <div className={className}>
      {options.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => m.id !== id && onPick(m.id)}
          aria-pressed={m.id === id}
          aria-label={m.name}
          title={`${m.name}, ${coveringLabel(m)}`}
          className={itemClassName}
          style={{ background: swatch(m) }}
        />
      ))}
    </div>
  );
}

/** The pattern itself, drawn from the same layout the 3D view uses. */
function PatternIcon({ material, pattern }: { material: PlannerMaterial; pattern: LayPattern }) {
  const l = layoutTiles(material, pattern);
  const [w, h] = material.tileSize!;
  const view = Math.max(w, h) * 2.4;
  const copies: string[] = [];
  const reach = Math.ceil((view * 1.5) / Math.min(...l.size));
  const gap = view * 0.035;
  for (let x = -reach; x <= reach; x++)
    for (let y = -reach; y <= reach; y++)
      for (const p of l.pieces) {
        const cx = p.cx + x * l.size[0];
        const cy = p.cy + y * l.size[1];
        if (Math.hypot(cx, cy) > view * 0.75 + Math.max(w, h)) continue;
        copies.push(`M${pieceOutline({ ...p, cx, cy }, "rechteck", gap).map((q) => q.map((v) => v.toFixed(3)).join(" ")).join("L")}Z`);
      }
  return (
    <svg viewBox={`${-view / 2} ${-view / 2} ${view} ${view}`} className="size-7 shrink-0 rounded-sm bg-stone-300" aria-hidden>
      <path d={copies.join("")} fill="var(--color-paper)" transform={`rotate(${(-l.rotation * 180) / Math.PI})`} />
    </svg>
  );
}

/** Laying pattern and joint colour of the chosen tile. Nothing for coverings without joints. `row`: one line to swipe. */
export function LayingOptions({ materials, value, onChange, className, row }: { row?: boolean; materials: PlannerMaterial[]; value: string; onChange: (ref: string) => void; className?: string }) {
  const m = materialOf(materials, value);
  if (!m) return null;
  const c = parseCovering(value);
  const patterns = patternsOf(m);
  const grout = hasGrout(m);
  if (patterns.length < 2 && !grout) return null;
  const pattern = c.pattern && patterns.includes(c.pattern) ? c.pattern : patterns[0];
  const own = m.accent ?? "#cccccc";
  const colors = [{ name: "Standard", color: own }, ...GROUTS.filter((g) => g.color !== own)];
  return (
    <div className={cn("flex gap-x-6 gap-y-3", row ? "overflow-x-auto" : "flex-wrap", className)}>
      {patterns.length > 1 && (
        <div role="group" aria-label="Verlegemuster">
          <p className="text-xs font-bold whitespace-nowrap">Verlegemuster</p>
          <div className={cn("flex gap-1.5", row ? "mt-1" : "mt-1.5 flex-wrap")}>
            {patterns.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={p === pattern}
                onClick={() => onChange(coveringRef({ ...c, pattern: p === patterns[0] ? undefined : p }))}
                className="flex h-11 shrink-0 items-center gap-2 rounded-lg border border-stone-300 px-2 text-xs transition-colors hover:border-ink aria-pressed:border-red aria-pressed:font-bold"
              >
                <PatternIcon material={m} pattern={p} />
                {PATTERN_LABELS[p]}
              </button>
            ))}
          </div>
        </div>
      )}
      {grout && (
        <div role="group" aria-label="Fugenfarbe">
          <p className="text-xs font-bold whitespace-nowrap">
            Fugenfarbe: <span className="font-normal">{colors.find((g) => g.color === (c.grout ?? own))?.name ?? "Standard"}</span>
          </p>
          <div className={cn("flex gap-1.5", row ? "mt-1" : "mt-1.5")}>
            {colors.map((g) => (
              <button
                key={g.name}
                type="button"
                aria-label={`Fuge ${g.name}`}
                title={g.name}
                aria-pressed={g.color === (c.grout ?? own)}
                onClick={() => onChange(coveringRef({ ...c, grout: g.color === own ? undefined : g.color }))}
                className="size-11 shrink-0 rounded-lg border border-stone-300 outline-2 outline-offset-2 outline-transparent aria-pressed:outline-red"
                style={{ background: g.color }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
