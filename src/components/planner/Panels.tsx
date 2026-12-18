"use client";

import { DecalSection, DecorSection } from "./DecorSection";
import { FloorsSection } from "./FloorsSection";
import { PriceNote } from "./PriceNote";
import { RealRender } from "./RealRender";
import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";
import type { CatalogCategory, PlannerMaterial, RoomType } from "@/lib/data/types";
import { categoryLabels, roomLabels } from "@/content/catalog";
import { areaM2, formatMm, perimeter, rectRoom, walls } from "@/lib/planner/geometry";
import { fitOpening, OPENING_DEFAULT } from "@/lib/planner/rooms";
import type { Room } from "@/lib/planner/schema";
import { flattestCorner, longestWall, removeCorner, roomBox, setRoomPoints, shapePoints, SHAPES, splitWall, type ShapeId } from "@/lib/planner/shapes";
import { sceneCapture, useFloorPlan, usePlanner } from "@/lib/planner/store";
import { isBuilding, isStairs } from "@/lib/planner/floors";
import { isBathroom, mainRoom, offered, offeredPackages } from "@/lib/planner/offer";
import { priceLabel } from "@/lib/planner/price";
import { materialOf, tileNeeds, WASTE_NOTE } from "@/lib/planner/covering";
import { DoorSwingPicker } from "./DoorSwingPicker";
import { coveringsFor, LayingOptions, Swatches } from "./CoveringPicker";
import { FITTING_COLORS, FITTING_LABELS, LAMP_LABELS } from "@/lib/planner/start";
import { cn } from "@/lib/utils";
import { ProductThumb } from "@/components/products/ProductCard";

/* ───────── small form helpers ───────── */
export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border-b border-stone-200 px-5 py-5", className)}>
      <h2 className="text-sm font-semibold text-schiefer">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

const inputCls = "h-11 w-full rounded-lg border border-stone-300 bg-paper px-3 text-sm focus:border-ink";

/** Number input in a display unit (m or cm) that stores millimetres. Commits on blur/Enter. */
export function MmField({ label, value, onChange, unit = "m", min, max }: { label: string; value: number; onChange: (mm: number) => void; unit?: "m" | "cm"; min?: number; max?: number }) {
  const id = useId();
  const factor = unit === "m" ? 1000 : 10;
  const shown = (value / factor).toLocaleString("de-DE", {
    maximumFractionDigits: unit === "m" ? 2 : 0,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(",", "."));
    if (Number.isFinite(n)) {
      let mm = Math.round(n * factor);
      if (min !== undefined) mm = Math.max(min, mm);
      if (max !== undefined) mm = Math.min(max, mm);
      onChange(mm);
    }
    setDraft(null);
  };
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-bold">{label}</span>
      <span className="mt-1 flex items-center gap-2">
        <input id={id} inputMode="decimal" className={inputCls} value={draft ?? shown} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />
        <span className="w-6 text-xs text-schiefer">{unit}</span>
      </span>
    </label>
  );
}

export function SmallButton({ children, onClick, variant = "default", disabled }: { children: ReactNode; onClick: () => void; variant?: "default" | "primary" | "danger"; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold transition-colors disabled:opacity-40",
        variant === "primary" && "bg-ink text-paper hover:bg-ink-700",
        variant === "default" && "border border-stone-300 bg-paper hover:border-ink",
        variant === "danger" && "border border-red/30 text-red hover:bg-red-50",
      )}
    >
      {children}
    </button>
  );
}

const isRect = (r: Room) => r.points.length === 4 && walls(r).every((w) => Math.abs(Math.sin(w.angle * 2)) < 1e-6);

/** Room chips. With `bathrooms` only bathrooms and guest WCs: nothing else is furnished. */
function RoomPicker({ bathrooms = false }: { bathrooms?: boolean }) {
  const all = useFloorPlan().rooms;
  const rooms = bathrooms ? all.filter((r) => isBathroom(r.type)) : all;
  const selection = usePlanner((s) => s.selection);
  const select = usePlanner((s) => s.select);
  if (rooms.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {rooms.map((r) => (
        <button
          key={r.id}
          type="button"
          onClick={() => select({ kind: "room", id: r.id })}
          aria-pressed={selection?.kind === "room" && selection.id === r.id}
          className="min-h-11 rounded-full border border-stone-300 px-4 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
        >
          {r.name || roomLabels[r.type]}
        </button>
      ))}
    </div>
  );
}

