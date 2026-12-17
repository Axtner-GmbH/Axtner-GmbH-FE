import { findTile, fitOutline, GRID, type OutlineFit } from "./outline";

/** A tile photo, loaded once. `cut` = cropped to the tile, background transparent; only made for irregular tiles. */
export type TilePhoto = { image?: HTMLImageElement; cut?: HTMLCanvasElement; fit?: OutlineFit | null; mask?: Uint8Array; found?: "transparent" | "hintergrund" | "nichts"; failed?: boolean };

const photos = new Map<string, TilePhoto>();
const listeners = new Set<() => void>();
let count = 0;

/** Called whenever a tile photo has arrived. */
export function onPhoto(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
/** Goes up with every photo that arrived (snapshot for useSyncExternalStore). */
export const photoCount = () => count;

/** `need`: "cut" = background removed, "fit" = also work out how copies fit together (up to a second for odd shapes). */
export function tilePhoto(src: string, need?: "cut" | "fit"): TilePhoto {
  let p = photos.get(src);
  if (!p) {
    const entry: TilePhoto = {};
    photos.set(src, (p = entry));
    const img = new Image();
    const done = () => {
      count++;
      listeners.forEach((fn) => fn());
    };
    img.onload = () => {
      entry.image = img;
      done();
    };
    img.onerror = () => {
      entry.failed = true;
      done();
    };
    img.src = src;
  }
  if (need && p.image && !p.cut) cutOut(p, p.image);
  if (need === "fit" && p.mask && p.fit === undefined) p.fit = fitOutline(p.mask);
  return p;
}

function cutOut(p: TilePhoto, img: HTMLImageElement) {
  const k = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k));
  const h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h);
  const { keep, found } = findTile(px.data, w, h);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < keep.length; i++) {
    if (!keep[i]) {
      px.data[i * 4 + 3] = 0;
      continue;
    }
    const x = i % w;
    const y = (i - x) / w;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  g.putImageData(px, 0, 0);
  const cut = document.createElement("canvas");
  cut.width = x1 - x0 + 1;
  cut.height = y1 - y0 + 1;
  cut.getContext("2d")!.drawImage(c, -x0, -y0);
  const mask = new Uint8Array(GRID * GRID);
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) mask[y * GRID + x] = keep[(y0 + Math.floor(((y + 0.5) / GRID) * cut.height)) * w + x0 + Math.floor(((x + 0.5) / GRID) * cut.width)];
  p.cut = cut;
  p.found = found;
  p.mask = mask;
}
