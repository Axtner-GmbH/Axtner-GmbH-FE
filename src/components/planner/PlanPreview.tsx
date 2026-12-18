import type { Product } from "@/lib/data/types";
import { inwardNormal, openingsOnWall, planBounds, pointInPolygon, walls, type Pt } from "@/lib/planner/geometry";
import type { Plan } from "@/lib/planner/schema";

/** Small floor plan drawn from the plan itself: always shows exactly what opens. Decorative, the text beside it names the rooms. */
export function PlanPreview({ plan, products, className }: { plan: Plan; products: Map<string, Product>; className?: string }) {
  const b = planBounds(plan);
  const pad = 140;
  const w = b.maxX - b.minX + pad * 2;
  const h = b.maxY - b.minY + pad * 2;
  const line = Math.max(w, h) / 160;
  return (
    <svg viewBox={`${b.minX - pad} ${b.minY - pad} ${w} ${h}`} className={className} aria-hidden focusable="false">
      {plan.rooms.map((r) => (
        <polygon key={r.id} points={r.points.map((p) => p.join(",")).join(" ")} fill="#f8f7f4" stroke="#070604" strokeWidth={110} strokeLinejoin="miter" paintOrder="stroke" />
      ))}
      {plan.items.map((it) => {
        const p = products.get(it.productSlug);
        if (!p || p.mount === "ceiling" || !plan.rooms.some((r) => pointInPolygon([it.x, it.y], r.points as Pt[]))) return null;
        const round = p.shape === "toilet";
        return (
          <g key={it.id} transform={`translate(${it.x} ${it.y}) rotate(${it.rotation})`}>
            <rect x={-p.width / 2} y={-p.depth / 2} width={p.width} height={p.depth} rx={round ? p.width / 2.4 : Math.min(50, p.depth / 6)} fill={p.shape === "rug" ? "#eceae4" : "#ffffff"} stroke="#4b4d49" strokeWidth={line} />
            {p.category === "waschtisch" && (p.width >= 1150 ? [-p.width / 4, p.width / 4] : [0]).map((x) => <ellipse key={x} cx={x} cy={20} rx={Math.min(210, p.width * 0.2)} ry={p.depth * 0.28} fill="none" stroke="#2c6a6e" strokeWidth={line} />)}
            {p.category === "badewanne" && <rect x={-p.width / 2 + 70} y={-p.depth / 2 + 70} width={p.width - 140} height={p.depth - 140} rx={p.depth / 4} fill="none" stroke="#2c6a6e" strokeWidth={line} />}
            {p.category === "dusche" && <path d={`M${-p.width / 2},${-p.depth / 2}L${p.width / 2},${p.depth / 2}M${p.width / 2},${-p.depth / 2}L${-p.width / 2},${p.depth / 2}`} stroke="#2c6a6e" strokeWidth={line} />}
          </g>
        );
      })}
      {plan.rooms.flatMap((r) =>
        walls(r).flatMap((wall) => {
          const n = inwardNormal(r, wall);
          const d: Pt = [Math.cos(wall.angle), Math.sin(wall.angle)];
          return openingsOnWall(plan, r, wall).map((o) => {
            const at = (along: number, side: number): Pt => [wall.a[0] + d[0] * along + n[0] * side, wall.a[1] + d[1] * along + n[1] * side];
            const a = at(o.offset - o.width / 2, -28);
            const c = at(o.offset + o.width / 2, -28);
            return o.kind === "window" ? (
              <path key={`${r.id}-${o.id}`} d={`M${a}L${c}`} stroke="#a9c7c9" strokeWidth={52} />
            ) : (
              <path key={`${r.id}-${o.id}`} d={`M${a}L${c}`} stroke="#f8f7f4" strokeWidth={70} />
            );
          });
        }),
      )}
    </svg>
  );
}