function useCurrentRoom() {
  const plan = useFloorPlan();
  const selection = usePlanner((s) => s.selection);
  const viewRoom = usePlanner((s) => (s.view === "3d" ? s.viewRoom : null));
  const id = selection?.kind === "room" || selection?.kind === "wall" ? selection.id : viewRoom;
  return plan.rooms.find((r) => r.id === id) ?? mainRoom(plan.rooms)!;
}

/* ───────── Step 1: Grundriss ───────── */
export function PanelGrundriss() {
  const plan = useFloorPlan();
  const selection = usePlanner((s) => s.selection);
  const { addRoom, updateRoom, resizeRoom, deleteRoom, select } = usePlanner.getState();
  const [type, setType] = useState<RoomType>(plan.mode === "bad" ? "bad" : "wohnen");
  const [w, setW] = useState(3000);
  const [d, setD] = useState(2500);
  const room = selection?.kind === "room" ? plan.rooms.find((r) => r.id === selection.id) : undefined;
  const stairs = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id && isStairs(i.productSlug)) : undefined;
  const several = usePlanner((s) => s.plan!.mode === "wohnung" || s.plan!.floors.length > 1);

  const add = () => {
    addRoom({
      name: roomLabels[type],
      type,
      points: rectRoom(0, 0, w, d),
      height: 2500,
      floorMaterial: type === "bad" || type === "wc" ? "fliese-weiss-60" : "eiche-natur",
      wallMaterial: type === "bad" || type === "wc" ? "fliese-weiss-60" : "farbe-weiss",
    });
  };

  return (
    <>
      {stairs && <BuildingSection id={stairs.id} />}
      <Section title="Raum hinzufügen">
        <label className="block">
          <span className="text-xs font-bold">Raumtyp</span>
          <select className={cn(inputCls, "mt-1")} value={type} onChange={(e) => setType(e.target.value as RoomType)}>
            {Object.entries(roomLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <MmField label="Breite" value={w} onChange={setW} min={800} max={20000} />
          <MmField label="Länge" value={d} onChange={setD} min={800} max={20000} />
        </div>
        <SmallButton variant="primary" onClick={add}>
          + Raum hinzufügen
        </SmallButton>
        {plan.rooms.length > 0 && <p className="text-xs text-schiefer">Der neue Raum wird an den gewählten Raum angebaut. Ziehen Sie Räume aneinander: Sie rasten ein und teilen sich eine gemeinsame Wand.</p>}
      </Section>

      <Section title="Räume">
        {plan.rooms.length === 0 && <p className="text-sm text-schiefer">Noch keine Räume.</p>}
        <ul className="space-y-1">
          {plan.rooms.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => select({ kind: "room", id: r.id })}
                className={cn("flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm", room?.id === r.id ? "bg-ink text-paper" : "hover:bg-stone-100")}
              >
                <span className="font-bold">{r.name || roomLabels[r.type]}</span>
                <span className="opacity-70">{areaM2(r).toLocaleString("de-DE")} m²</span>
              </button>
            </li>
          ))}
        </ul>
      </Section>
      {several && <FloorsSection />}

      {room && (
        <Section title="Gewählter Raum">
          <label className="block">
            <span className="text-xs font-bold">Name</span>
            <input className={cn(inputCls, "mt-1")} value={room.name} maxLength={60} onChange={(e) => updateRoom(room.id, { name: e.target.value })} />
          </label>
          <label className="block">
            <span className="text-xs font-bold">Raumtyp</span>
            <select className={cn(inputCls, "mt-1")} value={room.type} onChange={(e) => updateRoom(room.id, { type: e.target.value as RoomType })}>
              {Object.entries(roomLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {isRect(room) && (
            <div className="grid grid-cols-2 gap-3">
              <MmField
                label="Breite"
                value={walls(room)[0].length}
                min={800}
                max={20000}
                onChange={(v) => resizeRoom(room.id, rectRoom(Math.min(...room.points.map((p) => p[0])), Math.min(...room.points.map((p) => p[1])), v, walls(room)[1].length))}
              />
              <MmField
                label="Länge"
                value={walls(room)[1].length}
                min={800}
                max={20000}
                onChange={(v) => resizeRoom(room.id, rectRoom(Math.min(...room.points.map((p) => p[0])), Math.min(...room.points.map((p) => p[1])), walls(room)[0].length, v))}
              />
            </div>
          )}
          <MmField label="Raumhöhe" unit="cm" value={room.height} min={2000} max={4500} onChange={(v) => updateRoom(room.id, { height: v })} />
          <p className="text-xs text-schiefer">
            Fläche {areaM2(room).toLocaleString("de-DE")} m², Umfang {formatMm(perimeter(room))}
          </p>
          <RoomShape room={room} />
          <SmallButton variant="danger" onClick={() => deleteRoom(room.id)}>
            Raum löschen
          </SmallButton>
        </Section>
      )}
    </>
  );
}

