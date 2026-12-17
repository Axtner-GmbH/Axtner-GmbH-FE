"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ProductThumb } from "@/components/products/ProductCard";
import { roomLabels } from "@/content/catalog";
import type { PlannerMaterial } from "@/lib/data/types";
import { walls } from "@/lib/planner/geometry";
import { fitOpening, wallMaterialOf } from "@/lib/planner/rooms";
import { useFloorPlan, usePlanner } from "@/lib/planner/store";
import { coveringLabel } from "@/lib/planner/price";
import { decalName, motifOf } from "@/lib/planner/decals";
import { isBuilding } from "@/lib/planner/floors";
import { useMediaQuery } from "@/lib/motion/hooks";
import { StickerColors } from "../DecorSection";
import { Joystick } from "./Joystick";
import { wakeScene } from "./shared";
import { cn } from "@/lib/utils";

const btn = "inline-flex h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm font-bold transition-colors hover:bg-stone-100 aria-pressed:bg-ink aria-pressed:text-paper";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
const DOOR = "M5 17.5V2.5h10v15M3 17.5h14M12 10h.5";
const WINDOW = "M3 3h14v14H3zM10 3v14M3 10h14";

/** Tools over the 3D view: what you click on can be changed right there. */
export function SceneTools() {
  const plan = useFloorPlan();
  const selection = usePlanner((s) => s.selection);
  const placing = usePlanner((s) => s.placing);
  const presenting = usePlanner((s) => s.presenting);
  const walking = usePlanner((s) => s.camera === "walk");
  const touch = useMediaQuery("(any-pointer: coarse)");
  if (presenting) return <Presentation />;
  return (
    <>
      <ViewBar />
      {walking && touch && !selection && !placing && <Joystick wake={() => wakeScene.current?.()} />}
      <div className={cn(walking && touch && !selection && !placing && "hidden")}>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
        <div className="pointer-events-auto max-w-full rounded-card bg-paper p-1.5 shadow-lg" key={selection ? `${selection.kind}-${selection.id}` : "none"}>
          {placing ? (
            <PlacingBar />
          ) : selection?.kind === "item" ? (
            <ItemBar id={selection.id} />
          ) : selection?.kind === "decal" ? (
            <DecalBar id={selection.id} />
          ) : selection?.kind === "opening" ? (
            <OpeningBar id={selection.id} />
          ) : selection && plan.rooms.some((r) => r.id === selection.id) ? (
            <SurfaceBar roomId={selection.id} wall={selection.kind === "wall" ? selection.wall : undefined} />
          ) : (
            <StartBar />
          )}
        </div>
      </div>
      </div>
    </>
  );
}

