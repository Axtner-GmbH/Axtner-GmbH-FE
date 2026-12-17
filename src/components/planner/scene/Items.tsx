"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { ProductModel } from "@/components/three/ProductModel";
import { nearestWall, planBounds, pointInPolygon, snap, type Pt } from "@/lib/planner/geometry";
import type { Plan } from "@/lib/planner/schema";
import { placeItem } from "@/lib/planner/shapes";
import { currentFloorPlan, usePlanner } from "@/lib/planner/store";
import { useReducedMotion } from "@/lib/motion/hooks";
import { isStairs, isWell, SLAB } from "@/lib/planner/floors";
import { FITTING_COLORS } from "@/lib/planner/start";
import { StairModel, StairShaft, StairWell } from "./Stairs";
import { FLOOR, focusTarget, isHidden, LAMP_COLOR, type CameraMode } from "./shared";

/* ───────── items: hover, select, drag on the floor ───────── */
type ItemDrag = {
  id: string;
  pointerId: number;
  offset: [number, number];
  start: [number, number];
  moved: boolean;
};

export function Items({ plan, mode, viewRoom }: { plan: Plan; mode: CameraMode; viewRoom: string | undefined }) {
  const productMap = usePlanner((s) => s.productMap);
  const selection = usePlanner((s) => s.selection);
  const getThree = useThree((s) => s.get);
  const setOrbit = (on: boolean) => {
    const ctl = getThree().controls as OrbitControlsImpl | null;
    if (ctl) ctl.enabled = on;
  };
  const [hover, setHover] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<ItemDrag | null>(null);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const b = planBounds(plan);
  // Wall-mounted items vanish together with their wall when the cut-away hides it (no floating mirrors or pictures)
  const wallItems = useRef(new Map<string, { g: THREE.Group; wall: string; part: boolean }>());
  // items added while the scene is open drop in with a small bounce
  const known = useRef<Set<string> | null>(null);
  const drops = useRef(new Map<string, number>());
  const groups = useRef(new Map<string, THREE.Group>());
  const invalidate = useThree((s) => s.invalidate);
  const reduced = useReducedMotion();
  useEffect(() => {
    const ids = new Set(plan.items.map((i) => i.id));
    if (known.current && !reduced && ids.size - known.current.size === 1) for (const id of ids) if (!known.current.has(id)) drops.current.set(id, 0);
    known.current = ids;
    invalidate();
  }, [plan.items, reduced, invalidate]);
  useFrame((_, dt) => {
    for (const { g, wall, part } of wallItems.current.values()) {
      const o = part ? g.getObjectByName("wandteil") : g;
      if (o) o.visible = !isHidden(wall);
    }
    for (const [id, t0] of drops.current) {
      const g = groups.current.get(id);
      const t = Math.min(1, t0 + Math.min(dt, 0.05) / 0.45);
      if (!g) {
        drops.current.delete(id);
        continue;
      }
      // falls, squashes on contact, settles
      const squash = t < 0.55 ? 0 : Math.sin(((t - 0.55) / 0.45) * Math.PI) * 0.06 * (1 - t + 0.3);
      g.position.y = t < 0.55 ? 0.22 * (1 - (t / 0.55) ** 2) : 0;
      g.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
      if (t >= 1) {
        g.position.y = 0;
        g.scale.setScalar(1);
        drops.current.delete(id);
      } else drops.current.set(id, t);
      invalidate();
    }
  }, -0.8);
  const placing = usePlanner((s) => s.placing);
  const presenting = usePlanner((s) => s.presenting);
  const evening = plan.lighting === "abend";
  let lights = 0;

  useEffect(() => {
    document.body.style.cursor = dragging ? "grabbing" : hover ? "grab" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, dragging]);

  const endDrag = (e: { pointerId: number; target: EventTarget | null }) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    (e.target as Element | null)?.releasePointerCapture?.(e.pointerId);
    drag.current = null;
    setDragging(null);
    setOrbit(true);
  };

  return (
    <>
      {plan.items.map((it) => {
        const p = productMap.get(it.productSlug);
        if (!p) return null;
        const room = plan.rooms.find((r) => pointInPolygon([it.x, it.y], r.points as Pt[]));
        if (mode === "orbit" && plan.rooms.length > 1 && room && room.id !== viewRoom) return null;
        const roomH = (room?.height ?? 2500) / 1000;
        if (isWell(it.productSlug))
          return (
            <group key={it.id} position={[it.x / 1000, 0, it.y / 1000]} rotation={[0, (-it.rotation * Math.PI) / 180, 0]}>
              <StairWell item={it} />
            </group>
          );
        const stairs = isStairs(it.productSlug);
        const h = p.height / 1000;
        const y = p.mount === "ceiling" ? roomH - h - (p.shape === "lamp-pendant" ? 0.6 : 0) : (p.elevation ?? 0) / 1000;
        const color = p.variants.find((v) => v.id === it.variant)?.color ?? "#f4f2ee";
        const isLight = !!p.light && evening && lights < 6;
        if (isLight) lights++;
        const selected = selection?.kind === "item" && selection.id === it.id;
        const toilet = p.shape === "toilet";
        const near = p.mount === "wall" && !stairs && (toilet || (p.elevation ?? 0) >= 600) && room ? nearestWall(room, [it.x, it.y]) : null;
        const wallKey = room && near && near.dist < p.depth / 2 + 150 ? `${room.id}-${near.wall.index}` : null;
        const showLabel = !presenting && ((hover === it.id && !dragging && !selected) || dragging === it.id);
        return (
          <group
            key={it.id}
            ref={(g) => {
              if (g && wallKey) wallItems.current.set(it.id, { g, wall: wallKey, part: toilet });
              else wallItems.current.delete(it.id);
            }}
            position={[it.x / 1000, y, it.y / 1000]}
            rotation={[0, (-it.rotation * Math.PI) / 180, 0]}
            onPointerOver={(e) => !placing && !presenting && (e.stopPropagation(), setHover(it.id))}
            onPointerOut={() => setHover((h) => (h === it.id ? null : h))}
            onPointerDown={(e) => {
              if (e.button !== 0 || placing || presenting) return;
              e.stopPropagation();
              // while walking, pressing looks around; only a click selects
              if (mode === "walk") return;
              usePlanner.getState().select({ kind: "item", id: it.id });
              if (!e.ray.intersectPlane(FLOOR, hit)) return;
              (e.target as Element).setPointerCapture(e.pointerId);
              const at: [number, number] = [hit.x * 1000, hit.z * 1000];
              drag.current = {
                id: it.id,
                pointerId: e.pointerId,
                offset: [at[0] - it.x, at[1] - it.y],
                start: at,
                moved: false,
              };
              setOrbit(false);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== it.id || d.pointerId !== e.pointerId || !e.ray.intersectPlane(FLOOR, hit)) return;
              e.stopPropagation();
              const at: [number, number] = [hit.x * 1000, hit.z * 1000];
              if (!d.moved) {
                if (Math.hypot(at[0] - d.start[0], at[1] - d.start[1]) < 30) return; // a click, not a drag
                d.moved = true;
                setDragging(it.id);
                usePlanner.getState().beginGesture();
              }
              const s = usePlanner.getState();
              const now = currentFloorPlan()!;
              const cur = now.items.find((x) => x.id === it.id);
              if (!cur) return;
              const x = Math.max(b.minX, Math.min(b.maxX, snap(at[0] - d.offset[0], 10)));
              const z = Math.max(b.minY, Math.min(b.maxY, snap(at[1] - d.offset[1], 10)));
              const next = placeItem(now, p, x, z, cur.rotation);
              s.live((pl) => ({
                ...pl,
                items: pl.items.map((i) => (i.id === it.id ? { ...i, ...next } : i)),
              }));
            }}
            onClick={(e) => {
              if (placing || presenting) return;
              // otherwise the wall behind the object would take over the selection
              e.stopPropagation();
              if (mode !== "walk" || e.delta > 5) return;
              usePlanner.getState().select({ kind: "item", id: it.id });
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={(e) => {
              e.stopPropagation();
              focusTarget.current = new THREE.Vector3(it.x / 1000, Math.min(1.1, y + h / 2), it.y / 1000);
            }}
          >
            <group ref={(g) => void (g ? groups.current.set(it.id, g) : groups.current.delete(it.id))}>
            {stairs ? (
              <>
                <StairModel kind={it.productSlug} rise={roomH + SLAB / 1000} selected={(selected || hover === it.id) && !presenting} />
                {mode !== "dollhouse" && <StairShaft kind={it.productSlug} roomH={roomH} />}
              </>
            ) : (
            <ProductModel metal={FITTING_COLORS[plan.fittings]} shape={p.shape} w={p.width / 1000} d={p.depth / 1000} h={h} color={color} selected={selected && !presenting} hovered={!presenting && (hover === it.id || dragging === it.id)} glb={p.glb} seed={[...it.id].reduce((n, ch) => n + ch.charCodeAt(0), 0)} />
            )}
            </group>
            {isLight && (
              <pointLight
                position={[0, p.mount === "ceiling" ? -0.1 : h / 2, p.mount === "wall" ? 0.2 : 0]}
                intensity={(p.light!.lumen / 1000) * 0.8}
                distance={6}
                decay={2}
                color={LAMP_COLOR[plan.lampTone]}
              />
            )}
            {showLabel && (
              <Html position={[0, h + 0.12, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
                <span className="flex w-max items-center gap-2 whitespace-nowrap rounded-lg bg-ink/85 py-1 pl-1 pr-2.5 text-xs font-bold text-paper shadow">
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny label inside the WebGL overlay */}
                  {p.image && !dragging && <img src={p.image.src} alt="" width={36} height={36} className="size-9 rounded bg-white object-contain" />}
                  {p.name}
                  {dragging === it.id && (
                    <span className="ml-2 font-normal opacity-75">
                      {(it.x / 1000).toLocaleString("de-DE", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      /{" "}
                      {(it.y / 1000).toLocaleString("de-DE", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      m
                    </span>
                  )}
                </span>
              </Html>
            )}
          </group>
        );
      })}
    </>
  );
}

export function ItemKeys({ walk }: { walk: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select, [role=application]")) return;
      const s = usePlanner.getState();
      const sel = s.selection;
      if (e.key === "Escape" && s.placing) return s.setPlacing(null);
      if ((sel?.kind === "opening" || sel?.kind === "decal") && (e.key === "Delete" || e.key === "Backspace")) {
        e.preventDefault();
        return s.deleteSelection();
      }
      if (sel?.kind === "decal") {
        const d = currentFloorPlan()?.decals.find((x) => x.id === sel.id);
        const by = e.shiftKey ? 100 : 10;
        const patch = { ArrowLeft: { offset: -by }, ArrowRight: { offset: by }, ArrowUp: { y: by }, ArrowDown: { y: -by } }[e.key] as { offset?: number; y?: number } | undefined;
        if (e.key === "Escape") s.select(null);
        else if (d && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
          e.preventDefault();
          s.duplicateDecal(d.id);
        } else if (d && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "r") s.updateDecal(d.id, { rotation: ((d.rotation + (e.shiftKey ? -5 : 5) + 180 + 360) % 360) - 180 });
        else if (d && patch && !walk) {
          e.preventDefault();
          s.updateDecal(d.id, { offset: Math.max(0, d.offset + (patch.offset ?? 0)), y: Math.max(0, d.y + (patch.y ?? 0)) });
        }
        return;
      }
      if (sel?.kind !== "item") return;
      const it = currentFloorPlan()?.items.find((i) => i.id === sel.id);
      if (!it) return;
      const mod = e.ctrlKey || e.metaKey;
      const step = e.shiftKey ? 100 : 10;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        s.deleteSelection();
      } else if (e.key === "Escape") s.select(null);
      else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        s.duplicateItem(it.id);
      } else if (!mod && e.key.toLowerCase() === "r")
        s.updateItem(it.id, {
          rotation: (it.rotation + (e.shiftKey ? 345 : 15)) % 360,
        });
      else if (!walk && moves[e.key]) {
        e.preventDefault();
        s.updateItem(it.id, {
          x: it.x + moves[e.key][0],
          y: it.y + moves[e.key][1],
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [walk]);
  return null;
}
