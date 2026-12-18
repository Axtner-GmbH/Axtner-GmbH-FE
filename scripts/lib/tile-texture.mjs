/**
 * Seamless texture from a product photo of a tile / mosaic sheet.
 *
 * A plain crop of the photo does not repeat cleanly: its edges cut through tiles, so every repeat shows a seam and
 * the grout lines jump. Instead we find the pattern's lattice – the two shortest shifts that map the pattern onto
 * itself (one tile across, and one row up, possibly offset by half a tile) – and resample exactly one rectangular
 * period along those vectors. That also straightens a slightly skewed photo. Where the period reaches past the
 * sheet (jagged mosaic edges, white background) the pixel is taken from the same spot of a neighbouring tile.
 *
 * Real size: the shortest lattice step is the tile's short side (CSV "Maße") plus the grout joint.
 */
import sharp from "sharp";

const GROUT_MM = 2;
const MAX_SIDE = 1600; // analysis resolution (px, long side)
const COARSE = 200; // coarse search resolution (px, long side)

/** Short side of the tile in mm from "59x51x6 mm" (middle of three values, smaller of two). */
export function tileShortSideMm(dims) {
  const n = String(dims ?? "")
    .replace(/,/g, ".")
    .match(/\d+(\.\d+)?/g)
    ?.map(Number)
    .filter((v) => v > 0)
    .sort((a, b) => a - b);
  if (!n?.length) return null;
  return n.length >= 3 ? n[n.length - 2] : n[0];
}

/** Binary morphology with a square window via an integral image (outside the image counts as background). */
function morph(mask, W, H, r, op) {
  const I = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += mask[y * W + x];
      I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + row;
    }
  }
  const out = new Uint8Array(W * H);
  const full = (2 * r + 1) * (2 * r + 1);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - r),
      y1 = Math.min(H, y + r + 1);
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - r),
        x1 = Math.min(W, x + r + 1);
      const sum =
        I[y1 * (W + 1) + x1] -
        I[y0 * (W + 1) + x1] -
        I[y1 * (W + 1) + x0] +
        I[y0 * (W + 1) + x0];
      out[y * W + x] =
        op === "dilate" ? (sum > 0 ? 1 : 0) : sum === full ? 1 : 0;
    }
  }
  return out;
}

/** Mean absolute luminance difference between the image and itself shifted by (dx, dy), over valid pixels only. */
function score(L, V, W, H, dx, dy, step, minCount) {
  let sum = 0,
    n = 0;
  const xs = Math.max(0, -dx),
    xe = Math.min(W, W - dx),
    ys = Math.max(0, -dy),
    ye = Math.min(H, H - dy);
  for (let y = ys; y < ye; y += step) {
    const r = y * W,
      r2 = (y + dy) * W + dx;
    for (let x = xs; x < xe; x += step) {
      if (!V[r + x] || !V[r2 + x]) continue;
      sum += Math.abs(L[r + x] - L[r2 + x]);
      n++;
    }
  }
  return n >= minCount ? sum / n : Infinity;
}

/**
 * First clear valley of a curve: a local minimum that lies well below the highest value on both sides of it
 * (within a window that grows with the distance), i.e. a real repeat and not noise or a slow lighting gradient.
 */
function firstValley(c, start) {
  for (let i = start; i < c.length - 1; i++) {
    const v = c[i];
    if (!Number.isFinite(v)) continue;
    if (!(
      v <= c[i - 1] &&
      v <= c[i + 1] &&
      v <= (c[i - 2] ?? Infinity) &&
      v <= (c[i + 2] ?? Infinity)
    ))
      continue;
    const w = Math.max(3, Math.round(i / 3));
    let left = 0,
      right = 0;
    for (let j = Math.max(1, i - w); j < i; j++)
      if (Number.isFinite(c[j])) left = Math.max(left, c[j]);
    for (let j = i + 1; j <= Math.min(c.length - 1, i + w); j++)
      if (Number.isFinite(c[j])) right = Math.max(right, c[j]);
    if (v < 0.8 * Math.min(left, right || left)) return i;
  }
  return -1;
}

