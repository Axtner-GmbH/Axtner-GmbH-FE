/**
 * Routing for "Die Leitung" (Leitung.tsx). The line only ever runs where the page is empty:
 *   - down the page in one of two lanes, the free margins left and right of the content,
 *   - from one lane to the other only through a band that is empty across the whole width (the space between sections).
 * Where a lane is occupied (a full-bleed band, a photo to the edge) the line stops above it and goes on below it.
 * No DOM access here: boxes in, polylines out.
 */

export type Punkt = { x: number; y: number };
export type Box = { l: number; r: number; t: number; b: number };
export type Seite = "l" | "r";
export type Ankunft = { box: Box; seite: Seite };
export type Marke = { x: number; y: number; stub: number };
export type Route = { strecken: Punkt[][]; marken: Marke[] };

/** room the pair of lines needs on both sides of its centre line (the blue one runs 6 px beside the red one) */
const RAND = 9;
/** free space above and below a crossing (more below: the blue line runs 6 px under the red one) */
const DRUEBER = 10;
const DRUNTER = 15;
/** shortest piece worth drawing */
const MIN = 56;

/** Free vertical stretches between y0 and y1 for a strip from l to r. */
export function frei(boxes: Box[], l: number, r: number, y0: number, y1: number, drueber: number, drunter = drueber) {
  const im = boxes.filter((b) => b.r > l && b.l < r && b.b + drueber > y0 && b.t - drunter < y1).sort((a, b) => a.t - b.t);
  const out: { t: number; b: number }[] = [];
  let y = y0;
  for (const b of im) {
    if (b.t - drunter > y) out.push({ t: y, b: b.t - drunter });
    y = Math.max(y, b.b + drueber);
  }
  if (y < y1) out.push({ t: y, b: y1 });
  return out;
}

/**
 * @param ziele   targets in reading order, with the side they prefer
 * @param boxes   everything the line must not touch (text, pictures, controls, cards)
 * @param spur    the x of the two lanes; only the left one when `wechsel` is false
 * @param grenzen y of the section edges: a crossing never sits exactly on a change of background
 */
export function route(ziele: Ankunft[], boxes: Box[], spur: { l: number; r: number }, wechsel: boolean, grenzen: number[]): Route {
  const strecken: Punkt[][] = [];
  const marken: Marke[] = [];

  /** the branch from a lane into the target: short, and nothing in between */
  const zweig = (a: Ankunft, seite: Seite): Marke | null => {
    const x = spur[seite];
    const kante = seite === "l" ? a.box.l : a.box.r;
    const stub = kante - x;
    if (seite === "l" ? stub < 4 || stub > 40 : stub > -4 || stub < -40) return null;
    const y = a.box.t + Math.min((a.box.b - a.box.t) / 2, 40);
    const [l, r] = [Math.min(x, kante) + 1, Math.max(x, kante) - 1];
    const stoert = boxes.some((b) => b.r > l && b.l < r && b.b > y - 8 && b.t < y + 8);
    return stoert ? null : { x, y, stub };
  };

  /** straight down one lane; an occupied stretch is left out */
  let lauf: Punkt[] = [];
  const ab = () => {
    if (lauf.length > 1 && lauf[lauf.length - 1].y - lauf[0].y >= MIN) strecken.push(lauf);
    lauf = [];
  };
  const runter = (x: number, y0: number, y1: number) => {
    if (y1 <= y0) return;
    for (const f of frei(boxes, x - RAND, x + RAND, y0, y1, 10)) {
      if (f.t > y0 + 0.5) ab();
      if (!lauf.length) lauf.push({ x, y: f.t });
      lauf.push({ x, y: f.b });
      if (f.b < y1 - 0.5) ab();
    }
  };

  /** the widest empty band across the page between y0 and y1 */
  const band = (y0: number, y1: number) => {
    const quer = frei(boxes, spur.l - RAND, spur.r + RAND, y0, y1, DRUEBER, DRUNTER).filter((f) => f.b - f.t >= 4);
    if (!quer.length) return null;
    const f = quer.reduce((a, b) => (b.b - b.t > a.b - a.t ? b : a));
    let y = (f.t + f.b) / 2;
    const g = grenzen.find((v) => Math.abs(v - y) < 20);
    if (g !== undefined) {
      if (g + 24 <= f.b) y = g + 24;
      else if (g - 24 >= f.t) y = g - 24;
    }
    return y;
  };

  let seite: Seite | null = null;
  let y = 0;
  for (const a of ziele) {
    const wunsch: Seite[] = wechsel ? (a.seite === "l" ? ["l", "r"] : ["r", "l"]) : ["l"];
    for (const s of wunsch) {
      const m = zweig(a, s);
      if (!m || (seite && m.y < y)) continue;
      if (seite === null) y = Math.max(0, a.box.t - 120);
      else if (seite !== s) {
        // two turns need room: one radius above and below the crossing
        const q = band(y + 40, Math.min(m.y - 30, a.box.t));
        if (q === null) continue;
        runter(spur[seite], y, q);
        if (!lauf.length) lauf.push({ x: spur[seite], y: q });
        lauf.push({ x: spur[s], y: q });
        y = q;
      }
      runter(spur[s], y, m.y);
      seite = s;
      y = m.y;
      marken.push(m);
      break;
    }
  }
  ab();
  // joints only where a piece of the line was really drawn
  const gezeichnet = marken.filter((m) =>
    strecken.some((s) => s.some((p, i) => i > 0 && p.x === m.x && s[i - 1].x === m.x && m.y >= s[i - 1].y - 1 && m.y <= p.y + 1)),
  );
  return { strecken, marken: gezeichnet };
}
