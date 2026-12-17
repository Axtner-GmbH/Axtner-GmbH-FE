"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { useMediaQuery } from "@/lib/motion/hooks";
import { decalName, fitDecal } from "@/lib/planner/decals";
import { floorView, isStairs, isWell } from "@/lib/planner/floors";
import { currentFloorPlan, useFloorPlan, usePlanner } from "@/lib/planner/store";
import { doorLeaf } from "@/lib/planner/doors";
import { centroid, cornerAngles, formatMm, inwardNormal, nearestWall, planBounds, pointInPolygon, snap, walls, WALL_THICKNESS, areaM2, type Pt } from "@/lib/planner/geometry";
import { convexCorner, dockOutline, fitOpening, segmentAt, settleOutline, wallSegments } from "@/lib/planner/rooms";
import { interiorPoint, keepDecals, placeItem, removeCorner, splitWall } from "@/lib/planner/shapes";
import type { PlanItem, Room } from "@/lib/planner/schema";
import { roomLabels } from "@/content/catalog";

const ROOM_FILL: Record<Room["type"], string> = {
  bad: "#dfe9ea",
  wc: "#e4ecec",
  kueche: "#efe6d8",
  wohnen: "#f1ebe1",
  schlafen: "#ece6ee",
  flur: "#eeeeea",
  kinder: "#e9efe1",
  abstell: "#e8e6e2",
  balkon: "#e6ece4",
};

type View = { x: number; y: number; w: number; h: number };
type Drag =
  | { kind: "pan"; start: Pt; view: View }
  | { kind: "pinch"; dist: number; mid: Pt; view: View }
  | { kind: "decal"; id: string }
  | { kind: "vertex"; roomId: string; index: number }
  | { kind: "room"; roomId: string; start: Pt; orig: Room; items: PlanItem[] }
  | { kind: "item"; id: string; offset: Pt }
  | { kind: "rotate"; id: string }
  | { kind: "opening"; id: string; roomId: string; wall: number };

/**
 * 2D floor-plan editor (SVG, units mm). Pointer: drag to pan / move, wheel to zoom, double-click a wall to add a corner.
 * Keyboard: arrows move, R rotates, Entf deletes, Strg+D duplicates, Strg+Z / Strg+Y undo/redo.
 * Every action is also available as form fields in the side panel (WCAG 2.5.7 dragging alternative).
 */