/** Parabolic sub-pixel offset of a minimum b between neighbours a and c. */
const parabola = (a, b, c) => {
  const d = a - 2 * b + c;
  return Number.isFinite(d) && d > 0
    ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / d))
    : 0;
};

/**
 * @param {Buffer} input  product photo
 * @param {string} dims   tile dimensions as in the CSV, e.g. "59x51x6 mm"
 * @param {string} out    output .webp path
 * @returns {Promise<{ size: [number, number], periodic: boolean }>} real size of one texture repeat in metres
 */
export async function writeSeamlessTile(input, dims, out) {
  const { data, info } = await sharp(input, { failOn: "none" })
    .flatten({ background: "#ffffff" })
    .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const W = info.width,
    H = info.height,
    C = info.channels;
  const side = Math.max(W, H);
  const L = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++)
    L[i] =
      0.2126 * data[i * C] +
      0.7152 * data[i * C + 1] +
      0.0722 * data[i * C + 2];

  /* valid area: the sheet, without the white background around it */
  const bg = new Uint8Array(W * H);
  const stack = [];
  const isWhite = (i) =>
    data[i * C] > 247 && data[i * C + 1] > 247 && data[i * C + 2] > 247;
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || !isWhite(i)) continue;
    bg[i] = 1;
    const x = i % W;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (i >= W) stack.push(i - W);
    if (i < W * (H - 1)) stack.push(i + W);
  }
  let V = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) V[i] = bg[i] ? 0 : 1;
  const close = Math.round(side * 0.02); // fill white grout channels the background fill leaked into
  V = morph(morph(V, W, H, close, "dilate"), W, H, close, "erode");
  V = morph(V, W, H, Math.round(side * 0.02), "erode"); // keep away from the cut sheet edge
  let validCount = V.reduce((s, v) => s + v, 0);
  if (validCount < W * H * 0.25) {
    // a white sheet on white: the background fill ate the tiles – use the whole photo minus a margin
    V = morph(
      new Uint8Array(W * H).fill(1),
      W,
      H,
      Math.round(side * 0.02),
      "erode",
    );
    validCount = V.reduce((s, v) => s + v, 0);
  }

  /* remove the photo's lighting gradient: luminance minus its wide local mean (over the sheet only) */
  {
    const r = Math.round(side * 0.06);
    const I = new Float64Array((W + 1) * (H + 1)),
      N = new Int32Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) {
      let rs = 0,
        rn = 0;
      for (let x = 0; x < W; x++) {
        const k = y * W + x;
        if (V[k]) {
          rs += L[k];
          rn++;
        }
        const o = (y + 1) * (W + 1) + x + 1;
        I[o] = I[o - W - 1] + rs;
        N[o] = N[o - W - 1] + rn;
      }
    }
    const box = (A, x0, y0, x1, y1) =>
      A[y1 * (W + 1) + x1] -
      A[y0 * (W + 1) + x1] -
      A[y1 * (W + 1) + x0] +
      A[y0 * (W + 1) + x0];
    for (let y = 0; y < H; y++) {
      const y0 = Math.max(0, y - r),
        y1 = Math.min(H, y + r + 1);
      for (let x = 0; x < W; x++) {
        const x0 = Math.max(0, x - r),
          x1 = Math.min(W, x + r + 1);
        const n = box(N, x0, y0, x1, y1);
        if (n) L[y * W + x] -= box(I, x0, y0, x1, y1) / n;
      }
    }
  }

  /* coarse lattice search */
  const f = Math.max(1, Math.ceil(side / COARSE));
  const cw = Math.floor(W / f),
    ch = Math.floor(H / f);
  const cL = new Float32Array(cw * ch),
    cV = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      let s = 0,
        ok = 1;
      for (let j = 0; j < f; j++)
        for (let i = 0; i < f; i++) {
          const k = (y * f + j) * W + x * f + i;
          s += L[k];
          ok &= V[k];
        }
      cL[y * cw + x] = s / (f * f);
      cV[y * cw + x] = ok;
    }
  const cMin = (cV.reduce((s, v) => s + v, 0) * 0.1) | 0;
  const cs = (dx, dy) => score(cL, cV, cw, ch, dx, dy, 1, cMin);

  /** Valley along x for shifts (dx, dy) with |dy| ≤ J; returns [dx, dy] in coarse px or null. */
  const searchAcross = (J) => {
    const curve = [0],
      ys = [0];
    for (let dx = 1; dx < Math.floor(cw * 0.7); dx++) {
      let best = Infinity,
        by = 0;
      const j = dx > 4 ? J : 0;
      for (let e = -j; e <= j; e++) {
        const s = cs(dx, e);
        if (s < best) {
          best = s;
          by = e;
        }
      }
      curve.push(best);
      ys.push(by);
    }
    if (process.env.TILE_DEBUG)
      console.log(`across J=${J}`, curve.map((v) => v.toFixed(1)).join(" "));
    const i = firstValley(curve, 2);
    return i < 0 ? null : [i, ys[i]];
  };
  /** Valley along y for shifts (dx, dy) with dx in [x0, x1]; returns [dx, dy] in coarse px or null. */
  const searchUp = (x0, x1) => {
    const curve = [0],
      xs = [0];
    for (let dy = 1; dy < Math.floor(ch * 0.75); dy++) {
      let best = Infinity,
        bx = 0;
      for (let dx = x0; dx <= x1; dx++) {
        const s = cs(dx, dy);
        if (s < best) {
          best = s;
          bx = dx;
        }
      }
      curve.push(best);
      xs.push(bx);
    }
    if (process.env.TILE_DEBUG)
      console.log(`up ${x0}..${x1}`, curve.map((v) => v.toFixed(1)).join(" "));
    const i = firstValley(curve, 2);
    return i < 0 ? null : [xs[i], i];
  };

  /** Mean luminance per column (axis "x") or row ("y") over the valid area; NaN where too little of it is valid. */
  const profile = (axis) => {
    const n = axis === "x" ? W : H,
      m = axis === "x" ? H : W;
    const p = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let sum = 0,
        c = 0;
      for (let j = 0; j < m; j++) {
        const k = axis === "x" ? j * W + i : i * W + j;
        if (V[k]) {
          sum += L[k];
          c++;
        }
      }
      p[i] = c > m * 0.2 ? sum / c : NaN;
    }
    return p;
  };
  /** Repeat distance of a 1D profile (px, sub-pixel) or null. */
  const profilePeriod = (p) => {
    const curve = [0];
    for (let d = 1; d < p.length * 0.6; d++) {
      let sum = 0,
        c = 0;
      for (let i = 0; i + d < p.length; i++)
        if (p[i] === p[i] && p[i + d] === p[i + d]) {
          sum += Math.abs(p[i] - p[i + d]);
          c++;
        }
      curve.push(c > p.length * 0.15 ? sum / c : Infinity);
    }
    if (process.env.TILE_DEBUG)
      console.log(
        "profile",
        curve
          .filter((_, k) => k % 4 === 0)
          .map((v) => v.toFixed(1))
          .join(" "),
      );
    const i = firstValley(curve, 3);
    return i < 0 ? null : i + parabola(curve[i - 1], curve[i], curve[i + 1]);
  };
  /**
   * Position of the grout joint near `near`: fold the profile by the period and take the most extreme bin
   * (joints are a constant dark or light line, tile highlights average out).
   */
  const joint = (p, period, near) => {
    const bins = Math.max(1, Math.round(period));
    const acc = new Float64Array(bins),
      cnt = new Uint32Array(bins);
    for (let i = 0; i < p.length; i++) {
      if (p[i] !== p[i]) continue;
      const b = Math.floor(((i % period) / period) * bins) % bins;
      acc[b] += p[i];
      cnt[b]++;
    }
    const mean = Array.from(acc, (v, i) => (cnt[i] ? v / cnt[i] : NaN));
    const sorted = mean.filter((v) => v === v).sort((x, y) => x - y);
    const med = sorted[sorted.length >> 1];
    let best = 0;
    mean.forEach((v, i) => {
      if (
        Math.abs(v - med) > Math.abs(mean[best] - med) ||
        mean[best] !== mean[best]
      )
        best = i;
    });
    const phase = ((best + 0.5) / bins) * period;
    return phase + Math.round((near - phase) / period) * period;
  };
  const colP = profile("x"),
    rowP = profile("y");

  const fallback = async (why) => {
    console.warn(
      `  Fliesenmuster nicht erkannt (${why}) – einfacher Ausschnitt: ${out}`,
    );
    const s = Math.round(Math.min(W, H) * 0.8);
    await sharp(data, { raw: { width: W, height: H, channels: C } })
      .extract({
        left: Math.round((W - s) / 2),
        top: Math.round((H - s) / 2),
        width: s,
        height: s,
      })
      .resize(512, 512)
      .webp({ quality: 82 })
      .toFile(out);
    return {
      size: /** @type {[number, number]} */ ([0.3, 0.3]),
      periodic: false,
    };
  };

  // 1) rows roughly aligned: one tile across, then one row up (shifted across by up to one tile)
  let ca = searchAcross(1);
  let cb = ca ? searchUp(-1, ca[0]) : null;
  // 2) columns offset against each other: one tile up first, then across with up to half a row of slack
  let colPeriod = null;
  if (!ca || !cb) {
    cb = searchUp(-1, 1);
    ca = cb ? searchAcross(Math.max(1, Math.floor(cb[1] / 2) - 1)) : null;
    // 3) columns warped against each other (no single shift fits): column pitch from the column profile
    if (cb && !ca) colPeriod = profilePeriod(colP);
  }
  if (!cb || (!ca && !colPeriod))
    return fallback("keine regelmäßige Wiederholung");

  /* refine both vectors at full resolution */
  const fMin = (validCount * 0.1) / 9;
  const fs = (dx, dy) => score(L, V, W, H, dx, dy, 3, fMin);
  const refine = ([x0, y0]) => {
    let bx = x0,
      by = y0,
      best = Infinity;
    for (let dy = y0 - f; dy <= y0 + f; dy++)
      for (let dx = x0 - f; dx <= x0 + f; dx++) {
        const s = fs(dx, dy);
        if (s < best) {
          best = s;
          bx = dx;
          by = dy;
        }
      }
    return [
      bx + parabola(fs(bx - 1, by), best, fs(bx + 1, by)),
      by + parabola(fs(bx, by - 1), best, fs(bx, by + 1)),
    ];
  };
  const a = ca ? refine([ca[0] * f, ca[1] * f]) : [colPeriod, 0];
  const b = refine([cb[0] * f, cb[1] * f]);

  /* rectangular period: the shortest lattice combinations i·a + j·b that run (almost) straight across and up */
  const step = Math.min(
    ...[a, b, [b[0] - a[0], b[1] - a[1]], [b[0] + a[0], b[1] + a[1]]].map((v) =>
      Math.hypot(...v),
    ),
  );
  const tol = Math.max(3, 0.12 * step); // px a joint may jump at the texture's edge
  let A = null,
    B = null;
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const v = [i * a[0] + j * b[0], i * a[1] + j * b[1]];
      const len = Math.hypot(...v);
      if (len < step * 0.5) continue;
      if (v[0] > 0 && Math.abs(v[1]) <= tol && (!A || len < Math.hypot(...A)))
        A = v;
      if (v[1] > 0 && Math.abs(v[0]) <= tol && (!B || len < Math.hypot(...B)))
        B = v;
    }
  if (!A || !B) return fallback("kein rechteckiger Ausschnitt");
  // B straight up relative to A (keeps a slightly rotated photo straight; drops a small row offset)
  const along = (B[0] * A[0] + B[1] * A[1]) / (A[0] ** 2 + A[1] ** 2);
  B = [B[0] - along * A[0], B[1] - along * A[1]];
  const lenA = Math.hypot(...A),
    lenB = Math.hypot(...B);

  /* real size */
  const shortMm = tileShortSideMm(dims);
  const mmPerPx = shortMm ? (shortMm + GROUT_MM) / step : 300 / side;

  /* the texture: one period, repeated so the image is roughly square (cleaner mip-maps) */
  const kx = Math.min(8, Math.max(1, Math.round(lenB / lenA))),
    ky = Math.min(8, Math.max(1, Math.round(lenA / lenB)));
  const fullW = lenA * kx,
    fullH = lenB * ky;
  const scale = Math.min(1, 1024 / Math.max(fullW, fullH));
  const OW = Math.max(8, Math.round(fullW * scale)),
    OH = Math.max(8, Math.round(fullH * scale));

  // centre of the valid area = centre of the sampled period
  let cx = 0,
    cy = 0,
    cn = 0;
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2)
      if (V[y * W + x]) {
        cx += x;
        cy += y;
        cn++;
      }
  cx /= cn;
  cy /= cn;
  // start the period on a grout joint (rectangular layouts): full tiles at the floor and in the corner
  const ox0 =
    Math.abs(A[1]) < 1e-6 * lenA || Math.abs(B[0]) < 0.05 * lenB
      ? joint(colP, lenA, cx - lenA / 2)
      : cx - lenA / 2;
  const oy0 = joint(rowP, lenB, cy - lenB / 2);
  const ok = (x, y) =>
    x >= 0 && y >= 0 && x < W - 1 && y < H - 1 && V[(y | 0) * W + (x | 0)];
  const sample = (x, y, c) => {
    const x0 = x | 0,
      y0 = y | 0,
      fx = x - x0,
      fy = y - y0;
    const i = (y0 * W + x0) * C + c;
    return (
      (data[i] * (1 - fx) + data[i + C] * fx) * (1 - fy) +
      (data[i + W * C] * (1 - fx) + data[i + W * C + C] * fx) * fy
    );
  };

  const px = Buffer.alloc(OW * OH * 3);
  for (let oy = 0; oy < OH; oy++)
    for (let ox = 0; ox < OW; ox++) {
      // position inside one period in lattice units, from the joint
      const s = (((ox + 0.5) / OW) * kx) % 1,
        t = (((oy + 0.5) / OH) * ky) % 1;
      let sx = ox0 + s * A[0] + t * B[0],
        sy = oy0 + s * A[1] + t * B[1];
      if (!ok(sx, sy)) {
        // same spot in the nearest neighbouring tile that lies on the sheet
        let best = null,
          bd = Infinity;
        for (let j = -5; j <= 5; j++)
          for (let i = -5; i <= 5; i++) {
            const qx = sx + i * a[0] + j * b[0],
              qy = sy + i * a[1] + j * b[1];
            if (!ok(qx, qy)) continue;
            const d = (qx - cx) ** 2 + (qy - cy) ** 2;
            if (d < bd) {
              bd = d;
              best = [qx, qy];
            }
          }
        if (best) [sx, sy] = best;
        else {
          sx = Math.min(W - 2, Math.max(0, sx));
          sy = Math.min(H - 2, Math.max(0, sy));
        }
      }
      const o = (oy * OW + ox) * 3;
      px[o] = sample(sx, sy, 0);
      px[o + 1] = sample(sx, sy, 1);
      px[o + 2] = sample(sx, sy, 2);
    }
  await sharp(px, { raw: { width: OW, height: OH, channels: 3 } })
    .webp({ quality: 85 })
    .toFile(out);

  const m = (p) => Math.round(p * mmPerPx * 10) / 10000; // px → m, 0.1 mm precision
  if (process.env.TILE_DEBUG) console.log("lattice", { a, b, A, B, mmPerPx });
  return {
    size: /** @type {[number, number]} */ ([m(fullW), m(fullH)]),
    periodic: true,
  };
}
