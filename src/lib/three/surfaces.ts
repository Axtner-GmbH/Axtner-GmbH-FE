"use client";

import * as THREE from "three";
import type { PlannerMaterial } from "@/lib/data/types";
import { rng } from "./materials";

/**
 * Floor and wall coverings for the 3D planner.
 * A texture holds one exact repeat of the laying pattern in real metres (`size`); UVs count repeats, so joints run
 * straight across all pieces of a wall and tiles have their real size. Each covering gets colour, relief (recessed
 * joints, bevels, grain, a hair of tilt per tile) and roughness (dull grout beside glazed tile).
 * Grain, stone and concrete detail: CC0 photos from Poly Haven in /public/textures (see docs/ASSETS-CC0.md).
 */
export type Surface = { material: THREE.MeshStandardMaterial; size: [number, number]; rotation: number };

type Detail = "holz" | "stein" | "beton";
/** Real width in metres covered by each detail photo. */
const DETAIL_SPAN: Record<Detail, number> = { holz: 1.1, stein: 0.8, beton: 1 };
const details = new Map<Detail, HTMLImageElement>();
const waiting = new Map<Detail, (() => void)[]>();
const listeners = new Set<() => void>();

/** Called whenever a covering received its photo detail (the scene renders on demand). */
export function onSurfaceReady(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}
const ready = () => listeners.forEach((fn) => fn());

function withDetail(d: Detail, redraw: () => void): HTMLImageElement | null {
  const hit = details.get(d);
  if (hit) return hit;
  const queue = waiting.get(d);
  if (queue) queue.push(redraw);
  else {
    waiting.set(d, [redraw]);
    const img = new Image();
    img.onload = () => {
      details.set(d, img);
      waiting.get(d)?.forEach((fn) => fn());
      waiting.delete(d);
      ready();
    };
    img.src = `/textures/${d}.webp`;
  }
  return null;
}

/* ───────── reflections that stay in place ─────────
 * The room's own reflection probe is a cube image taken from one point. Projecting the reflection onto the room's box
 * puts the window's reflection on the floor where it belongs.
 */
export const probeBox = {
  probeMin: { value: new THREE.Vector3(-1, 0, -1) },
  probeMax: { value: new THREE.Vector3(1, 2.5, 1) },
  probePos: { value: new THREE.Vector3(0, 1.2, 0) },
  probeOn: { value: 0 },
};
const projectReflections: THREE.Material["onBeforeCompile"] = (shader) => {
  Object.assign(shader.uniforms, probeBox);
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <envmap_physical_pars_fragment>",
    `uniform vec3 probeMin; uniform vec3 probeMax; uniform vec3 probePos; uniform float probeOn;
    vec3 boxProject(vec3 dir) {
      if (probeOn < 0.5) return dir;
      vec3 wp = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
      if (any(lessThan(wp, probeMin - 0.2)) || any(greaterThan(wp, probeMax + 0.2))) return dir;
      vec3 p = clamp(wp, probeMin + 0.01, probeMax - 0.01);
      vec3 d = sign(dir) * max(abs(dir), vec3(1e-4));
      vec3 hit = max((probeMax - p) / d, (probeMin - p) / d);
      return normalize(p + d * min(min(hit.x, hit.y), hit.z) - probePos);
    }
    ${THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/(reflectVec = transformDirectionByInverseViewMatrix\( reflectVec, viewMatrix \);)/, "$1\n reflectVec = boxProject(reflectVec);")}`,
  );
};

/* ───────── laying patterns ───────── */
type Piece = { x: number; y: number; w: number; h: number; upright?: boolean };

/** Joint width in m (mosaic and metro are set with fine joints, floorboards only have a shadow gap). */
const jointFor = (m: PlannerMaterial, w: number, h: number) => (m.type === "wood" ? 0.0012 : Math.min(w, h) < 0.1 ? 0.002 : 0.003);

function layout(m: PlannerMaterial): { size: [number, number]; pieces: Piece[]; rotation: number } {
  if (!m.tileSize || m.type === "paint" || m.type === "wallpaper") return { size: [1, 1], pieces: [], rotation: 0 };
  const [tw, th] = m.tileSize;
  const pieces: Piece[] = [];
  if (m.type === "wood" && /fischgr/i.test(`${m.id} ${m.name}`)) {
    // real herringbone: blocks of one lying and one upright stave, shifted by one stave width per step
    const k = Math.max(2, Math.round(tw / th));
    const S = 2 * k * th;
    for (let r = 0; r < 2 * k; r++) {
      pieces.push({ x: r * th, y: r * th, w: k * th, h: th });
      pieces.push({ x: (r + k) * th, y: (r - k + 1) * th, w: th, h: k * th, upright: true });
    }
    return { size: [S, S], pieces, rotation: Math.PI / 4 };
  }
  const offset = m.type === "wood" || /metro/i.test(m.id);
  const nx = Math.max(m.type === "wood" ? 2 : 1, Math.min(4, Math.round(1.2 / tw)));
  const ny = m.type === "wood" ? 8 : offset ? 4 : Math.max(1, Math.min(4, Math.round(1.2 / th)));
  const shifts = m.type === "wood" ? [0, 0.43, 0.81, 0.27, 0.62, 0.12, 0.71, 0.36] : [0, 0.5];
  for (let r = 0; r < ny; r++) for (let i = 0; i < nx; i++) pieces.push({ x: (i + (offset ? shifts[r % shifts.length] : 0)) * tw, y: r * th, w: tw, h: th });
  return { size: [nx * tw, ny * th], pieces, rotation: 0 };
}

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