export function Editor2D() {
  const plan = useFloorPlan();
  const level = usePlanner((s) => s.level);
  const below = usePlanner((s) => (s.plan && s.level > 0 ? floorView(s.plan, s.level - 1) : null));
  const coarse = useMediaQuery("(any-pointer: coarse)");
  const step = usePlanner((s) => s.step);
  const selection = usePlanner((s) => s.selection);
  const productMap = usePlanner((s) => s.productMap);
  const { select, beginGesture, live, commit } = usePlanner.getState();

  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({
    x: -500,
    y: -500,
    w: 6000,
    h: 4000,
  });
  const drag = useRef<Drag | null>(null);
  const touches = useRef(new Map<number, Pt>());
  const [hint, setHint] = useState("");
  const [pxWidth, setPxWidth] = useState(1000);

  const toPlan = useCallback((e: { clientX: number; clientY: number }): Pt => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }, []);

  const fit = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const b = planBounds(plan.rooms.length || !below ? plan : below);
    const small = el.clientWidth < 500;
    const pad = small ? 320 : 900;
    const w = b.maxX - b.minX + pad * 2;
    const h = b.maxY - b.minY + pad * 2;
    // small screens: the plan stays above the zoom buttons
    const reserve = small ? 64 : 0;
    const high = Math.max(1, el.clientHeight - reserve);
    const vw = Math.max(w, (h * el.clientWidth) / high);
    const mmPerPx = vw / Math.max(1, el.clientWidth);
    setView({
      x: b.minX - pad - (vw - w) / 2,
      y: b.minY - pad - (high * mmPerPx - h) / 2,
      w: vw,
      h: el.clientHeight * mmPerPx,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.id, plan.rooms.length, level]);

  useLayoutEffect(() => {
    fit();
  }, [fit]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setPxWidth(el.clientWidth || 1000);
      fit();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);

  // Wheel zoom around the cursor (non-passive so the page does not scroll)
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const [px, py] = toPlan(e);
      const f = Math.exp(e.deltaY * 0.0012);
      setView((v) => {
        const w = Math.min(60000, Math.max(800, v.w * f));
        const k = w / v.w;
        return {
          x: px - (px - v.x) * k,
          y: py - (py - v.y) * k,
          w,
          h: v.h * k,
        };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [toPlan]);

  const zoom = (f: number) =>
    setView((v) => ({
      x: v.x + (v.w * (1 - f)) / 2,
      y: v.y + (v.h * (1 - f)) / 2,
      w: v.w * f,
      h: v.h * f,
    }));

  const k = view.w / Math.max(1, pxWidth); // mm per px

  /* ───────── pointer handling ───────── */
  const onDown = (e: RPointerEvent, d: Drag, sel?: Parameters<typeof select>[0]) => {
    e.stopPropagation();
    if (e.pointerType === "touch") {
      touches.current.set(e.pointerId, [e.clientX, e.clientY]);
      const [a, b] = [...touches.current.values()];
      // a second finger zooms and moves the plan; what the first one was dragging stays where it is
      if (b) {
        drag.current = { kind: "pinch", dist: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], view };
        svgRef.current?.setPointerCapture(e.pointerId);
        return;
      }
    }
    if (sel !== undefined) select(sel);
    if (d.kind !== "pan") beginGesture();
    drag.current = d;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const snapVertex = (p: Pt, roomId: string): Pt => {
    // line up with other rooms' corners, flush or one wall thickness apart; else the grid
    const axis = (i: 0 | 1) => {
      let best = snap(p[i]);
      let bestD = 100;
      for (const r of plan.rooms) {
        if (r.id === roomId) continue;
        for (const q of r.points)
          for (const c of [q[i], q[i] - WALL_THICKNESS, q[i] + WALL_THICKNESS]) {
            const d = Math.abs(c - p[i]);
            if (d < bestD) [best, bestD] = [c, d];
          }
      }
      return best;
    };
    return [axis(0), axis(1)];
  };

  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (!d) return;
    const p = toPlan(e);
    if (d.kind === "pinch") {
      const [a, b] = [...touches.current.values()];
      const box = svgRef.current!.getBoundingClientRect();
      if (!a || !b) return;
      const w = Math.min(60000, Math.max(800, (d.view.w * d.dist) / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))));
      const h = (d.view.h * w) / d.view.w;
      // the plan point between the fingers stays between the fingers
      const px = d.view.x + ((d.mid[0] - box.left) / box.width) * d.view.w;
      const py = d.view.y + ((d.mid[1] - box.top) / box.height) * d.view.h;
      setView({ x: px - (((a[0] + b[0]) / 2 - box.left) / box.width) * w, y: py - (((a[1] + b[1]) / 2 - box.top) / box.height) * h, w, h });
    } else if (d.kind === "decal") {
      const decal = plan.decals.find((x) => x.id === d.id);
      const room = decal && plan.rooms.find((r) => r.id === decal.roomId);
      const near = room && nearestWall(room, p);
      if (!decal || !room || !near) return;
      const next = fitDecal(plan, room, { ...decal, wall: near.wall.index, offset: Math.max(0, near.along) });
      if (next.offset === decal.offset && next.wall === decal.wall) return;
      live((pl) => ({ ...pl, decals: pl.decals.map((x) => (x.id === d.id ? next : x)) }));
      setHint(`${decalName(decal)}: Wand ${next.wall + 1}, ${formatMm(next.offset)} von der Ecke`);
    } else if (d.kind === "pan") {
      const svg = svgRef.current!;
      const scale = d.view.w / svg.clientWidth;
      // use client delta (plan coords move with the view)
      const dx = (e.clientX - d.start[0]) * scale;
      const dy = (e.clientY - d.start[1]) * scale;
      setView({ ...d.view, x: d.view.x - dx, y: d.view.y - dy });
    } else if (d.kind === "vertex") {
      const q = snapVertex(p, d.roomId);
      live((pl) => ({
        ...pl,
        rooms: pl.rooms.map((r) =>
          r.id === d.roomId
            ? {
                ...r,
                points: r.points.map((pt, i) => (i === d.index ? q : pt)),
              }
            : r,
        ),
      }));
      const dragged = plan.rooms.find((r) => r.id === d.roomId);
      const corner = dragged && cornerAngles({ ...dragged, points: dragged.points.map((pt, i) => (i === d.index ? q : pt)) })[d.index];
      setHint(`Ecke: ${formatMm(q[0])} / ${formatMm(q[1])}${corner ? `, Winkel ${Math.round(corner.deg)}°` : ""}`);
    } else if (d.kind === "room") {
      // magnetic: rooms click together with exactly one wall between them
      const raw = d.orig.points.map(([x, y]) => [x + snap(p[0] - d.start[0]), y + snap(p[1] - d.start[1])] as Pt);
      const docked = dockOutline(plan, d.roomId, raw);
      const dx = docked[0][0] - d.orig.points[0][0];
      const dy = docked[0][1] - d.orig.points[0][1];
      setHint(docked !== raw ? "Rastet ein: gemeinsame Wand" : "Raum verschieben");
      const ids = new Set(d.items.map((i) => i.id));
      live((pl) => ({
        ...pl,
        rooms: pl.rooms.map((r) =>
          r.id === d.roomId
            ? {
                ...r,
                points: d.orig.points.map(([x, y]) => [x + dx, y + dy] as Pt),
              }
            : r,
        ),
        items: pl.items.map((it) => {
          if (!ids.has(it.id)) return it;
          const o = d.items.find((x) => x.id === it.id)!;
          return { ...it, x: o.x + dx, y: o.y + dy };
        }),
      }));
    } else if (d.kind === "item") {
      const it = plan.items.find((x) => x.id === d.id);
      const product = it && productMap.get(it.productSlug);
      if (!it || !product) return;
      // Wall/corner mounted products snap with their back to the nearest wall
      const { x, y, rotation } = placeItem(plan, product, snap(p[0] - d.offset[0], 10), snap(p[1] - d.offset[1], 10), it.rotation);
      live((pl) => ({
        ...pl,
        items: pl.items.map((i) => (i.id === d.id ? { ...i, x, y, rotation } : i)),
      }));
      setHint(`${product.name}: ${formatMm(x)} / ${formatMm(y)}`);
    } else if (d.kind === "rotate") {
      const it = plan.items.find((x) => x.id === d.id);
      if (!it) return;
      let deg = (Math.atan2(p[1] - it.y, p[0] - it.x) * 180) / Math.PI + 90;
      if (!e.altKey) deg = Math.round(deg / 15) * 15;
      deg = ((deg % 360) + 360) % 360;
      live((pl) => ({
        ...pl,
        items: pl.items.map((i) => (i.id === d.id ? { ...i, rotation: deg } : i)),
      }));
      setHint(`Drehung: ${Math.round(deg)}°`);
    } else if (d.kind === "opening") {
      const room = plan.rooms.find((r) => r.id === d.roomId);
      const w = room && walls(room)[d.wall];
      const o = plan.openings.find((x) => x.id === d.id);
      if (!w || !o) return;
      const along = (p[0] - w.a[0]) * Math.cos(w.angle) + (p[1] - w.a[1]) * Math.sin(w.angle);
      const offset = fitOpening(plan, room, w, o.width, along, o.id) ?? o.offset;
      live((pl) => ({
        ...pl,
        openings: pl.openings.map((x) => (x.id === d.id ? { ...x, offset } : x)),
      }));
      setHint(`Abstand zur Ecke: ${formatMm(offset - o.width / 2)}`);
    }
  };

  const onUp = (e: RPointerEvent) => {
    touches.current.delete(e.pointerId);
    const d = drag.current;
    if (d?.kind === "vertex") live((pl) => keepDecals(pl, d.roomId));
    if (d?.kind === "room") {
      // dropped on top of another room: move to the nearest free place beside it
      const now = currentFloorPlan();
      const room = now?.rooms.find((r) => r.id === d.roomId);
      if (now && room) {
        const pts = settleOutline(now, room.id, room.points as Pt[]);
        const mx = pts[0][0] - room.points[0][0];
        const my = pts[0][1] - room.points[0][1];
        const ids = new Set(d.items.map((i) => i.id));
        if (mx || my) live((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, points: pts } : r)), items: pl.items.map((it) => (ids.has(it.id) ? { ...it, x: it.x + mx, y: it.y + my } : it)) }));
      }
    }
    drag.current = null;
    setHint("");
  };

  /* ───────── keyboard ───────── */
  const onKeyDown = (e: React.KeyboardEvent) => {
    const s = usePlanner.getState();
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (e.shiftKey) s.redo();
      else s.undo();
      return;
    }
    if (mod && e.key.toLowerCase() === "y") {
      e.preventDefault();
      s.redo();
      return;
    }
    if (!selection) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      s.deleteSelection();
    } else if (selection.kind === "item") {
      const it = plan.items.find((i) => i.id === selection.id);
      if (!it) return;
      const step = e.shiftKey ? 100 : 10;
      const moves: Record<string, Pt> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (moves[e.key]) {
        e.preventDefault();
        s.updateItem(it.id, {
          x: it.x + moves[e.key][0],
          y: it.y + moves[e.key][1],
        });
      } else if (e.key.toLowerCase() === "r") {
        s.updateItem(it.id, {
          rotation: (it.rotation + (e.shiftKey ? 345 : 15)) % 360,
        });
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        s.duplicateItem(it.id);
      }
    } else if (selection.kind === "decal" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      const d = plan.decals.find((x) => x.id === selection.id);
      e.preventDefault();
      if (d) s.updateDecal(d.id, { offset: Math.max(0, d.offset + (e.key === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 100 : 10)) });
    } else if (e.key === "Escape") {
      select(null);
    }
  };

  /* ───────── wall double-click: insert a corner ───────── */
  const insertCorner = (room: Room, wallIndex: number, p?: Pt) => commit((pl) => splitWall(pl, room.id, wallIndex, p && [snap(p[0]), snap(p[1])]));

  const editRooms = step === "grundriss";
  const editOpenings = step === "ausbau";
  const editItems = step === "einrichten" || step === "ansehen";
  const fs = 12 * k;

  return (
    <div
      ref={wrapRef}
      className="relative size-full overflow-hidden bg-[#f7f6f3]"
      onKeyDown={onKeyDown}
      onDragOver={(e) => e.dataTransfer.types.includes("application/x-axtner-product") && e.preventDefault()}
      onDrop={(e) => {
        const slug = e.dataTransfer.getData("application/x-axtner-product");
        if (!slug) return;
        e.preventDefault();
        if (usePlanner.getState().step !== "einrichten") usePlanner.getState().setStep("einrichten");
        usePlanner.getState().addItem(slug, toPlan(e));
      }}
    >
      <svg
        ref={svgRef}
        role="application"
        aria-label="Grundriss-Editor. Pfeiltasten verschieben das gewählte Objekt, R dreht, Entfernen löscht."
        tabIndex={0}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        className="size-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red"
        onPointerDown={(e) => onDown(e, { kind: "pan", start: [e.clientX, e.clientY], view }, null)}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <defs>
          <pattern id="grid" width="500" height="500" patternUnits="userSpaceOnUse">
            <path d="M500 0H0V500" fill="none" stroke="#070604" strokeOpacity=".07" strokeWidth={k} />
          </pattern>
        </defs>
        <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#grid)" />

        {/* the storey below, as a guide for walls above walls */}
        {below?.rooms.map((r) => (
          <polygon key={`unten-${r.id}`} points={r.points.map((p) => p.join(",")).join(" ")} fill="none" stroke="#6b6a6a" strokeOpacity={0.55} strokeWidth={1.5 * k} strokeDasharray={`${7 * k} ${5 * k}`} pointerEvents="none" />
        ))}

        {/* Rooms */}
        {plan.rooms.map((room) => {
          const selected = selection?.kind === "room" && selection.id === room.id;
          return (
            <g key={room.id}>
              <polygon
                points={room.points.map((p) => p.join(",")).join(" ")}
                fill={ROOM_FILL[room.type]}
                stroke={selected ? "#cb241e" : "none"}
                strokeWidth={2 * k}
                className={editRooms ? "cursor-move" : ""}
                onPointerDown={(e) => {
                  if (editRooms) {
                    const p = toPlan(e);
                    const inRoom = plan.items.filter((it) => pointInPolygon([it.x, it.y], room.points as Pt[]));
                    onDown(
                      e,
                      {
                        kind: "room",
                        roomId: room.id,
                        start: p,
                        orig: room,
                        items: inRoom,
                      },
                      { kind: "room", id: room.id },
                    );
                  } else if (!editItems) {
                    e.stopPropagation();
                    select({ kind: "room", id: room.id });
                  }
                }}
              />
            </g>
          );
        })}

        {/* Walls */}
        {plan.rooms.map((room) =>
          walls(room).map((w) => {
            const n = inwardNormal(room, w);
            const wallSelected = selection?.kind === "wall" && selection.id === room.id && selection.wall === w.index;
            const dir: Pt = [Math.cos(w.angle), Math.sin(w.angle)];
            const at = (along: number, side: number) => `${w.a[0] + dir[0] * along + n[0] * side},${w.a[1] + dir[1] * along + n[1] * side}`;
            const segs = wallSegments(plan, room, w);
            const band = segs
              .map((g, i) => {
                const s = i === 0 && convexCorner(room, w.index) ? g.from - g.out : g.from;
                const e = i === segs.length - 1 && convexCorner(room, (w.index + 1) % room.points.length) ? g.to + g.out : g.to;
                return `M${at(s, -g.out)}L${at(e, -g.out)}L${at(e, g.inn)}L${at(s, g.inn)}Z`;
              })
              .join("");
            return (
              <g key={`${room.id}-w${w.index}`}>
                <path
                  d={band}
                  fill={wallSelected ? "#cb241e" : "#070604"}
                  stroke={wallSelected ? "#cb241e" : "#070604"}
                  strokeWidth={0.5 * k}
                  className={editOpenings || editRooms ? "cursor-pointer" : ""}
                  onPointerDown={(e) => {
                    // while furnishing: the wall a picture or sticker should go on
                    if (editOpenings || step === "einrichten") {
                      e.stopPropagation();
                      select({ kind: "wall", id: room.id, wall: w.index });
                    }
                  }}
                  onDoubleClick={(e) => editRooms && insertCorner(room, w.index, toPlan(e))}
                />
              </g>
            );
          }),
        )}

        {/* Openings */}
        {plan.openings.map((o) => {
          const room = plan.rooms.find((r) => r.id === o.roomId);
          const w = room && walls(room)[o.wall];
          if (!room || !w) return null;
          const dx = Math.cos(w.angle);
          const dy = Math.sin(w.angle);
          const n = inwardNormal(room, w);
          // centre line of the wall the opening sits in
          const seg = segmentAt(plan, room, w, o.offset);
          const thick = seg.shared ? Math.max(60, seg.out * 2) : seg.out + seg.inn;
          const c = seg.shared ? -seg.out : -seg.out / 2;
          const a: Pt = [w.a[0] + dx * (o.offset - o.width / 2) + n[0] * c, w.a[1] + dy * (o.offset - o.width / 2) + n[1] * c];
          const b: Pt = [w.a[0] + dx * (o.offset + o.width / 2) + n[0] * c, w.a[1] + dy * (o.offset + o.width / 2) + n[1] * c];
          const selected = selection?.kind === "opening" && selection.id === o.id;
          const stroke = selected ? "#cb241e" : "#070604";
          const leaf = doorLeaf(room, w, o, c);
          return (
            <g
              key={o.id}
              className={editOpenings ? "cursor-ew-resize" : ""}
              onPointerDown={(e) => editOpenings && onDown(e, { kind: "opening", id: o.id, roomId: room.id, wall: o.wall }, { kind: "opening", id: o.id })}
            >
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#f7f6f3" strokeWidth={thick + 4} />
              {o.kind === "window" ? (
                <>
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={2 * k} />
                  <line x1={a[0] + n[0] * 40} y1={a[1] + n[1] * 40} x2={b[0] + n[0] * 40} y2={b[1] + n[1] * 40} stroke={stroke} strokeWidth={2 * k} />
                  <line x1={a[0] - n[0] * 40} y1={a[1] - n[1] * 40} x2={b[0] - n[0] * 40} y2={b[1] - n[1] * 40} stroke={stroke} strokeWidth={2 * k} />
                </>
              ) : (
                <path
                  data-door={`${o.hinge ?? "start"}-${o.swing ?? "in"}`}
                  d={`M${leaf.hinge} L${leaf.tip} A${o.width},${o.width} 0 0 ${leaf.sweep} ${leaf.end}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2 * k}
                />
              )}
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={WALL_THICKNESS * 2} />
            </g>
          );
        })}

        {/* Items */}
        {plan.items.map((it) => {
          const p = productMap.get(it.productSlug);
          if (!p) return null;
          const selected = selection?.kind === "item" && selection.id === it.id;
          const color = p.variants.find((v) => v.id === it.variant)?.color ?? "#f4f2ee";
          const ceiling = p.mount === "ceiling";
          if (isWell(it.productSlug))
            return (
              <g key={it.id} transform={`translate(${it.x} ${it.y}) rotate(${it.rotation})`} pointerEvents="none">
                <rect x={-p.width / 2} y={-p.depth / 2} width={p.width} height={p.depth} fill="#f7f6f3" stroke="#070604" strokeWidth={1.5 * k} strokeDasharray={`${6 * k} ${4 * k}`} />
                <path d={`M${-p.width / 2},${-p.depth / 2}L${p.width / 2},${p.depth / 2}M${p.width / 2},${-p.depth / 2}L${-p.width / 2},${p.depth / 2}`} stroke="#070604" strokeOpacity={0.25} strokeWidth={k} />
              </g>
            );
          const stairs = isStairs(it.productSlug);
          return (
            <g key={it.id} transform={`translate(${it.x} ${it.y}) rotate(${it.rotation})`} opacity={editItems || stairs ? 1 : 0.55}>
              {ceiling ? (
                <circle r={Math.max(p.width / 2, 60)} fill="#fff7e6" stroke={selected ? "#cb241e" : "#b9a37b"} strokeWidth={(selected ? 3 : 1.5) * k} strokeDasharray={`${6 * k} ${4 * k}`} />
              ) : (
                <rect
                  x={-p.width / 2}
                  y={-p.depth / 2}
                  width={p.width}
                  height={p.depth}
                  rx={Math.min(40, p.depth / 6)}
                  fill={color}
                  stroke={selected ? "#cb241e" : "#070604"}
                  strokeOpacity={selected ? 1 : 0.5}
                  strokeWidth={(selected ? 3 : 1.5) * k}
                />
              )}
              {/* front marker */}
              {stairs && <StairMarks w={p.width} d={p.depth} turned={it.productSlug !== "treppe-gerade"} k={k} />}
              {!ceiling && !stairs && <line x1={-p.width / 4} y1={p.depth / 2 - 4 * k} x2={p.width / 4} y2={p.depth / 2 - 4 * k} stroke="#070604" strokeOpacity=".35" strokeWidth={2 * k} />}
              <rect
                x={-Math.max(p.width, 200) / 2}
                y={-Math.max(p.depth, 200) / 2}
                width={Math.max(p.width, 200)}
                height={Math.max(p.depth, 200)}
                fill="transparent"
                className={editItems || stairs ? "cursor-grab active:cursor-grabbing" : ""}
                onPointerDown={(e) => {
                  if (!editItems && !stairs) return;
                  const q = toPlan(e);
                  onDown(
                    e,
                    {
                      kind: "item",
                      id: it.id,
                      offset: [q[0] - it.x, q[1] - it.y],
                    },
                    { kind: "item", id: it.id },
                  );
                }}
              >
                <title>{p.name}</title>
              </rect>
              {selected && (editItems || stairs) && (
                <g onPointerDown={(e) => onDown(e, { kind: "rotate", id: it.id })} className="cursor-alias">
                  <line x1={0} y1={-p.depth / 2} x2={0} y2={-p.depth / 2 - 28 * k} stroke="#cb241e" strokeWidth={2 * k} />
                  <circle cy={-p.depth / 2 - 34 * k} r={7 * k} fill="#cb241e" />
                  <circle cy={-p.depth / 2 - 34 * k} r={(coarse ? 22 : 11) * k} fill="transparent" />
                </g>
              )}
            </g>
          );
        })}

        {/* Pictures and stickers: a coloured line on their wall */}
        {plan.decals.map((d) => {
          const room = plan.rooms.find((r) => r.id === d.roomId);
          const w = room && walls(room)[d.wall];
          if (!room || !w) return null;
          const n = inwardNormal(room, w);
          const at = (along: number): Pt => [w.a[0] + Math.cos(w.angle) * along + n[0] * 4 * k, w.a[1] + Math.sin(w.angle) * along + n[1] * 4 * k];
          const a = at(d.offset - d.width / 2);
          const b = at(d.offset + d.width / 2);
          const selected = selection?.kind === "decal" && selection.id === d.id;
          return (
            <g key={d.id} className={editItems ? "cursor-ew-resize" : ""} pointerEvents={editItems ? undefined : "none"} onPointerDown={(e) => onDown(e, { kind: "decal", id: d.id }, { kind: "decal", id: d.id })}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={selected ? "#cb241e" : "#b8734e"} strokeWidth={(selected ? 6 : 4) * k} />
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={(coarse ? 36 : 14) * k}>
                <title>{decalName(d)}</title>
              </line>
            </g>
          );
        })}

        {/* Clear inner dimensions along the walls and room names: above the furniture, readable on every colour */}
        <g pointerEvents="none" stroke="#f7f6f3" strokeOpacity={0.9} strokeLinejoin="round" strokeWidth={3.5 * k} paintOrder="stroke" textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
          {plan.rooms.map((room) => {
            const pts = room.points as Pt[];
            const mid = centroid(pts);
            const c = pointInPolygon(mid, pts) ? mid : interiorPoint(room);
            const busy = editRooms && selection?.kind === "room" && selection.id === room.id;
            return (
              <g key={room.id}>
                {walls(room).map((w) => {
                  // no room for the number beside the corner angles: the side panel has every length
                  if (w.length / k < (busy ? 104 : 46)) return null;
                  const n = inwardNormal(room, w);
                  const gap = fs * (busy ? 1.6 : 1.1);
                  const x = (w.a[0] + w.b[0]) / 2 + n[0] * gap;
                  const y = (w.a[1] + w.b[1]) / 2 + n[1] * gap;
                  let angle = (w.angle * 180) / Math.PI;
                  if (angle > 90.01 || angle < -89.99) angle += 180;
                  return (
                    <text key={w.index} x={x} y={y} dominantBaseline="middle" fontSize={fs} fill="#070604" transform={`rotate(${angle} ${x} ${y})`}>
                      {formatMm(w.length)}
                    </text>
                  );
                })}
                <text x={c[0]} y={c[1] - fs * 0.3} fontSize={fs * 1.1} fontWeight={700} fill="#070604">
                  {room.name || roomLabels[room.type]}
                </text>
                <text x={c[0]} y={c[1] + fs * 1.1} fontSize={fs} fill="#4b4d49">
                  {areaM2(room).toLocaleString("de-DE")} m²
                </text>
              </g>
            );
          })}
        </g>

        {/* Corner angles of the selected room (2D only): right-angle mark for 90°, arc otherwise */}
        {editRooms &&
          selection?.kind === "room" &&
          plan.rooms
            .filter((r) => r.id === selection.id)
            .flatMap((room) =>
              cornerAngles(room).map(({ deg, along: [v, u], inward, sweep }, i) => {
                const [cx, cy] = room.points[i];
                const right = Math.abs(deg - 90) < 0.5;
                // the outline is the inner face of the walls: the mark starts beside the drag handle
                const half = 6 * k;
                const r = fs * 1.5;
                const label = Math.abs(deg - Math.round(deg)) < 0.05 ? `${Math.round(deg)}°` : `${deg.toLocaleString("de-DE", { maximumFractionDigits: 1 })}°`;
                // further out in sharp corners, where the walls leave less room for the number
                const away = Math.min(fs * 4.8, Math.max(fs * 3.5, (fs * 1.25) / Math.max(0.2, Math.sin((Math.min(deg, 180) * Math.PI) / 360))));
                const tx = cx + inward[0] * away,
                  ty = cy + inward[1] * away;
                const ox = cx + (v[0] + u[0]) * half,
                  oy = cy + (v[1] + u[1]) * half,
                  m = fs * 0.9;
                return (
                  <g key={`${room.id}-a${i}`} pointerEvents="none">
                    {right ? (
                      <path
                        d={`M${ox + v[0] * m},${oy + v[1] * m}L${ox + (v[0] + u[0]) * m},${oy + (v[1] + u[1]) * m}L${ox + u[0] * m},${oy + u[1] * m}`}
                        fill="none"
                        stroke="#cb241e"
                        strokeWidth={1.5 * k}
                      />
                    ) : (
                      <path
                        d={`M${cx + v[0] * r},${cy + v[1] * r}A${r},${r} 0 ${deg > 180 ? 1 : 0} ${sweep} ${cx + u[0] * r},${cy + u[1] * r}`}
                        fill="none"
                        stroke="#cb241e"
                        strokeWidth={1.5 * k}
                      />
                    )}
                    <text
                      x={tx}
                      y={ty}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={fs}
                      fontWeight={700}
                      fill="#cb241e"
                      stroke="#f7f6f3"
                      strokeWidth={3 * k}
                      paintOrder="stroke"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {label}
                    </text>
                  </g>
                );
              }),
            )}

        {/* Vertex handles */}
        {editRooms &&
          selection?.kind === "room" &&
          plan.rooms
            .filter((r) => r.id === selection.id)
            .flatMap((room) =>
              room.points.map((pt, i) => (
                <g key={`${room.id}-v${i}`} className="cursor-move" onPointerDown={(e) => onDown(e, { kind: "vertex", roomId: room.id, index: i })} onDoubleClick={() => commit((pl) => removeCorner(pl, room.id, i))}>
                  <circle cx={pt[0]} cy={pt[1]} r={(coarse ? 22 : 11) * k} fill="transparent" />
                  <circle cx={pt[0]} cy={pt[1]} r={8 * k} fill="#fff" stroke="#cb241e" strokeWidth={3 * k} />
                  <title>Ecke {i + 1}: ziehen verschiebt, Doppelklick entfernt</title>
                </g>
              )),
            )}

        {/* Wall midpoints: click adds a corner there */}
        {editRooms &&
          selection?.kind === "room" &&
          plan.rooms
            .filter((r) => r.id === selection.id && r.points.length < 64)
            .flatMap((room) =>
              walls(room)
                .filter((w) => w.length > 400 && w.length / k > 56)
                .map((w) => {
                  const m: Pt = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2];
                  const r = 7 * k;
                  return (
                    <g
                      key={`${room.id}-m${w.index}`}
                      className="cursor-copy"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        beginGesture();
                        live((pl) => splitWall(pl, room.id, w.index, m));
                        drag.current = {
                          kind: "vertex",
                          roomId: room.id,
                          index: w.index + 1,
                        };
                        svgRef.current?.setPointerCapture(e.pointerId);
                      }}
                    >
                      {coarse && <circle cx={m[0]} cy={m[1]} r={20 * k} fill="transparent" />}
                      <circle cx={m[0]} cy={m[1]} r={r} fill="#cb241e" fillOpacity={0.85} stroke="#fff" strokeWidth={2 * k} />
                      <path d={`M${m[0] - r * 0.5},${m[1]}H${m[0] + r * 0.5}M${m[0]},${m[1] - r * 0.5}V${m[1] + r * 0.5}`} stroke="#fff" strokeWidth={2 * k} pointerEvents="none" />
                      <title>Neue Ecke einfügen (klicken und ziehen)</title>
                    </g>
                  );
                }),
            )}
      </svg>

      {/* Zoom controls */}
      <div className="absolute bottom-3 right-3 flex overflow-hidden rounded-card bg-paper shadow-lg lg:bottom-4 lg:right-4 lg:flex-col">
        <button type="button" onClick={() => zoom(0.8)} className="grid size-11 place-items-center text-xl font-bold hover:bg-stone-100" aria-label="Vergrößern">
          +
        </button>
        <button type="button" onClick={() => zoom(1.25)} className="grid size-11 place-items-center border-stone-200 text-xl font-bold hover:bg-stone-100 max-lg:border-l lg:border-t" aria-label="Verkleinern">
          −
        </button>
        <button type="button" onClick={fit} className="grid size-11 place-items-center border-stone-200 text-xs font-bold hover:bg-stone-100 max-lg:border-l lg:border-t" aria-label="Grundriss einpassen">
          ⤢
        </button>
      </div>
      <p className="pointer-events-none absolute left-4 top-4 rounded-lg bg-ink/80 px-3 py-1.5 text-xs font-semibold text-paper empty:hidden" aria-live="polite">
        {hint}
      </p>
      {plan.rooms.length === 0 && <EmptyHint />}
    </div>
  );
}

/** Treads and the walking line, from the first step (dot) to the top (arrow head). */
function StairMarks({ w, d, turned, k }: { w: number; d: number; turned: boolean; k: number }) {
  const n = turned ? 7 : 15;
  const run = turned ? w - d / 2 : w;
  const treads = Array.from({ length: n - 1 }, (_, i) => -w / 2 + (run / n) * (i + 1));
  const path = turned ? `M${-w / 2 + 120},${d / 4}H${w / 2 - d / 4}V${-d / 4}H${-w / 2 + 120}` : `M${-w / 2 + 120},0H${w / 2 - 120}`;
  const tip: Pt = turned ? [-w / 2 + 120, -d / 4] : [w / 2 - 120, 0];
  const s = turned ? -1 : 1;
  return (
    <g pointerEvents="none" stroke="#070604" fill="none" strokeWidth={1.25 * k}>
      <path strokeOpacity={0.45} d={treads.map((x) => `M${x},${-d / 2}V${d / 2}`).join("") + (turned ? `M${-w / 2},0H${w / 2}M${-w / 2 + run},${-d / 2}V${d / 2}` : "")} />
      <path d={path} />
      <path d={`M${tip[0] - s * 110},${tip[1] - 80}L${tip[0]},${tip[1]}L${tip[0] - s * 110},${tip[1] + 80}`} />
      <circle cx={-w / 2 + 120} cy={turned ? d / 4 : 0} r={35} fill="#070604" />
    </g>
  );
}

function EmptyHint() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center p-6">
      <p className="max-w-sm rounded-float bg-paper/90 p-6 text-center text-sm shadow-lg">
        Noch kein Raum. Legen Sie mit <strong>„Raum hinzufügen“</strong> Ihren ersten Raum an. Die Maße können Sie danach eingeben oder an den Ecken ziehen.
      </p>
    </div>
  );
}
