/** Isometric projection helpers for the house drawing. House units (roughly metres) → SVG user units. */
const S = 34;
const C = 0.866;

export type P3 = readonly [number, number, number];

const r = (n: number) => Math.round(n * 10) / 10;

/** x runs to the lower right, y to the lower left, z up. */
export function pt(x: number, y: number, z = 0): [number, number] {
  return [r((x - y) * C * S), r((x + y) * 0.5 * S - z * S)];
}

export function line(points: readonly P3[], close = false) {
  return points.map((p, i) => `${i ? "L" : "M"}${pt(p[0], p[1], p[2]).join(" ")}`).join("") + (close ? "Z" : "");
}

/** The three faces of a box that the viewer sees: top, left (y = y1) and right (x = x1). */
export function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
  return {
    top: line([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], true),
    left: line([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], true),
    right: line([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], true),
  };
}
export type Box = ReturnType<typeof box>;

/** Standing cylinder: body outline plus the ellipse values for top and bands. */
export function cyl(x: number, y: number, z0: number, z1: number, radius: number) {
  const [cx, bottom] = pt(x, y, z0);
  const top = pt(x, y, z1)[1];
  const rx = r(radius * C * Math.SQRT2 * S);
  const ry = r(radius * Math.SQRT1_2 * S);
  return {
    cx,
    top,
    bottom,
    rx,
    ry,
    body: `M${cx - rx} ${top}L${cx - rx} ${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}L${cx + rx} ${top}Z`,
    /** front half ring at a height between 0 (bottom) and 1 (top) */
    band: (t: number) => {
      const yy = r(bottom + (top - bottom) * t);
      return `M${cx - rx} ${yy}A${rx} ${ry} 0 0 0 ${cx + rx} ${yy}`;
    },
  };
}

const m = (a: number, b: number, c: number, d: number, o: [number, number]) => `matrix(${r(a)} ${r(b)} ${r(c)} ${r(d)} ${o[0]} ${o[1]})`;

/** Local 2D systems on the three plane directions, for circles and rects that should lie in a plane. */
export const planeY = (y: number) => m(C * S, 0.5 * S, 0, -S, pt(0, y, 0)); // local (x, z)
export const planeX = (x: number) => m(-C * S, 0.5 * S, 0, -S, pt(x, 0, 0)); // local (y, z)
export const planeZ = (z: number) => m(C * S, 0.5 * S, -C * S, 0.5 * S, pt(0, 0, z)); // local (x, y)
