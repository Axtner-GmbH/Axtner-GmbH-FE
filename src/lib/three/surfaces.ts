"use client";

import * as THREE from "three";
import type { PlannerMaterial } from "@/lib/data/types";
import { jointOf, type LayPattern, type Layout } from "@/lib/tiles/layout";
import { clipPiece, eachPiece, fillPiece, layoutOf, loadFaces, photoPiece, type Face, type Px } from "@/lib/tiles/paint";
import { onPhoto, tilePhoto } from "@/lib/tiles/photo";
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

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

type Maps = { map: THREE.CanvasTexture; normalMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };

function draw(m: PlannerMaterial, l: Layout, maps: Maps, redraw: () => void) {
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

  const stamp = (target: CanvasRenderingContext2D, alpha: number, q: Px, crop: [number, number], flip: [number, number], face?: Face) => {
    if (!img || face?.cut) return;
    const span = (DETAIL_SPAN[detail] * ppm) / img.width; // canvas px per photo px
    const sw = Math.min(img.width, q.w / span);
    const sh = Math.min(img.height, q.h / span);
    target.save();
    target.translate(q.x, q.y);
    if (q.rot) target.rotate(q.rot);
    if (face && face.shape !== "rechteck") {
      clipPiece(target, q, face);
      target.clip();
    }
    target.scale(flip[0], flip[1]);
    target.globalCompositeOperation = "overlay";
    target.globalAlpha = alpha;
    target.drawImage(img, crop[0] * (img.width - sw), crop[1] * (img.height - sh), sw, sh, -q.w / 2, -q.h / 2, q.w, q.h);
    target.restore();
  };

  if (flat) {
    stamp(g, strength, { x: W / 2, y: H / 2, w: W, h: H, rot: 0 }, [0, 0], [1, 1]);
  } else {
    const faces = loadFaces(m);
    const joint = Math.max(m.type === "wood" ? 1 : 1.6, jointOf(m) * ppm);
    const bevel = Math.max(1, (m.type === "wood" ? 0.0012 : 0.0016) * ppm);
    const looks = l.pieces.map(() => {
      // tiles are never laid perfectly level: each one mirrors the light a little differently
      const k = m.type === "wood" ? 5 : small ? 12 : 3;
      return {
        shade: (rnd() - 0.5) * (m.type === "wood" ? 0.13 : m.type === "stone" ? 0.07 : small ? 0.07 : 0.022),
        crop: [rnd(), rnd()] as [number, number],
        flip: [rnd() > 0.5 ? 1 : -1, rnd() > 0.5 ? 1 : -1] as [number, number],
        tilt: `rgb(${Math.round(128 + (rnd() - 0.5) * 2 * k)},${Math.round(128 + (rnd() - 0.5) * 2 * k)},0)`,
      };
    });
    eachPiece(l, ppm, joint, W, H, (q, f, i) => {
      const { shade, crop, flip, tilt: lean } = looks[i];
      const face = faces[f];
      fillPiece(g, q, face, face.color);
      if (face.photo) photoPiece(g, q, face);
      else {
        fillPiece(g, q, face, shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(0,0,0,${-shade})`);
        stamp(g, strength, q, crop, flip, face);
      }
      for (let b = 0; b <= bevel; b++) fillPiece(hg, q, face, grey(Math.round(90 + (70 * b) / bevel)), b);
      if (!face.photo) stamp(hg, m.type === "wood" ? 0.16 : m.type === "stone" ? 0.14 : 0.03, q, crop, flip, face);
      fillPiece(tg, q, face, lean);
      fillPiece(rg, q, face, grey(r8));
      if (!face.photo) stamp(rg, m.type === "wood" ? 0.3 : 0.12, q, crop, flip, face);
    });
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
/** Coverings whose photos are still loading: drawn again when one arrives. */
const pending = new Set<() => boolean>();
onPhoto(() => {
  for (const redraw of pending) if (redraw()) pending.delete(redraw);
  ready();
});
const WAITING = new THREE.MeshStandardMaterial({ color: "#eeeeee", roughness: 0.8 });

/** Covering with the chosen laying pattern and joint colour. */
export function surfaceOf(base: PlannerMaterial | undefined, pattern?: LayPattern, grout?: string): Surface {
  const key = base ? `${base.id}|${base.color}|${base.tileSize ?? ""}|${base.roughness}|${JSON.stringify(base.look ?? "")}|${pattern ?? ""}|${grout ?? ""}` : "none";
  const hit = cache.get(key);
  if (hit) return hit;
  const m = base && grout ? { ...base, accent: grout } : base;
  const l = m && layoutOf(m, pattern);
  const photos = m ? [...(m.look?.photo ? [m.look.photo] : []), ...(m.look?.parts ?? []).flatMap((p) => p.photo ?? [])] : [];
  const loaded = () => photos.every((src) => tilePhoto(src).image || tilePhoto(src).failed);
  // the photo decides the size of the repeat: nothing to draw before it is here
  if (m?.look?.shape === "umriss" && m.look.photo && !l!.pieces.length && !loaded()) return { material: WAITING, size: [1, 1], rotation: 0 };

  const material = new THREE.MeshStandardMaterial({ roughness: m?.roughness ?? 0.9, metalness: m?.metalness ?? 0 });
  material.onBeforeCompile = projectReflections;
  let out: Surface;
  if (!m || !l) {
    material.color.set("#eeeeee");
    out = { material, size: [1, 1], rotation: 0 };
  } else if (m.look?.shape === "flaeche" && m.look.photo) {
    // photo of a real laid sheet: one exact repeat
    const tex = new THREE.TextureLoader().load(m.look.photo, ready);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    material.map = tex;
    material.roughness = Math.min(0.35, m.roughness);
    out = { material, size: l.size, rotation: 0 };
  } else {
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
    if (!loaded())
      pending.add(() => {
        paint();
        return loaded();
      });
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
