/**
 * Irregular tiles: finds out from the outline alone how copies of a tile fit into each other.
 * The outline is a grid of N × N cells over the tile's bounding box (1 = tile). Because only shifts are compared,
 * the real proportions do not matter: every result is a share of the tile's width or height.
 */
export const GRID = 96;

export type OutlineFit = {
  /** Distance to the next tile in the row (share of the width) */
  a: number;
  /** Distance to the next row (share of the height) */
  c: number;
  /** Every row is shifted by p/q of `a`; after q rows the pattern repeats */
  p: number;
  q: number;
  /** A second tile turned by 180° belongs to every place (triangles, trapezoids): its offset */
  second?: [number, number];
  /** Share of the surface covered by tile, 0–1; the rest is joint */
  coverage: number;
};

const SHIFTS: [number, number][] = [[0, 1], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4]];

export function fitOutline(mask: ArrayLike<number>, n = GRID): OutlineFit | null {
  let area = 0;
  for (let i = 0; i < n * n; i++) if (mask[i]) area++;
  if (area < n) return null;
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < n && y < n && mask[y * n + x] ? 1 : 0);

  // free[d]: the tile and its copy shifted by d do not overlap (a hair at the edge is allowed: the grid is coarse)
  const span = 2 * n + 1;
  const limit = n * 0.1;
  const table = (turned: boolean) => {
    const cells: number[] = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (turned ? at(n - 1 - x, n - 1 - y) : at(x, y)) cells.push(x, y);
    const free = new Uint8Array(span * span).fill(1);
    for (let dy = turned ? -n : 0; dy <= n; dy++)
      for (let dx = -n; dx <= n; dx++) {
        let hit = 0;
        for (let i = 0; i < cells.length && hit <= limit; i += 2) hit += at(cells[i] + dx, cells[i + 1] + dy);
        if (hit <= limit) continue;
        free[(dy + n) * span + dx + n] = 0;
        if (!turned) free[(n - dy) * span + n - dx] = 0;
      }
    return (dx: number, dy: number) => Math.abs(dx) >= n || Math.abs(dy) >= n || free[(dy + n) * span + dx + n] === 1;
  };
  const same = table(false);

  type Grid = { a: number; c: number; p: number; q: number; second?: [number, number] };
  /** Every copy near the first tile keeps clear of it. */
  const clear = (g: Grid, free: (x: number, y: number) => boolean, ox: number, oy: number, skipSelf: boolean) => {
    for (let j = Math.ceil((-n - oy) / g.c); j * g.c + oy < n; j++) {
      const y = Math.round(j * g.c + oy);
      const x0 = ox + ((((j * g.p) % g.q) + g.q) % g.q) * (g.a / g.q);
      for (let k = Math.ceil((-n - x0) / g.a); k * g.a + x0 < n; k++) {
        if (skipSelf && j === 0 && k === 0) continue;
        if (!free(Math.round(k * g.a + x0), y)) return false;
      }
    }
    return true;
  };

  let best: Grid | null = null;
  let size = Infinity; // surface per tile
  for (const [p, q] of SHIFTS)
    for (let a = 2; a <= 2 * n; a++) {
      if (!same(a, 0)) continue;
      for (let c = Math.max(1, Math.ceil((area * 0.97) / a)); c <= n && a * c < size * 0.995; c++) {
        const g = { a, c, p, q };
        if (!clear(g, same, 0, 0, true)) continue;
        best = g;
        size = a * c;
        break;
      }
    }

  // gaps left: try pairs of one upright and one turned tile
  if (best && area / size < 0.93) {
    const turned = table(true);
    const contacts: [number, number][] = [];
    for (let dy = -n; dy <= n; dy++)
      for (let dx = 0; dx <= n; dx++)
        if (turned(dx, dy)) {
          contacts.push([dx, dy]);
          break;
        }
    for (const second of contacts)
      for (const [p, q] of SHIFTS.slice(0, 2))
        for (let a = 2; a <= 2 * n; a++) {
          if (!same(a, 0)) continue;
          for (let c = Math.max(1, Math.ceil((area * 1.94) / a)); c <= 2 * n && (a * c) / 2 < size * 0.98; c++) {
            const g: Grid = { a, c, p, q, second };
            if (!clear(g, same, 0, 0, true) || !clear(g, turned, second[0], second[1], false)) continue;
            best = g;
            size = (a * c) / 2;
            break;
          }
        }
  }
  if (!best) return null;
  return { a: best.a / n, c: best.c / n, p: best.p, q: best.q, ...(best.second ? { second: [best.second[0] / n, best.second[1] / n] as [number, number] } : {}), coverage: Math.min(1, area / size) };
}

/**
 * Finds the tile on an RGBA picture: transparent background, or one even background colour around it.
 * Returns the alpha (0/1) per pixel and what was recognised.
 */
export function findTile(data: ArrayLike<number>, w: number, h: number): { keep: Uint8Array; found: "transparent" | "hintergrund" | "nichts" } {
  const keep = new Uint8Array(w * h).fill(1);
  let clearPx = 0;
  for (let i = 0; i < w * h; i++)
    if (data[i * 4 + 3] < 128) {
      keep[i] = 0;
      clearPx++;
    }
  if (clearPx > w * h * 0.005 && clearPx < w * h * 0.98) return { keep, found: "transparent" };
  keep.fill(1);

  const corners = [0, w - 1, (h - 1) * w, h * w - 1];
  const bg = [0, 1, 2].map((ch) => corners.reduce((s, i) => s + data[i * 4 + ch], 0) / 4);
  const off = (i: number) => Math.max(Math.abs(data[i * 4] - bg[0]), Math.abs(data[i * 4 + 1] - bg[1]), Math.abs(data[i * 4 + 2] - bg[2]));
  if (corners.some((i) => off(i) > 14)) return { keep, found: "nichts" };
  // the background is what hangs together with the picture's edge; light spots inside the tile stay
  const stack: number[] = [];
  const visit = (i: number) => {
    if (keep[i] && off(i) <= 22) {
      keep[i] = 0;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    visit(x);
    visit((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    visit(y * w);
    visit(y * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < (h - 1) * w) visit(i + w);
  }
  // what is left must be one compact shape: scattered spots mean the tile itself has the background's colour
  let left = 0;
  let [x0, x1, y0, y1] = [w, 0, h, 0];
  for (let i = 0; i < keep.length; i++) {
    if (!keep[i]) continue;
    left++;
    x0 = Math.min(x0, i % w);
    x1 = Math.max(x1, i % w);
    y0 = Math.min(y0, Math.floor(i / w));
    y1 = Math.max(y1, Math.floor(i / w));
  }
  if (left < w * h * 0.04 || left > w * h * 0.995 || left < (x1 - x0 + 1) * (y1 - y0 + 1) * 0.35) {
    keep.fill(1);
    return { keep, found: "nichts" };
  }
  return { keep, found: "hintergrund" };
}
