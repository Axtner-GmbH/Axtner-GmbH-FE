"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { usePlanner } from "@/lib/planner/store";
import { centroid, formatMm, inwardNormal, nearestWall, planBounds, pointInPolygon, snap, walls, WALL_THICKNESS, areaM2, type Pt } from "@/lib/planner/geometry";
import { rotationFacing } from "@/lib/planner/furnish";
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
  const plan = usePlanner((s) => s.plan)!;
  const step = usePlanner((s) => s.step);
  const selection = usePlanner((s) => s.selection);
  const productMap = usePlanner((s) => s.productMap);
  const { select, beginGesture, live, commit } = usePlanner.getState();

  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ x: -500, y: -500, w: 6000, h: 4000 });
  const drag = useRef<Drag | null>(null);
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
    const b = planBounds(plan);
    const pad = 900;
    const w = b.maxX - b.minX + pad * 2;
    const h = b.maxY - b.minY + pad * 2;
    const aspect = el.clientWidth / Math.max(1, el.clientHeight);
    const vw = Math.max(w, h * aspect);
    const vh = vw / aspect;
    setView({ x: b.minX - pad - (vw - w) / 2, y: b.minY - pad - (vh - h) / 2, w: vw, h: vh });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.id, plan.rooms.length]);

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
        return { x: px - (px - v.x) * k, y: py - (py - v.y) * k, w, h: v.h * k };
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [toPlan]);

  const zoom = (f: number) => setView((v) => ({ x: v.x + (v.w * (1 - f)) / 2, y: v.y + (v.h * (1 - f)) / 2, w: v.w * f, h: v.h * f }));

  const k = view.w / Math.max(1, pxWidth); // mm per px

  /* ───────── pointer handling ───────── */
  const onDown = (e: RPointerEvent, d: Drag, sel?: Parameters<typeof select>[0]) => {
    e.stopPropagation();
    if (sel !== undefined) select(sel);
    if (d.kind !== "pan") beginGesture();
    drag.current = d;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    svgRef.current?.setPointerCapture(e.pointerId);
  };

  const snapVertex = (p: Pt, roomId: string): Pt => {
    // snap to other rooms' corners within 150 mm, else to the grid
    for (const r of plan.rooms) {
      if (r.id === roomId) continue;
      for (const q of r.points) if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 150) return [q[0], q[1]];
    }
    return [snap(p[0]), snap(p[1])];
  };

  const onMove = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toPlan(e);
    if (d.kind === "pan") {
      const svg = svgRef.current!;
      const scale = d.view.w / svg.clientWidth;
      // use client delta (plan coords move with the view)
      const dx = (e.clientX - d.start[0]) * scale;
      const dy = (e.clientY - d.start[1]) * scale;
      setView({ ...d.view, x: d.view.x - dx, y: d.view.y - dy });
    } else if (d.kind === "vertex") {
      const q = snapVertex(p, d.roomId);
      live((pl) => ({ ...pl, rooms: pl.rooms.map((r) => (r.id === d.roomId ? { ...r, points: r.points.map((pt, i) => (i === d.index ? q : pt)) } : r)) }));
      setHint(`Ecke: ${formatMm(q[0])} / ${formatMm(q[1])}`);
    } else if (d.kind === "room") {
      const dx = snap(p[0] - d.start[0]);
      const dy = snap(p[1] - d.start[1]);
      const ids = new Set(d.items.map((i) => i.id));
      live((pl) => ({
        ...pl,
        rooms: pl.rooms.map((r) => (r.id === d.roomId ? { ...r, points: d.orig.points.map(([x, y]) => [x + dx, y + dy] as Pt) } : r)),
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
      let x = snap(p[0] - d.offset[0], 10);
      let y = snap(p[1] - d.offset[1], 10);
      let rotation = it.rotation;
      // Wall snapping for wall/corner mounted products: back against the nearest wall, facing into the room
      if (product.mount === "wall" || product.mount === "corner") {
        const room = plan.rooms.find((r) => pointInPolygon([x, y], r.points as Pt[]));
        const near = room && nearestWall(room, [x, y]);
        if (room && near && near.dist < product.depth / 2 + 250) {
          const n = inwardNormal(room, near.wall);
          const along = Math.max(product.width / 2, Math.min(near.wall.length - product.width / 2, near.along));
          x = Math.round(near.wall.a[0] + Math.cos(near.wall.angle) * along + n[0] * (product.depth / 2 + 5));
          y = Math.round(near.wall.a[1] + Math.sin(near.wall.angle) * along + n[1] * (product.depth / 2 + 5));
          rotation = Math.round(rotationFacing(n));
        }
      }
      live((pl) => ({ ...pl, items: pl.items.map((i) => (i.id === d.id ? { ...i, x, y, rotation } : i)) }));
      setHint(`${product.name}: ${formatMm(x)} / ${formatMm(y)}`);
    } else if (d.kind === "rotate") {
      const it = plan.items.find((x) => x.id === d.id);
      if (!it) return;
      let deg = (Math.atan2(p[1] - it.y, p[0] - it.x) * 180) / Math.PI + 90;
      if (!e.altKey) deg = Math.round(deg / 15) * 15;
      deg = ((deg % 360) + 360) % 360;
      live((pl) => ({ ...pl, items: pl.items.map((i) => (i.id === d.id ? { ...i, rotation: deg } : i)) }));
      setHint(`Drehung: ${Math.round(deg)}°`);
    } else if (d.kind === "opening") {
      const room = plan.rooms.find((r) => r.id === d.roomId);
      const w = room && walls(room)[d.wall];
      const o = plan.openings.find((x) => x.id === d.id);
      if (!w || !o) return;
      const along = (p[0] - w.a[0]) * Math.cos(w.angle) + (p[1] - w.a[1]) * Math.sin(w.angle);
      const offset = Math.max(o.width / 2 + 50, Math.min(w.length - o.width / 2 - 50, snap(along, 10)));
      live((pl) => ({ ...pl, openings: pl.openings.map((x) => (x.id === d.id ? { ...x, offset } : x)) }));
      setHint(`Abstand zur Ecke: ${formatMm(offset - o.width / 2)}`);
    }
  };

  const onUp = () => {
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
      const moves: Record<string, Pt> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[e.key]) {
        e.preventDefault();
        s.updateItem(it.id, { x: it.x + moves[e.key][0], y: it.y + moves[e.key][1] });
      } else if (e.key.toLowerCase() === "r") {
        s.updateItem(it.id, { rotation: (it.rotation + (e.shiftKey ? 345 : 15)) % 360 });
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        s.duplicateItem(it.id);
      }
    } else if (e.key === "Escape") {
      select(null);
    }
  };

  /* ───────── wall double-click: insert a corner ───────── */
  const insertCorner = (room: Room, wallIndex: number, p: Pt) => {
    const q: Pt = [snap(p[0]), snap(p[1])];
    commit((pl) => ({
      ...pl,
      rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, points: [...r.points.slice(0, wallIndex + 1), q, ...r.points.slice(wallIndex + 1)] } : r)),
      // openings on later walls shift by one index
      openings: pl.openings.map((o) => (o.roomId === room.id && o.wall > wallIndex ? { ...o, wall: o.wall + 1 } : o)),
    }));
  };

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

        {/* Rooms */}
        {plan.rooms.map((room) => {
          const selected = selection?.kind === "room" && selection.id === room.id;
          const c = centroid(room.points as Pt[]);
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
                    onDown(e, { kind: "room", roomId: room.id, start: p, orig: room, items: inRoom }, { kind: "room", id: room.id });
                  } else if (!editItems) {
                    e.stopPropagation();
                    select({ kind: "room", id: room.id });
                  }
                }}
              />
              <text x={c[0]} y={c[1] - fs * 0.3} textAnchor="middle" fontSize={fs * 1.1} fontWeight={700} fill="#070604" pointerEvents="none">
                {room.name || roomLabels[room.type]}
              </text>
              <text x={c[0]} y={c[1] + fs * 1.1} textAnchor="middle" fontSize={fs} fill="#6b6a6a" pointerEvents="none">
                {areaM2(room).toLocaleString("de-DE")} m²
              </text>
            </g>
          );
        })}

        {/* Walls + dimensions */}
        {plan.rooms.map((room) =>
          walls(room).map((w) => {
            const n = inwardNormal(room, w);
            const mid: Pt = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2];
            const wallSelected = selection?.kind === "wall" && selection.id === room.id && selection.wall === w.index;
            let angle = (w.angle * 180) / Math.PI;
            if (angle > 90 || angle < -90) angle += 180;
            return (
              <g key={`${room.id}-w${w.index}`}>
                <line
                  x1={w.a[0]}
                  y1={w.a[1]}
                  x2={w.b[0]}
                  y2={w.b[1]}
                  stroke={wallSelected ? "#cb241e" : "#070604"}
                  strokeWidth={WALL_THICKNESS}
                  strokeLinecap="square"
                  className={editOpenings || editRooms ? "cursor-pointer" : ""}
                  onPointerDown={(e) => {
                    if (editOpenings) {
                      e.stopPropagation();
                      select({ kind: "wall", id: room.id, wall: w.index });
                    }
                  }}
                  onDoubleClick={(e) => editRooms && insertCorner(room, w.index, toPlan(e))}
                />
                <text
                  x={mid[0] - n[0] * (WALL_THICKNESS + fs * 1.2)}
                  y={mid[1] - n[1] * (WALL_THICKNESS + fs * 1.2)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={fs}
                  fill="#070604"
                  transform={`rotate(${angle} ${mid[0] - n[0] * (WALL_THICKNESS + fs * 1.2)} ${mid[1] - n[1] * (WALL_THICKNESS + fs * 1.2)})`}
                  pointerEvents="none"
                >
                  {formatMm(w.length)}
                </text>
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
          const a: Pt = [w.a[0] + dx * (o.offset - o.width / 2), w.a[1] + dy * (o.offset - o.width / 2)];
          const b: Pt = [w.a[0] + dx * (o.offset + o.width / 2), w.a[1] + dy * (o.offset + o.width / 2)];
          const selected = selection?.kind === "opening" && selection.id === o.id;
          const stroke = selected ? "#cb241e" : "#070604";
          return (
            <g
              key={o.id}
              className={editOpenings ? "cursor-ew-resize" : ""}
              onPointerDown={(e) => editOpenings && onDown(e, { kind: "opening", id: o.id, roomId: room.id, wall: o.wall }, { kind: "opening", id: o.id })}
            >
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#f7f6f3" strokeWidth={WALL_THICKNESS + 4} />
              {o.kind === "window" ? (
                <>
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={stroke} strokeWidth={2 * k} />
                  <line x1={a[0] + n[0] * 40} y1={a[1] + n[1] * 40} x2={b[0] + n[0] * 40} y2={b[1] + n[1] * 40} stroke={stroke} strokeWidth={2 * k} />
                  <line x1={a[0] - n[0] * 40} y1={a[1] - n[1] * 40} x2={b[0] - n[0] * 40} y2={b[1] - n[1] * 40} stroke={stroke} strokeWidth={2 * k} />
                </>
              ) : (
                <path
                  d={`M${a[0]},${a[1]} L${a[0] + n[0] * o.width},${a[1] + n[1] * o.width} A${o.width},${o.width} 0 0 ${n[0] * dy - n[1] * dx > 0 ? 1 : 0} ${b[0]},${b[1]}`}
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
          return (
            <g key={it.id} transform={`translate(${it.x} ${it.y}) rotate(${it.rotation})`} opacity={editItems ? 1 : 0.55}>
              {ceiling ? (
                <circle r={Math.max(p.width / 2, 60)} fill="#fff7e6" stroke={selected ? "#cb241e" : "#b9a37b"} strokeWidth={(selected ? 3 : 1.5) * k} strokeDasharray={`${6 * k} ${4 * k}`} />
              ) : (
                <rect x={-p.width / 2} y={-p.depth / 2} width={p.width} height={p.depth} rx={Math.min(40, p.depth / 6)} fill={color} stroke={selected ? "#cb241e" : "#070604"} strokeOpacity={selected ? 1 : 0.5} strokeWidth={(selected ? 3 : 1.5) * k} />
              )}
              {/* front marker */}
              {!ceiling && <line x1={-p.width / 4} y1={p.depth / 2 - 4 * k} x2={p.width / 4} y2={p.depth / 2 - 4 * k} stroke="#070604" strokeOpacity=".35" strokeWidth={2 * k} />}
              <rect
                x={-Math.max(p.width, 200) / 2}
                y={-Math.max(p.depth, 200) / 2}
                width={Math.max(p.width, 200)}
                height={Math.max(p.depth, 200)}
                fill="transparent"
                className={editItems ? "cursor-grab active:cursor-grabbing" : ""}
                onPointerDown={(e) => {
                  if (!editItems) return;
                  const q = toPlan(e);
                  onDown(e, { kind: "item", id: it.id, offset: [q[0] - it.x, q[1] - it.y] }, { kind: "item", id: it.id });
                }}
              >
                <title>{p.name}</title>
              </rect>
              {selected && editItems && (
                <g onPointerDown={(e) => onDown(e, { kind: "rotate", id: it.id })} className="cursor-alias">
                  <line x1={0} y1={-p.depth / 2} x2={0} y2={-p.depth / 2 - 28 * k} stroke="#cb241e" strokeWidth={2 * k} />
                  <circle cy={-p.depth / 2 - 34 * k} r={7 * k} fill="#cb241e" />
                </g>
              )}
            </g>
          );
        })}

        {/* Vertex handles */}
        {editRooms &&
          selection?.kind === "room" &&
          plan.rooms
            .filter((r) => r.id === selection.id)
            .flatMap((room) =>
              room.points.map((pt, i) => (
                <circle
                  key={`${room.id}-v${i}`}
                  cx={pt[0]}
                  cy={pt[1]}
                  r={8 * k}
                  fill="#fff"
                  stroke="#cb241e"
                  strokeWidth={3 * k}
                  className="cursor-move"
                  onPointerDown={(e) => onDown(e, { kind: "vertex", roomId: room.id, index: i })}
                  onDoubleClick={() =>
                    room.points.length > 3 &&
                    commit((pl) => ({
                      ...pl,
                      rooms: pl.rooms.map((r) => (r.id === room.id ? { ...r, points: r.points.filter((_, j) => j !== i) } : r)),
                      openings: pl.openings.filter((o) => !(o.roomId === room.id && (o.wall === i || o.wall === (i - 1 + room.points.length) % room.points.length))),
                    }))
                  }
                />
              )),
            )}
      </svg>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 flex flex-col overflow-hidden rounded-card bg-paper shadow-lg">
        <button type="button" onClick={() => zoom(0.8)} className="grid size-11 place-items-center text-xl font-bold hover:bg-stone-100" aria-label="Vergrößern">
          +
        </button>
        <button type="button" onClick={() => zoom(1.25)} className="grid size-11 place-items-center border-t border-stone-200 text-xl font-bold hover:bg-stone-100" aria-label="Verkleinern">
          −
        </button>
        <button type="button" onClick={fit} className="grid size-11 place-items-center border-t border-stone-200 text-xs font-bold hover:bg-stone-100" aria-label="Grundriss einpassen">
          ⤢
        </button>
      </div>
      <p className="pointer-events-none absolute bottom-4 left-4 rounded-lg bg-ink/80 px-3 py-1.5 text-xs font-semibold text-paper empty:hidden" aria-live="polite">
        {hint}
      </p>
      {plan.rooms.length === 0 && <EmptyHint />}
    </div>
  );
}

function EmptyHint() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center p-6">
      <p className="max-w-sm rounded-float bg-paper/90 p-6 text-center text-sm shadow-lg">
        Noch kein Raum. Legen Sie links mit <strong>„Raum hinzufügen“</strong> Ihren ersten Raum an – Maße können Sie danach direkt eingeben oder an den Ecken ziehen.
      </p>
    </div>
  );
}