type Maps = { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };

function draw(m: PlannerMaterial, l: ReturnType<typeof layout>, maps: Maps, redraw: () => void) {
  const color = maps.map.image as HTMLCanvasElement;
  const W = color.width;
  const H = color.height;
  const ppm = W / l.size[0];
  const height = canvas(W, H);
  const tilt = canvas(W, H);
  const rough = maps.roughnessMap.image as HTMLCanvasElement;
  const g = color.getContext("2d")!;
  const hg = height.getContext("2d", { willReadFrequently: true })!;
  const tg = tilt.getContext("2d", { willReadFrequently: true })!;
  const rg = rough.getContext("2d")!;
  const rnd = rng([...m.id].reduce((s, ch) => s + ch.charCodeAt(0), 0) || 1);
  const lum = new THREE.Color(m.color).getHSL({ h: 0, s: 0, l: 0 }).l;
  const flat = !l.pieces.length;
  const small = !!m.tileSize && Math.min(...m.tileSize) < 0.1;
  const detail: Detail = m.type === "wood" ? "holz" : m.type === "stone" ? "stein" : "beton";
  const img = withDetail(detail, redraw);
  const strength = m.type === "wood" ? 0.38 : m.type === "stone" ? 0.8 : flat ? 0.08 : lum < 0.45 ? 0.4 : small ? 0.08 : 0.14;
  const grey = (v: number) => `rgb(${v},${v},${v})`;
  const r8 = Math.round(Math.max(0.05, Math.min(1, m.roughness)) * 255);

  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
  g.fillStyle = flat ? m.color : m.type === "wood" ? "#2a1c10" : (m.accent ?? "#cccccc");
  g.fillRect(0, 0, W, H);
  hg.fillStyle = flat ? grey(128) : grey(40);
  hg.fillRect(0, 0, W, H);
  tg.fillStyle = "rgb(128,128,0)";
  tg.fillRect(0, 0, W, H);
  rg.fillStyle = flat ? grey(r8) : grey(235);
  rg.fillRect(0, 0, W, H);

  const stamp = (target: CanvasRenderingContext2D, alpha: number, p: { x: number; y: number; w: number; h: number; upright?: boolean }, crop: [number, number], flip: [number, number]) => {
    if (!img) return;
    const span = (DETAIL_SPAN[detail] * ppm) / img.width; // canvas px per photo px
    const lw = p.upright ? p.h : p.w;
    const lh = p.upright ? p.w : p.h;
    const sw = Math.min(img.width, lw / span);
    const sh = Math.min(img.height, lh / span);
    target.save();
    target.translate(p.x + p.w / 2, p.y + p.h / 2);
    if (p.upright) target.rotate(Math.PI / 2);
    target.scale(flip[0], flip[1]);
    target.globalCompositeOperation = "overlay";
    target.globalAlpha = alpha;
    target.drawImage(img, crop[0] * (img.width - sw), crop[1] * (img.height - sh), sw, sh, -lw / 2, -lh / 2, lw, lh);
    target.restore();
  };

  if (flat) {
    stamp(g, strength, { x: 0, y: 0, w: W, h: H }, [0, 0], [1, 1]);
  } else {
    const joint = Math.max(m.type === "wood" ? 1 : 1.6, jointFor(m, ...m.tileSize!) * ppm);
    const bevel = Math.max(1, (m.type === "wood" ? 0.0012 : 0.0016) * ppm);
    for (const piece of l.pieces) {
      const shade = (rnd() - 0.5) * (m.type === "wood" ? 0.13 : m.type === "stone" ? 0.07 : small ? 0.07 : 0.022);
      const crop: [number, number] = [rnd(), rnd()];
      const flip: [number, number] = [rnd() > 0.5 ? 1 : -1, rnd() > 0.5 ? 1 : -1];
      // tiles are never laid perfectly level: each one mirrors the light a little differently
      const k = m.type === "wood" ? 5 : small ? 12 : 3;
      const tx = Math.round(128 + (rnd() - 0.5) * 2 * k);
      const ty = Math.round(128 + (rnd() - 0.5) * 2 * k);
      const px = { x: piece.x * ppm + joint / 2, y: piece.y * ppm + joint / 2, w: piece.w * ppm - joint, h: piece.h * ppm - joint, upright: piece.upright };
      // a piece that leaves the texture re-enters on the other side
      for (const ox of [-W, 0, W])
        for (const oy of [-H, 0, H]) {
          const q = { ...px, x: px.x + ox, y: px.y + oy };
          if (q.x >= W || q.y >= H || q.x + q.w <= 0 || q.y + q.h <= 0) continue;
          g.fillStyle = m.color;
          g.fillRect(q.x, q.y, q.w, q.h);
          g.fillStyle = shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`;
          g.fillRect(q.x, q.y, q.w, q.h);
          stamp(g, strength, q, crop, flip);
          for (let b = 0; b <= bevel; b++) {
            hg.fillStyle = grey(Math.round(90 + (70 * b) / bevel));
            hg.fillRect(q.x + b, q.y + b, q.w - 2 * b, q.h - 2 * b);
          }
          stamp(hg, m.type === "wood" ? 0.16 : m.type === "stone" ? 0.14 : 0.03, q, crop, flip);
          tg.fillStyle = `rgb(${tx},${ty},0)`;
          tg.fillRect(q.x, q.y, q.w, q.h);
          rg.fillStyle = grey(r8);
          rg.fillRect(q.x, q.y, q.w, q.h);
          stamp(rg, m.type === "wood" ? 0.3 : 0.12, q, crop, flip);
        }
    }
  }

  // relief → normal map
  const hd = hg.getImageData(0, 0, W, H).data;
  const td = tg.getImageData(0, 0, W, H).data;
  const normal = maps.normalMap.image as HTMLCanvasElement;
  const ng = normal.getContext("2d")!;
  const out = ng.createImageData(W, H);
  const o = out.data;
  const noise = rng(91);
  const grain = flat ? 5 : 0; // the fine stipple of rolled-on paint
  const rowNoise = flat ? Float32Array.from({ length: W * H }, () => noise() * grain) : null;
  const at = (x: number, y: number) => {
    const i = ((y + H) % H) * W + ((x + W) % W);
    return hd[i * 4] + (rowNoise ? rowNoise[i] : 0);
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const nx = ((at(x - 1, y) - at(x + 1, y)) / 255) * 1.4 + (td[i] - 128) / 255;
      const ny = ((at(x, y + 1) - at(x, y - 1)) / 255) * 1.4 + (td[i + 1] - 128) / 255;
      const len = Math.hypot(nx, ny, 1);
      o[i] = 127.5 + (nx / len) * 127.5;
      o[i + 1] = 127.5 + (ny / len) * 127.5;
      o[i + 2] = 127.5 + (1 / len) * 127.5;
      o[i + 3] = 255;
    }
  ng.putImageData(out, 0, 0);
  for (const t of Object.values(maps)) t.needsUpdate = true;
}

const cache = new Map<string, Surface>();

export function surfaceOf(m: PlannerMaterial | undefined): Surface {
  const key = m ? `${m.id}|${m.color}|${m.texture ?? ""}|${m.tileSize ?? ""}|${m.roughness}` : "none";
  const hit = cache.get(key);
  if (hit) return hit;
  const material = new THREE.MeshStandardMaterial({ roughness: m?.roughness ?? 0.9, metalness: m?.metalness ?? 0 });
  material.onBeforeCompile = projectReflections;
  let out: Surface;
  if (!m) {
    material.color.set("#eeeeee");
    out = { material, size: [1, 1], rotation: 0 };
  } else if (m.texture) {
    // photo of a real tile sheet: one exact repeat, `textureSize` metres large
    const tex = new THREE.TextureLoader().load(m.texture, ready);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    material.map = tex;
    material.roughness = Math.min(0.35, m.roughness);
    out = { material, size: m.textureSize ?? m.tileSize ?? [0.3, 0.3], rotation: 0 };
  } else {
    const l = layout(m);
    const ppm = Math.min(1024 / Math.max(...l.size), 2400);
    const W = Math.round(l.size[0] * ppm);
    const H = Math.round(l.size[1] * ppm);
    const tex = (srgb: boolean) => {
      const t = new THREE.CanvasTexture(canvas(W, H));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const maps: Maps = { map: tex(true), normalMap: tex(false), roughnessMap: tex(false) };
    const paint = () => draw(m, l, maps, paint);
    paint();
    Object.assign(material, maps, { roughness: 1 });
    material.normalScale.set(0.7, 0.7);
    out = { material, size: l.size, rotation: l.rotation };
  }
  cache.set(key, out);
  return out;
}

/** Plain painted surfaces that are not part of the catalogue (ceiling, outer faces, wall tops, frames). */
const plain = new Map<string, THREE.MeshStandardMaterial>();
export function plainMaterial(color: string, roughness = 0.85) {
  const key = `${color}|${roughness}`;
  let m = plain.get(key);
  if (!m) plain.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness })));
  return m;
}

/** Keeps casting its shadow but is not drawn: walls and ceiling between the camera and the room. */
export const shadowOnly = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
