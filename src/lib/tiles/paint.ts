import { facesOf, jointOf, layoutTiles, shapePoints, type LayMaterial, type LayPattern, type Layout, type TileShape } from "./layout";
import { tilePhoto } from "./photo";

export type Face = { shape: TileShape; color: string; photo?: CanvasImageSource & { width: number; height: number }; cut?: HTMLCanvasElement };

export type PaintMaterial = LayMaterial & { color: string };

/** Shapes and photos of a covering as far as they have loaded. */
export const loadFaces = (m: PaintMaterial): Face[] =>
  facesOf(m).map(({ shape, photo, color }) => {
    const p = photo ? tilePhoto(photo, shape === "umriss" ? "cut" : undefined) : undefined;
    return { shape, color, photo: shape === "umriss" ? p?.cut : p?.image, cut: shape === "umriss" ? p?.cut : undefined };
  });

/** Layout of a covering; for an outline from a photo it is empty until the photo has loaded. */
export function layoutOf(m: PaintMaterial, pattern?: LayPattern): Layout {
  const outline = m.look?.shape === "umriss" && m.look.photo && !m.look.fit ? tilePhoto(m.look.photo, "fit") : undefined;
  return layoutTiles(m, pattern, outline?.fit);
}

/** One piece in pixels: centre, size and angle. */
export type Px = { x: number; y: number; w: number; h: number; rot: number };

const tints = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
function tinted(cut: HTMLCanvasElement, color: string) {
  let m = tints.get(cut);
  if (!m) tints.set(cut, (m = new Map()));
  let c = m.get(color);
  if (!c) {
    if (m.size > 64) m.clear();
    c = document.createElement("canvas");
    // relief and shade need no more than this
    const k = Math.min(1, 256 / Math.max(cut.width, cut.height));
    c.width = Math.max(1, Math.round(cut.width * k));
    c.height = Math.max(1, Math.round(cut.height * k));
    const g = c.getContext("2d")!;
    g.drawImage(cut, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    m.set(color, c);
  }
  return c;
}

export function clipPiece(g: CanvasRenderingContext2D, q: Px, face: Face, inset = 0) {
  const w = Math.max(0, q.w - 2 * inset);
  const h = Math.max(0, q.h - 2 * inset);
  g.beginPath();
  shapePoints(face.shape, q.h >= q.w).forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
  g.closePath();
}

/** Fills the piece's outline with one colour. */
export function fillPiece(g: CanvasRenderingContext2D, q: Px, face: Face, color: string, inset = 0) {
  g.save();
  g.translate(q.x, q.y);
  if (q.rot) g.rotate(q.rot);
  if (face.cut) g.drawImage(tinted(face.cut, color), -q.w / 2 + inset, -q.h / 2 + inset, Math.max(0, q.w - 2 * inset), Math.max(0, q.h - 2 * inset));
  else {
    g.fillStyle = color;
    clipPiece(g, q, face, inset);
    g.fill();
  }
  g.restore();
}

/** Draws the tile's photo into the piece's outline; the photo fills the piece without being distorted. */
export function photoPiece(g: CanvasRenderingContext2D, q: Px, face: Face) {
  const p = face.photo;
  if (!p) return;
  g.save();
  g.translate(q.x, q.y);
  if (q.rot) g.rotate(q.rot);
  if (face.cut) g.drawImage(p, -q.w / 2, -q.h / 2, q.w, q.h);
  else {
    clipPiece(g, q, face);
    g.clip();
    const k = Math.max(q.w / p.width, q.h / p.height);
    g.drawImage(p, (-p.width * k) / 2, (-p.height * k) / 2, p.width * k, p.height * k);
  }
  g.restore();
}

/** Pieces in pixels, incl. those that leave the repeat on one side and come back on the other. */
export function eachPiece(l: Layout, ppm: number, joint: number, W: number, H: number, draw: (q: Px, face: number, index: number) => void) {
  l.pieces.forEach((p, index) => {
    const w = p.w * ppm - joint;
    const h = p.h * ppm - joint;
    if (w <= 0 || h <= 0) return;
    const r = Math.hypot(w, h) / 2;
    const x = ((p.cx * ppm) % W + W) % W;
    const y = ((p.cy * ppm) % H + H) % H;
    for (let ox = -Math.ceil(r / W); ox <= Math.ceil(r / W); ox++)
      for (let oy = -Math.ceil(r / H); oy <= Math.ceil(r / H); oy++) {
        const q = { x: x + ox * W, y: y + oy * H, w, h, rot: p.rot };
        if (q.x + r > 0 && q.y + r > 0 && q.x - r < W && q.y - r < H) draw(q, p.face, index);
      }
  });
}

/** A laid surface seen from the front, `metres` wide (preview in the Frappe form). False while a photo is loading. */
export function paintSurface(target: HTMLCanvasElement, m: PaintMaterial, metres: number, pattern: LayPattern | undefined, grout: string): boolean {
  const g = target.getContext("2d")!;
  const l = layoutOf(m, pattern);
  const faces = loadFaces(m);
  const sheet = m.look?.shape === "flaeche" && m.look.photo ? tilePhoto(m.look.photo).image : undefined;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = l.pieces.length ? grout : m.color;
  g.fillRect(0, 0, target.width, target.height);
  if (!l.pieces.length && !sheet) return false;
  const ppm = target.width / metres;
  const cell = document.createElement("canvas");
  cell.width = Math.max(1, Math.round(l.size[0] * ppm));
  cell.height = Math.max(1, Math.round(l.size[1] * ppm));
  const c = cell.getContext("2d")!;
  if (sheet) c.drawImage(sheet, 0, 0, cell.width, cell.height);
  else {
    c.fillStyle = grout;
    c.fillRect(0, 0, cell.width, cell.height);
    // rounding the cell to whole pixels must not open a seam: scale the layout with it
    const exact = { ...l, size: [cell.width / ppm, cell.height / ppm] as [number, number] };
    eachPiece(exact, ppm, Math.max(1, jointOf(m) * ppm), cell.width, cell.height, (q, f) => {
      fillPiece(c, q, faces[f], faces[f].color);
      photoPiece(c, q, faces[f]);
    });
  }
  const pat = g.createPattern(cell, "repeat")!;
  pat.setTransform(new DOMMatrix().rotate((-l.rotation * 180) / Math.PI));
  g.fillStyle = pat;
  g.fillRect(0, 0, target.width, target.height);
  return true;
}
