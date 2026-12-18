"use client";

import { useThree, type ThreeEvent } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { decalUrl, fitDecal, motifOf } from "@/lib/planner/decals";
import type { Decal, Plan, Room } from "@/lib/planner/schema";
import { currentFloorPlan, usePlanner } from "@/lib/planner/store";
import { isHidden, OWN_PICTURE, type CameraMode } from "./shared";

const EDGE = new THREE.MeshStandardMaterial({ color: "#26231f", roughness: 0.5 });
const CARD = new THREE.MeshStandardMaterial({ color: "#f3f1ec", roughness: 0.7 });
const MARK = new THREE.LineBasicMaterial({ color: "#cb241e", depthTest: false, transparent: true });

/** The picture as a texture; loads in the background and is released with the decal. */
function useDecalTexture(url: string | null) {
  const invalidate = useThree((s) => s.invalidate);
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!url) return;
    let gone = false;
    let t: THREE.Texture | null = null;
    const img = new Image();
    img.onload = () => {
      if (gone) return;
      // SVGs are drawn once at their size: sharp, and the same on every graphics card
      const c = document.createElement("canvas");
      c.width = Math.max(1, img.naturalWidth);
      c.height = Math.max(1, img.naturalHeight);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      setTex(t);
      invalidate();
    };
    img.src = url;
    return () => {
      gone = true;
      setTex(null);
      t?.dispose();
    };
  }, [url, invalidate]);
  return tex;
}

/**
 * Picture or sticker on its wall. Drawn in the wall's frame: x along the wall, y up, z into the room (`face` = wall surface).
 * Dragging moves it freely over the wall; doors and windows push it aside.
 */
export function Decal3D({ plan, room, decal, wallKey, plane, alongOf, flip, face, mode }: { plan: Plan; room: Room; decal: Decal; wallKey: string; plane: THREE.Plane; alongOf: (p: THREE.Vector3) => number; flip: number; face: number; mode: CameraMode }) {
  const get = useThree((s) => s.get);
  const selected = usePlanner((s) => s.selection?.kind === "decal" && s.selection.id === decal.id && !s.presenting);
  const tex = useDecalTexture(useMemo(() => decalUrl(plan, decal, 900), [plan.images, decal.source, decal.color])); // eslint-disable-line react-hooks/exhaustive-deps
  const sticker = motifOf(decal.source)?.kind === "sticker";
  const own = decal.source.startsWith("bild:");
  const w = decal.width / 1000;
  const h = decal.height / 1000;
  const thick = sticker ? 0 : 0.018;
  const material = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, visible: !!tex, roughness: 0.75, transparent: sticker, alphaTest: sticker ? 0.02 : 0, depthWrite: !sticker, polygonOffset: sticker, polygonOffsetFactor: -2 }), [sticker, tex]);
  useEffect(() => () => material.dispose(), [material]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(w + 0.03, h + 0.03)), [w, h]);
  useEffect(() => () => edges.dispose(), [edges]);

  const drag = useRef<{ pointer: number; dx: number; dy: number; moved: boolean } | null>(null);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const orbit = (on: boolean) => {
    const c = get().controls as OrbitControlsImpl | null;
    if (c) c.enabled = on;
  };
  const free = () => {
    const s = usePlanner.getState();
    return !s.placing && !s.presenting && !isHidden(wallKey);
  };
  const end = (e: ThreeEvent<PointerEvent>) => {
    if (drag.current?.pointer !== e.pointerId) return;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    drag.current = null;
    orbit(true);
  };
  return (
    <group position={[decal.offset / 1000, decal.y / 1000, flip * (face + 0.003)]} rotation={[0, flip > 0 ? 0 : Math.PI, 0]}>
      <group rotation={[0, 0, (-decal.rotation * Math.PI) / 180]}>
        {!sticker && (
          <mesh position={[0, 0, thick / 2]} material={own ? CARD : EDGE} castShadow receiveShadow raycast={() => null}>
            <boxGeometry args={[w, h, thick]} />
          </mesh>
        )}
        <mesh
          name={own ? OWN_PICTURE : undefined}
          position={[0, 0, thick + 0.001]}
          material={material}
          receiveShadow
          onPointerOver={(e) => {
            if (!free()) return;
            e.stopPropagation();
            document.body.style.cursor = "grab";
          }}
          onPointerOut={() => void (document.body.style.cursor = "")}
          onPointerDown={(e) => {
            if (e.button !== 0 || !free() || !e.ray.intersectPlane(plane, hit)) return;
            e.stopPropagation();
            if (mode === "walk") return;
            usePlanner.getState().select({ kind: "decal", id: decal.id });
            (e.target as Element).setPointerCapture(e.pointerId);
            drag.current = { pointer: e.pointerId, dx: alongOf(hit) - decal.offset, dy: hit.y * 1000 - decal.y, moved: false };
            orbit(false);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || d.pointer !== e.pointerId || !e.ray.intersectPlane(plane, hit)) return;
            e.stopPropagation();
            const offset = Math.max(0, alongOf(hit) - d.dx);
            const y = Math.max(0, hit.y * 1000 - d.dy);
            if (!d.moved) {
              if (Math.hypot(offset - decal.offset, y - decal.y) < 20) return;
              d.moved = true;
              usePlanner.getState().beginGesture();
            }
            const now = currentFloorPlan();
            const next = now && fitDecal(now, room, { ...decal, offset, y });
            if (!next || (next.offset === decal.offset && next.y === decal.y)) return;
            usePlanner.getState().live((p) => ({ ...p, decals: p.decals.map((x) => (x.id === decal.id ? next : x)) }));
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onClick={(e) => {
            if (!free()) return;
            e.stopPropagation();
            if (mode === "walk" && e.delta < 5) usePlanner.getState().select({ kind: "decal", id: decal.id });
          }}
        >
          <planeGeometry args={[w - (own ? 0.02 : 0), h - (own ? 0.02 : 0)]} />
        </mesh>
        {selected && <lineSegments geometry={edges} position={[0, 0, thick + 0.004]} material={MARK} raycast={() => null} />}
      </group>
    </group>
  );
}