/** Selected stairs: part of the house, so turn and delete, but no price and no variants. */
function BuildingSection({ id }: { id: string }) {
  const it = useFloorPlan().items.find((i) => i.id === id);
  const product = usePlanner((s) => (it ? s.productMap.get(it.productSlug) : undefined));
  const { updateItem, deleteSelection } = usePlanner.getState();
  if (!it || !product) return null;
  return (
    <Section title={product.name} className="bg-stone-50">
      <p className="text-xs text-schiefer">
        {formatMm(product.width)} × {formatMm(product.depth)}. Der Pfeil zeigt nach oben. Ziehen Sie die Treppe an ihren Platz.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <MmField label="X" value={it.x} onChange={(v) => updateItem(id, { x: v })} />
        <MmField label="Y" value={it.y} onChange={(v) => updateItem(id, { y: v })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <SmallButton onClick={() => updateItem(id, { rotation: (it.rotation + 90) % 360 })}>Um 90° drehen</SmallButton>
        <SmallButton variant="danger" onClick={deleteSelection}>
          Löschen
        </SmallButton>
      </div>
    </Section>
  );
}

/* Room outline: recommended shapes + free number of corners */
function RoomShape({ room }: { room: Room }) {
  const { commit } = usePlanner.getState();
  const box = roomBox(room);
  const apply = (id: ShapeId) => commit((p) => setRoomPoints(p, room.id, shapePoints(id, box.x, box.y, Math.max(box.w, 1500), Math.max(box.d, 1500))));
  const [tip, setTip] = useState<string | null>(null);
  return (
    <div className="space-y-3 rounded-card border border-stone-200 p-3">
      <fieldset>
        <legend className="text-xs font-bold">Raumform</legend>
        <p className="mt-1 text-xs text-schiefer">Empfohlene Formen als Ausgangspunkt. Danach können Sie jede Ecke frei ziehen.</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {SHAPES.map((sh) => {
            const pts = shapePoints(sh.id, 0, 0, 100, 80);
            return (
              <button
                key={sh.id}
                type="button"
                onClick={() => apply(sh.id)}
                onMouseEnter={() => setTip(sh.tip)}
                onFocus={() => setTip(sh.tip)}
                onMouseLeave={() => setTip(null)}
                title={sh.tip}
                className="group flex flex-col items-center gap-1 rounded-lg border border-stone-300 px-1 py-2 text-xs font-bold transition-colors hover:border-ink"
              >
                <svg viewBox="-8 -8 116 116" className="h-10 w-full" aria-hidden>
                  <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="#dfe9ea" stroke="#070604" strokeWidth={6} strokeLinejoin="round" />
                </svg>
                {sh.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 min-h-8 text-xs text-schiefer" aria-live="polite">
          {tip ?? "Tür- und Fensterpositionen bleiben erhalten, solange sie auf die neue Wand passen."}
        </p>
      </fieldset>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold">
          Ecken: <span className="tabular-nums">{room.points.length}</span>
        </span>
        <div className="flex gap-2">
          <SmallButton disabled={room.points.length <= 3} onClick={() => commit((p) => removeCorner(p, room.id, flattestCorner(room)))}>
            − Ecke
          </SmallButton>
          <SmallButton disabled={room.points.length >= 64} onClick={() => commit((p) => splitWall(p, room.id, longestWall(room)))}>
            + Ecke
          </SmallButton>
        </div>
      </div>
      <p className="text-xs text-schiefer">Im Grundriss: rote Plus-Punkte auf den Wänden fügen eine Ecke ein (anklicken und ziehen), Doppelklick auf eine Ecke entfernt sie.</p>
    </div>
  );
}

/* ───────── Step 2: Ausbau (Türen, Fenster, Materialien) ───────── */
export function PanelAusbau() {
  const plan = useFloorPlan();
  const selection = usePlanner((s) => s.selection);
  const materials = usePlanner((s) => s.catalog.materials);
  const { addOpening, updateOpening, deleteSelection, updateRoom, setWallMaterial } = usePlanner.getState();
  const room = useCurrentRoom();
  const opening = selection?.kind === "opening" ? plan.openings.find((o) => o.id === selection.id) : undefined;
  const openingRoom = opening && plan.rooms.find((r) => r.id === opening.roomId);
  const openingWall = openingRoom && walls(openingRoom)[opening.wall];
  const wall = selection?.kind === "wall" ? walls(plan.rooms.find((r) => r.id === selection.id)!)[selection.wall] : undefined;
  const add = (kind: "door" | "window") => {
    const host = selection?.kind === "wall" && plan.rooms.find((r) => r.id === selection.id);
    if (!host || !wall) return;
    const size = OPENING_DEFAULT[kind];
    const width = Math.min(size.width, wall.length - 100);
    const offset = fitOpening(plan, host, wall, width, wall.length / 2);
    if (offset !== null) addOpening({ roomId: host.id, wall: wall.index, kind, ...size, width, offset });
  };

  return (
    <>
      <Section title="Türen & Fenster">
        {!wall && !opening && (
          <p className="text-sm text-schiefer">Klicken Sie auf eine Wand, um dort eine Tür oder ein Fenster einzusetzen, in 2D oder in 3D. Vorhandene Öffnungen können Sie entlang der Wand ziehen.</p>
        )}
        {wall && selection?.kind === "wall" && (
          <>
            <p className="text-sm">
              Wand {selection.wall + 1}, {formatMm(wall.length)}
            </p>
            <div className="flex flex-wrap gap-2">
              <SmallButton
                variant="primary"
                disabled={wall.length < 735}
                onClick={() => add("door")}
              >
                + Tür
              </SmallButton>
              <SmallButton
                variant="primary"
                disabled={wall.length < 500}
                onClick={() => add("window")}
              >
                + Fenster
              </SmallButton>
            </div>
          </>
        )}
        {opening && (
          <>
            <p className="text-sm font-bold">{opening.kind === "door" ? "Tür" : "Fenster"}</p>
            <div className="grid grid-cols-2 gap-3">
              <MmField label="Breite" unit="cm" value={opening.width} min={300} max={5000} onChange={(v) => updateOpening(opening.id, { width: v })} />
              <MmField label="Höhe" unit="cm" value={opening.height} min={300} max={3000} onChange={(v) => updateOpening(opening.id, { height: v })} />
              {opening.kind === "window" && <MmField label="Brüstung" unit="cm" value={opening.sill} min={0} max={2500} onChange={(v) => updateOpening(opening.id, { sill: v })} />}
              <MmField label="Abstand Ecke" unit="cm" value={opening.offset - opening.width / 2} min={0} onChange={(v) => updateOpening(opening.id, { offset: v + opening.width / 2 })} />
            </div>
            {opening.kind === "door" && openingRoom && openingWall && <DoorSwingPicker room={openingRoom} wall={openingWall} door={opening} />}
            <SmallButton variant="danger" onClick={deleteSelection}>
              Entfernen
            </SmallButton>
          </>
        )}
      </Section>

      {room && (
        <Section title={`Böden & Wände: ${room.name || roomLabels[room.type]}`}>
          <RoomPicker />
          <MaterialPicker
            label="Boden"
            value={room.floorMaterial}
            options={coveringsFor(materials, "floor", room.floorMaterial)}
            onChange={(id) => updateRoom(room.id, { floorMaterial: id })}
          />
          <MaterialPicker label="Wände" value={room.wallMaterial} options={coveringsFor(materials, "wall", room.wallMaterial)} onChange={(id) => setWallMaterial(room.id, id)} />
          <TileNeeds roomId={room.id} />
        </Section>
      )}
    </>
  );
}

function MaterialPicker({ label, value, options, onChange }: { label: string; value: string; options: PlannerMaterial[]; onChange: (ref: string) => void }) {
  return (
    <fieldset>
      <legend className="text-xs font-bold">
        {label}: <span className="font-normal">{materialOf(options, value)?.name ?? "–"}</span>
      </legend>
      <Swatches
        options={options}
        value={value}
        onPick={onChange}
        className="mt-2 grid grid-cols-6 gap-2"
        itemClassName="aspect-square rounded-lg border-2 border-transparent transition-transform hover:scale-110 aria-pressed:border-red"
      />
      <LayingOptions materials={options} value={value} onChange={onChange} className="mt-3" />
    </fieldset>
  );
}

/** How many tiles the room needs. */
function TileNeeds({ roomId }: { roomId: string }) {
  const plan = useFloorPlan();
  const materials = usePlanner((s) => s.catalog.materials);
  const needs = tileNeeds(plan, materials, roomId);
  if (!needs.length) return null;
  return (
    <div className="border-t border-stone-200 pt-3" data-tile-needs>
      <p className="text-xs font-bold">Fliesenbedarf in diesem Raum</p>
      <ul className="mt-1.5 space-y-1 text-xs">
        {needs.map((n) => (
          <li key={n.key} className="flex justify-between gap-3">
            <span>{n.name}</span>
            <span className="shrink-0 text-right tabular-nums">
              {n.m2.toLocaleString("de-DE", { maximumFractionDigits: 1 })} m²{n.pieces ? `, ca. ${n.pieces.toLocaleString("de-DE")} Stück` : ""}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-xs text-schiefer">{WASTE_NOTE}</p>
    </div>
  );
}

/* ───────── Step 3: Einrichten ───────── */
export function PanelEinrichten() {
  const plan = useFloorPlan();
  const selection = usePlanner((s) => s.selection);
  const catalog = usePlanner((s) => s.catalog);
  const productMap = usePlanner((s) => s.productMap);
  const { addItem, updateItem, duplicateItem, deleteSelection, furnish } = usePlanner.getState();
  const room = useCurrentRoom();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CatalogCategory | "">("");
  const [onlyRoom, setOnlyRoom] = useState(true);
  const item = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id) : undefined;
  const product = item && productMap.get(item.productSlug);

  const decal = selection?.kind === "decal" ? plan.decals.find((d) => d.id === selection.id) : undefined;

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return catalog.products.filter(
      (p) => offered(p) && (!onlyRoom || !room || p.roomTypes.includes(room.type)) && (!cat || p.category === cat) && (!s || `${p.name} ${p.categoryLabel} ${p.brand} ${p.variants[0]?.label ?? ""}`.toLowerCase().includes(s)),
    );
  }, [catalog.products, q, cat, onlyRoom, room]);
  /** Categories with at least one product for the current filters, with counts, for the chips. */
  const counts = useMemo(() => {
    const s = q.trim().toLowerCase();
    const m = new Map<CatalogCategory, number>();
    for (const p of catalog.products) {
      if (!offered(p) || (onlyRoom && room && !p.roomTypes.includes(room.type))) continue;
      if (s && !`${p.name} ${p.categoryLabel} ${p.brand}`.toLowerCase().includes(s)) continue;
      m.set(p.category, (m.get(p.category) ?? 0) + 1);
    }
    return m;
  }, [catalog.products, q, onlyRoom, room]);
  // only bathrooms are furnished: with another room selected the box still furnishes the bathroom
  const bath = room && isBathroom(room.type) ? room : plan.rooms.find((r) => isBathroom(r.type));
  const packages = bath ? offeredPackages(catalog.stylePackages, bath.type) : [];

  return (
    <>
      {decal && <DecalSection key={decal.id} decal={decal} />}
      {item && isBuilding(item.productSlug) && <BuildingSection id={item.id} />}
      {item && product && !isBuilding(item.productSlug) && (
        <Section title="Gewähltes Objekt" className="bg-stone-50">
          <div className="flex gap-3">
            <span className="block size-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white">
              <ProductThumb product={product} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold">{product.name}</span>
              <span className="block text-xs text-schiefer">
                {product.variants.find((v) => v.id === item.variant)?.label ?? product.variants[0]?.label}
                {product.approxDimensions ? ", Richtmaße " : ", "}
                {product.width} × {product.depth} × {product.height} mm
              </span>
            </span>
          </div>
          {product.variants.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Ausführung">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => updateItem(item.id, { variant: v.id })}
                  aria-pressed={item.variant === v.id}
                  title={v.label}
                  className="size-11 rounded-full border-2 border-stone-300 aria-pressed:border-red"
                  style={{ background: v.color }}
                >
                  <span className="sr-only">{v.label}</span>
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <MmField label="X" value={item.x} onChange={(v) => updateItem(item.id, { x: v })} />
            <MmField label="Y" value={item.y} onChange={(v) => updateItem(item.id, { y: v })} />
            <label className="block">
              <span className="text-xs font-bold">Drehung</span>
              <input
                type="number"
                step={15}
                className={cn(inputCls, "mt-1")}
                value={Math.round(item.rotation)}
                onChange={(e) =>
                  updateItem(item.id, {
                    rotation: ((Number(e.target.value) % 360) + 360) % 360,
                  })
                }
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => updateItem(item.id, { rotation: (item.rotation + 90) % 360 })}>↻ 90°</SmallButton>
            <SmallButton onClick={() => duplicateItem(item.id)}>Duplizieren</SmallButton>
            <SmallButton variant="danger" onClick={deleteSelection}>
              Löschen
            </SmallButton>
          </div>
          <p className="text-sm">
            {priceLabel(product)}
            {!product.placeholder && (
              <Link href={`/produkte/${product.slug}`} target="_blank" className="ml-3 inline-block py-2 font-semibold text-wasser underline">
                Produktdetails
              </Link>
            )}
          </p>
        </Section>
      )}

      {bath && packages.length > 0 && (
        <Section title={plan.rooms.length > 1 ? `${bath.name || roomLabels[bath.type]} automatisch einrichten` : "Automatisch einrichten"}>
          <RoomPicker bathrooms />
          <p className="text-xs text-schiefer">Wählen Sie einen Stil. Wir stellen passende Produkte an sinnvolle Stellen. Vorhandene Objekte im Raum werden ersetzt.</p>
          <div className="grid grid-cols-2 gap-2">
            {packages.map((p) => (
              <SmallButton key={p.id} onClick={() => furnish(bath.id, p.id)}>
                {p.name}
              </SmallButton>
            ))}
          </div>
        </Section>
      )}

      {room && (room.type === "bad" || room.type === "wc") && (
        <Section title="Armaturen">
          <FittingPicker />
          <p className="text-xs text-schiefer">Gilt für die Armaturen an Waschtisch, Dusche und Badewanne. Einzeln gesetzte Armaturen behalten ihre eigene Oberfläche.</p>
        </Section>
      )}

      {room && <DecorSection room={room} />}

      <Section title="Katalog">
        <input type="search" placeholder="Produkt oder Marke suchen" aria-label="Produkt oder Marke suchen" className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kategorie">
          {[["", "Alle", [...counts.values()].reduce((a, b) => a + b, 0)] as const, ...(Object.keys(categoryLabels) as CatalogCategory[]).filter((k) => counts.has(k)).map((k) => [k, categoryLabels[k], counts.get(k)!] as const)].map(([k, label, n]) => (
            <button
              key={k || "alle"}
              type="button"
              onClick={() => setCat(k as CatalogCategory | "")}
              aria-pressed={cat === k}
              className="rounded-full border border-stone-300 px-3 text-xs max-lg:min-h-11 lg:min-h-8 font-semibold transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {label} <span className="opacity-60">{n}</span>
            </button>
          ))}
        </div>
        <label className="flex min-h-11 items-center gap-2 text-xs font-bold">
          <input type="checkbox" checked={onlyRoom} onChange={(e) => setOnlyRoom(e.target.checked)} className="size-4 accent-[#cb241e]" />
          Nur Produkte für diesen Raum
        </label>
        <ul className="grid grid-cols-2 gap-3">
          {list.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("application/x-axtner-product", p.slug)}
                onClick={() => addItem(p.slug)}
                className="group w-full rounded-card border border-stone-200 p-2 text-left transition-colors hover:border-ink"
              >
                <span className="block aspect-square overflow-hidden rounded-lg bg-white">
                  <ProductThumb product={p} />
                </span>
                <span className="mt-2 line-clamp-2 block text-xs font-bold">{p.name}</span>
                <span className="block text-xs text-schiefer">{p.placeholder ? priceLabel(p) : `${p.brand}, ${p.price > 0 ? priceLabel(p) : "auf Anfrage"}`}</span>
              </button>
            </li>
          ))}
        </ul>
        {list.length === 0 && <p className="text-sm text-schiefer">Keine Produkte gefunden.</p>}
        <p className="text-xs text-schiefer">Ein Klick stellt das Produkt an einen freien Platz im Raum. Am Computer können Sie es auch in den Grundriss ziehen.</p>
      </Section>
    </>
  );
}

function FittingPicker() {
  const value = usePlanner((s) => s.plan!.fittings);
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Oberfläche der Armaturen">
      {(Object.keys(FITTING_LABELS) as (keyof typeof FITTING_LABELS)[]).map((f) => (
        <button key={f} type="button" aria-pressed={value === f} onClick={() => usePlanner.getState().commit((p) => ({ ...p, fittings: f }))} className="flex min-h-11 items-center gap-2 rounded-lg border border-stone-300 px-3 text-xs font-bold hover:border-ink aria-pressed:border-ink aria-pressed:bg-stone-100">
          <span className="size-5 rounded-full border border-stone-300" style={{ background: FITTING_COLORS[f] }} aria-hidden />
          {FITTING_LABELS[f]}
        </button>
      ))}
    </div>
  );
}

/* ───────── Step 4: Ansehen ───────── */
export function PanelAnsehen() {
  const plan = useFloorPlan();
  const camera = usePlanner((s) => s.camera);
  const view = usePlanner((s) => s.view);
  const { setCamera, commit, setSnapshot, setView } = usePlanner.getState();
  const [flash, setFlash] = useState(false);

  const snap = () => {
    const url = sceneCapture.current?.();
    if (!url) return;
    setSnapshot(url);
    setFlash(true);
    setTimeout(() => setFlash(false), 600);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${plan.name || "Planung"}.jpg`;
    a.click();
  };

  return (
    <>
      <Section title="Ansicht">
        {view === "2d" && (
          <SmallButton variant="primary" onClick={() => setView("3d")}>
            3D-Ansicht öffnen
          </SmallButton>
        )}
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Kameramodus">
          {(
            [
              ["orbit", "Augenhöhe"],
              ["dollhouse", "Modell"],
              ["walk", "Begehen"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={camera === k}
              onClick={() => setCamera(k)}
              className="h-11 rounded-lg border border-stone-300 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {l}
            </button>
          ))}
        </div>
        {camera === "walk" && (
          <p className="text-xs text-schiefer">
            <span className="pointer-coarse:hidden">Mit W A S D oder den Pfeiltasten gehen, mit gedrückter Maus umsehen, Umschalt geht schneller. </span>
            <span className="hidden pointer-coarse:inline">Mit dem Kreis unten links gehen, mit dem Finger auf dem Bild umsehen. </span>
            Wände und Möbel halten Sie auf, Türen zwischen zwei Räumen öffnen sich.
          </p>
        )}
        {camera !== "walk" && <p className="hidden text-xs text-schiefer pointer-coarse:block">Ein Finger dreht die Ansicht, zwei Finger verschieben und zoomen.</p>}
        {camera !== "walk" && <p className="text-xs text-schiefer pointer-coarse:hidden">Linke Maustaste dreht die Ansicht, rechte Maustaste (oder Umschalt + Ziehen) verschiebt sie über den ganzen Plan, das Mausrad zoomt zum Mauszeiger. W A S D bewegt, Q und E drehen. Wände vor der Kamera werden ausgeblendet.</p>}
      </Section>
      <Section title="Licht">
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Lichtstimmung">
          {(
            [
              ["tag", "Tageslicht"],
              ["abend", "Abendlicht"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={plan.lighting === k}
              onClick={() => commit((p) => ({ ...p, lighting: k }))}
              className="h-11 rounded-lg border border-stone-300 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Lichtfarbe der Lampen">
          {(Object.keys(LAMP_LABELS) as (keyof typeof LAMP_LABELS)[]).map((k) => (
            <button key={k} type="button" aria-pressed={plan.lampTone === k} onClick={() => commit((p) => ({ ...p, lampTone: k }))} className="h-11 rounded-lg border border-stone-300 text-xs font-bold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">
              {LAMP_LABELS[k]}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Kosten bis jetzt">
        <PriceNote />
      </Section>
      <Section title="Fotorealistisches Bild">
        <RealRender />
      </Section>
      <Section title="Bild speichern">
        <SmallButton onClick={snap} disabled={view !== "3d"}>
          {flash ? "✓ Gespeichert" : "Schnappschuss aufnehmen"}
        </SmallButton>
        <p className="text-xs text-schiefer">Das Bild wird heruntergeladen und in Ihr PDF übernommen.</p>
      </Section>
    </>
  );
}