function ViewBar() {
  const plan = useFloorPlan();
  const camera = usePlanner((s) => s.camera);
  const viewRoom = usePlanner((s) => s.viewRoom);
  const level = usePlanner((s) => s.level);
  const { setCamera, commit, setPresenting, setViewRoom, setLevel } = usePlanner.getState();
  const evening = plan.lighting === "abend";
  const here = plan.rooms.find((r) => r.id === viewRoom) ?? plan.rooms[0];
  return (
    <div className="pointer-events-none absolute left-2 top-2 z-10 flex max-w-[calc(100%-4.5rem)] flex-wrap gap-2 *:pointer-events-auto lg:left-3 lg:top-3 lg:max-w-[calc(100%-12rem)]">
      <div className="flex rounded-card bg-paper shadow-lg lg:p-1" role="group" aria-label="Ansicht wählen">
        {(
          [
            ["orbit", "Augenhöhe"],
            ["dollhouse", "Modell"],
            ["walk", "Begehen"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" className={cn(btn, "max-lg:px-2.5")} aria-pressed={camera === k} onClick={() => setCamera(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex rounded-card bg-paper shadow-lg lg:p-1">
        <button type="button" className={cn(btn, "px-0")} aria-pressed={evening} aria-label="Abendlicht" title={evening ? "Tageslicht" : "Abendlicht"} onClick={() => commit((p) => ({ ...p, lighting: evening ? "tag" : "abend" }))}>
          <Icon d="M16.5 12A7 7 0 0 1 8 3.5 7 7 0 1 0 16.5 12z" />
        </button>
        <button
          type="button"
          className={cn(btn, "gap-1.5 max-lg:px-0")}
          aria-label="Präsentieren"
          title="Präsentieren"
          onClick={() => {
            setCamera("orbit");
            setPresenting(true);
          }}
        >
          <Icon d="M6 4l10 6-10 6z" />
          <span className="max-lg:hidden">Präsentieren</span>
        </button>
      </div>
      {plan.floors.length > 1 && (
        <label className="flex rounded-card bg-paper shadow-lg lg:p-1">
          <span className="sr-only">Stockwerk ansehen</span>
          <select className="h-11 rounded-lg bg-transparent px-2 text-sm font-bold" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
            {plan.floors.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      {camera === "walk" && plan.rooms.length > 1 && here && (
        <p className="flex h-11 items-center rounded-card bg-paper px-3.5 text-sm font-bold shadow-lg lg:h-[3.25rem]" aria-live="polite">
          <span className="sr-only">Sie sind hier: </span>
          {here.name || roomLabels[here.type]}
        </p>
      )}
      {camera === "orbit" && plan.rooms.length > 1 && (
        <label className="flex rounded-card bg-paper shadow-lg lg:p-1">
          <span className="sr-only">Raum ansehen</span>
          <select className="h-11 rounded-lg bg-transparent px-2 text-sm font-bold" value={viewRoom ?? plan.rooms[0].id} onChange={(e) => setViewRoom(e.target.value)}>
            {plan.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name || roomLabels[r.type]}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

function StartBar() {
  const setPlacing = usePlanner((s) => s.setPlacing);
  const walking = usePlanner((s) => s.camera === "walk");
  return (
    <div className="flex flex-wrap items-center justify-center gap-1">
      <button type="button" className={cn(btn, "gap-1.5")} onClick={() => setPlacing({ kind: "door" })}>
        <Icon d={DOOR} />
        Tür setzen
      </button>
      <button type="button" className={cn(btn, "gap-1.5")} onClick={() => setPlacing({ kind: "window" })}>
        <Icon d={WINDOW} />
        Fenster setzen
      </button>
      <p className="hidden px-3 text-xs text-schiefer md:block">
        {walking
          ? "Mit W A S D oder den Pfeiltasten gehen, mit gedrückter Maus umsehen."
          : "Wand, Boden oder Objekt anklicken und direkt ändern. Ziehen dreht die Ansicht, das Mausrad zoomt."}
      </p>
    </div>
  );
}

function PlacingBar() {
  const placing = usePlanner((s) => s.placing)!;
  const name = placing.kind === "door" ? "die Tür" : "das Fenster";
  return (
    <div className="flex items-center gap-2 pl-3">
      <p className="text-sm" role="status">
        Klicken Sie auf die Wand, an der <strong>{name}</strong> sitzen soll. Ansicht drehen zeigt die anderen Wände.
      </p>
      <button type="button" className={btn} onClick={() => usePlanner.getState().setPlacing(null)}>
        Abbrechen
      </button>
    </div>
  );
}

/* ───────── wall and floor ───────── */
function Swatches({ options, value, onPick }: { options: PlannerMaterial[]; value: string; onPick: (id: string) => void }) {
  return (
    <div className="flex max-w-full gap-1.5 overflow-x-auto p-1.5">
      {options.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => onPick(m.id)}
          aria-pressed={m.id === value}
          aria-label={m.name}
          title={`${m.name}, ${coveringLabel(m)}`}
          className="size-12 shrink-0 rounded-lg border border-stone-300 outline-2 outline-offset-2 outline-transparent aria-pressed:outline-red"
          style={{ background: m.image ? `center / cover url(${m.image}) ${m.color}` : m.accent ? `linear-gradient(135deg, ${m.color} 60%, ${m.accent})` : m.color }}
        />
      ))}
    </div>
  );
}

function Head({ title, detail, children }: { title: string; detail?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <p className="mr-auto px-2 text-sm">
        <strong>{title}</strong>
        {detail && <span className="ml-2 text-schiefer">{detail}</span>}
      </p>
      {children}
      <button type="button" className={cn(btn, "px-0")} aria-label="Auswahl schließen" onClick={() => usePlanner.getState().select(null)}>
        <Icon d="M5 5l10 10M15 5L5 15" />
      </button>
    </div>
  );
}

function SurfaceBar({ roomId, wall }: { roomId: string; wall?: number }) {
  const plan = useFloorPlan();
  const materials = usePlanner((s) => s.catalog.materials);
  const { updateRoom, setWallMaterial, setPlacing } = usePlanner.getState();
  const room = plan.rooms.find((r) => r.id === roomId)!;
  const [all, setAll] = useState(() => !room.wallMaterials);
  const isWall = wall !== undefined;
  const value = isWall ? wallMaterialOf(room, wall) : room.floorMaterial;
  const options = materials.filter((m) => (isWall ? m.type !== "wood" : m.type !== "paint" && m.type !== "wallpaper"));
  return (
    <div className="w-[44rem] max-w-full">
      <Head title={isWall ? `Wand ${wall + 1}` : "Boden"} detail={materials.find((m) => m.id === value)?.name}>
        {isWall && (
          <>
            <div className="flex rounded-lg border border-stone-300" role="group" aria-label="Belag gilt für">
              <button type="button" className={btn} aria-pressed={all} onClick={() => setAll(true)}>
                Alle Wände
              </button>
              <button type="button" className={btn} aria-pressed={!all} onClick={() => setAll(false)}>
                Nur diese
              </button>
            </div>
            <button type="button" className={cn(btn, "px-0")} aria-label="Tür setzen" title="Tür setzen" onClick={() => setPlacing({ kind: "door" })}>
              <Icon d={DOOR} />
            </button>
            <button type="button" className={cn(btn, "px-0")} aria-label="Fenster setzen" title="Fenster setzen" onClick={() => setPlacing({ kind: "window" })}>
              <Icon d={WINDOW} />
            </button>
          </>
        )}
      </Head>
      <Swatches options={options} value={value} onPick={(id) => (isWall ? setWallMaterial(roomId, id, all ? undefined : wall) : updateRoom(roomId, { floorMaterial: id }))} />
    </div>
  );
}

/* ───────── door and window ───────── */
function Stepper({ label, value, step, min, max, onChange }: { label: string; value: number; step: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center rounded-lg border border-stone-300" role="group" aria-label={label}>
      <button type="button" className={cn(btn, "px-0")} disabled={value <= min} aria-label={`${label} verkleinern`} onClick={() => onChange(Math.max(min, value - step))}>
        −
      </button>
      <span className="px-1 text-center text-xs">
        {label} <strong className="tabular-nums">{Math.round(value / 10)} cm</strong>
      </span>
      <button type="button" className={cn(btn, "px-0")} disabled={value >= max} aria-label={`${label} vergrößern`} onClick={() => onChange(Math.min(max, value + step))}>
        +
      </button>
    </div>
  );
}

function OpeningBar({ id }: { id: string }) {
  const plan = useFloorPlan();
  const { updateOpening, deleteSelection, setPlacing } = usePlanner.getState();
  const o = plan.openings.find((x) => x.id === id);
  const room = o && plan.rooms.find((r) => r.id === o.roomId);
  const w = room && o && walls(room)[o.wall];
  if (!o || !room || !w) return <StartBar />;
  const isDoor = o.kind === "door";
  const resize = (width: number) => {
    const offset = fitOpening(plan, room, w, width, o.offset, o.id);
    if (offset !== null) updateOpening(id, { width, offset });
  };
  return (
    <div className="max-w-full">
      <Head title={isDoor ? "Tür" : "Fenster"} detail="Entlang der Wand ziehen" />
      <div className="flex flex-wrap items-center gap-1.5 p-1.5">
        <Stepper label="Breite" value={o.width} step={isDoor ? 125 : 100} min={isDoor ? 635 : 400} max={Math.min(3000, w.length - 100)} onChange={resize} />
        <Stepper label="Höhe" value={o.height} step={100} min={isDoor ? 1900 : 300} max={room.height - o.sill - 50} onChange={(height) => updateOpening(id, { height })} />
        {!isDoor && <Stepper label="Brüstung" value={o.sill} step={100} min={0} max={room.height - o.height - 50} onChange={(sill) => updateOpening(id, { sill })} />}
        <button type="button" className={btn} onClick={() => setPlacing({ kind: o.kind, moveId: o.id })}>
          Andere Wand
        </button>
        <button type="button" className={cn(btn, "text-red hover:bg-red-50")} onClick={deleteSelection}>
          Löschen
        </button>
      </div>
    </div>
  );
}

/* ───────── picture or sticker ───────── */
function DecalBar({ id }: { id: string }) {
  const plan = useFloorPlan();
  const { updateDecal, duplicateDecal, deleteSelection } = usePlanner.getState();
  const d = plan.decals.find((x) => x.id === id);
  if (!d) return <StartBar />;
  const scale = (k: number) => updateDecal(id, { width: Math.max(80, Math.min(5000, Math.round(d.width * k))), height: Math.max(80, Math.min(4500, Math.round(d.height * k))) });
  const tilt = (by: number) => updateDecal(id, { rotation: ((d.rotation + by + 540) % 360) - 180 });
  return (
    <div className="max-w-full" role="toolbar" aria-label={`${decalName(d)} bearbeiten`}>
      <Head title={decalName(d)} detail={`${Math.round(d.width / 10)} × ${Math.round(d.height / 10)} cm`} />
      <div className="flex flex-wrap items-center gap-1 p-1">
        {motifOf(d.source)?.color && <StickerColors value={d.color} onPick={(color) => updateDecal(id, { color })} />}
        <button type="button" className={btn} onClick={() => scale(1 / 1.15)} aria-label="Kleiner">
          <Icon d="M4 10h12" />
        </button>
        <button type="button" className={btn} onClick={() => scale(1.15)} aria-label="Größer">
          <Icon d="M4 10h12M10 4v12" />
        </button>
        <button type="button" className={btn} onClick={() => tilt(-5)} aria-label="Nach links neigen" title="Links neigen (Umschalt+R)">
          ↺
        </button>
        <button type="button" className={btn} onClick={() => tilt(5)} aria-label="Nach rechts neigen" title="Rechts neigen (R)">
          ↻
        </button>
        <button type="button" className={btn} onClick={() => duplicateDecal(id)}>
          Duplizieren
        </button>
        <button type="button" className={cn(btn, "text-red hover:bg-red-50")} onClick={deleteSelection} title="Löschen (Entf)">
          Löschen
        </button>
      </div>
    </div>
  );
}

/* ───────── product ───────── */
function ItemBar({ id }: { id: string }) {
  const plan = useFloorPlan();
  const productMap = usePlanner((s) => s.productMap);
  const products = usePlanner((s) => s.catalog.products);
  const { updateItem, duplicateItem, deleteSelection, swapItem } = usePlanner.getState();
  const [swap, setSwap] = useState(false);
  const item = plan.items.find((i) => i.id === id);
  const product = item && productMap.get(item.productSlug);
  if (!item || !product) return <StartBar />;
  const rot = (d: number) => updateItem(id, { rotation: (((item.rotation + d) % 360) + 360) % 360 });
  const similar = isBuilding(item.productSlug) ? [] : products.filter((p) => !p.hidden && p.category === product.category);
  return (
    <div className="w-[44rem] max-w-full" role="toolbar" aria-label={`${product.name} bearbeiten`}>
      <Head title={product.name} detail={`${Math.round(product.width / 10)} × ${Math.round(product.depth / 10)} cm`} />
      <div className="flex flex-wrap items-center gap-1 p-1">
        {similar.length > 1 && (
          <button type="button" className={cn(btn, "border border-stone-300")} aria-pressed={swap} onClick={() => setSwap(!swap)}>
            Austauschen
          </button>
        )}
        {product.variants.length > 1 && (
          <span className="flex gap-1.5 px-2" role="group" aria-label="Ausführung">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-label={v.label}
                title={v.label}
                aria-pressed={item.variant === v.id}
                onClick={() => updateItem(id, { variant: v.id })}
                className="size-9 rounded-full border border-stone-300 outline-2 pointer-coarse:size-11 outline-offset-2 outline-transparent aria-pressed:outline-red"
                style={{ background: v.color }}
              />
            ))}
          </span>
        )}
        <span className="ml-auto flex flex-wrap">
          <button type="button" className={btn} onClick={() => rot(-15)} title="Links drehen (Umschalt+R)" aria-label="15 Grad nach links drehen">
            ↺
          </button>
          <button type="button" className={btn} onClick={() => rot(15)} title="Rechts drehen (R)" aria-label="15 Grad nach rechts drehen">
            ↻
          </button>
          <button type="button" className={btn} onClick={() => rot(90)} aria-label="Um 90 Grad drehen">
            90°
          </button>
          {!isBuilding(item.productSlug) && (
            <button type="button" className={btn} onClick={() => duplicateItem(id)} title="Duplizieren (Strg+D)">
              Duplizieren
            </button>
          )}
          <button type="button" className={cn(btn, "text-red hover:bg-red-50")} onClick={deleteSelection} title="Löschen (Entf)">
            Löschen
          </button>
        </span>
      </div>
      {swap && (
        <ul className="flex gap-2 overflow-x-auto p-1.5">
          {similar.map((p) => (
            <li key={p.slug} className="w-24 shrink-0">
              <button type="button" onClick={() => swapItem(id, p.slug)} aria-pressed={p.slug === product.slug} className="w-full rounded-lg border border-stone-200 p-1 text-left hover:border-ink aria-pressed:border-red">
                <span className="block aspect-square overflow-hidden rounded bg-white">
                  <ProductThumb product={p} sizes="96px" />
                </span>
                <span className="mt-1 line-clamp-2 block h-9 text-xs font-bold leading-[1.125rem]">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────── presentation ───────── */
function Presentation() {
  const plan = useFloorPlan();
  const viewRoom = usePlanner((s) => s.viewRoom);
  const setPresenting = usePlanner((s) => s.setPresenting);
  const room = plan.rooms.find((r) => r.id === viewRoom) ?? plan.rooms[0];
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-planner-stage]");
    void root?.requestFullscreen?.().catch(() => {});
    const key = (e: KeyboardEvent) => e.key === "Escape" && setPresenting(false);
    const full = () => !document.fullscreenElement && setPresenting(false);
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", full);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", full);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, [setPresenting]);
  return (
    <>
      <div className="pointer-events-none absolute bottom-6 left-6 rounded-card bg-paper/90 px-5 py-3 shadow-lg" aria-live="polite">
        <p className="text-lg font-bold">{room ? room.name || roomLabels[room.type] : plan.name}</p>
        <p className="text-sm text-schiefer">{plan.name}, geplant mit Axtner</p>
      </div>
      <button type="button" autoFocus onClick={() => setPresenting(false)} className="absolute right-6 top-6 h-11 rounded-lg bg-paper/90 px-4 text-sm font-bold shadow-lg">
        Präsentation beenden
      </button>
    </>
  );
}
