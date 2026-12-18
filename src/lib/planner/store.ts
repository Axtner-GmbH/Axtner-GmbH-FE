"use client";

import { nanoid } from "nanoid";
import { create } from "zustand";
import type { PlannerMaterial, Product, StylePackage } from "@/lib/data/types";
import { decalName, fitDecal, suggestDecal } from "./decals";
import { FLOOR_NAMES, floorView, isBuilding, MAX_FLOORS, mergeFloor, STAIRS, WELLS } from "./floors";
import { autoFurnish } from "./furnish";
import { pointInPolygon, roomAt, snap, type Pt } from "./geometry";
import { mainRoom } from "./offer";
import { placeNewRoom, resizeRoom } from "./rooms";
import { findFreeSpot, keepDecals, placeItem } from "./shapes";
import { MAX_IMAGES, type Decal, type Opening, type Plan, type PlanItem, type Room } from "./schema";
import { START_MATERIALS } from "@/content/start-materials";

export type Step = "grundriss" | "ausbau" | "einrichten" | "ansehen" | "kontakt";
export type Selection = { kind: "room" | "item" | "opening" | "decal"; id: string } | { kind: "wall"; id: string; wall: number } | null;
export type Catalog = { products: Product[]; materials: PlannerMaterial[]; stylePackages: StylePackage[] };

type State = {
  /** The whole plan with all storeys; editors and views use `useFloorPlan()` */
  plan: Plan | null;
  /** Storey shown and edited */
  level: number;
  past: Plan[];
  future: Plan[];
  selection: Selection;
  step: Step;
  view: "2d" | "3d";
  camera: "orbit" | "dollhouse" | "walk";
  catalog: Catalog;
  productMap: Map<string, Product>;
  /** Set when a plan was saved/shared */
  shareCode: string | null;
  snapshot: string | null;
  /** Photorealistic AI image of the last snapshot (data URL), kept for the PDF */
  render: string | null;
  /** 3D: a door/window waiting for a click on a wall; `moveId` = an existing one changes its place */
  placing: { kind: Opening["kind"]; moveId?: string } | null;
  /** 3D: room the camera looks at */
  viewRoom: string | null;
  /** 3D: guided presentation (camera travels, tools hidden) */
  presenting: boolean;
  /** 3D: counts up when the camera should return to the best picture (after furnishing a room) */
  reframe: number;
};

type Actions = {
  setCatalog: (c: Catalog) => void;
  load: (plan: Plan, opts?: { step?: Step }) => void;
  close: () => void;
  /** One change = one undo step. The recipe gets the current storey as a plan of its own. */
  commit: (recipe: (p: Plan) => Plan) => void;
  /** Start of a drag: one history entry for the whole gesture */
  beginGesture: () => void;
  setLevel: (level: number) => void;
  addFloor: () => void;
  /** Removes the top storey with everything on it */
  removeTopFloor: () => void;
  live: (recipe: (p: Plan) => Plan) => void;
  undo: () => void;
  redo: () => void;
  select: (s: Selection) => void;
  setStep: (s: Step) => void;
  setView: (v: "2d" | "3d") => void;
  setCamera: (c: "orbit" | "dollhouse" | "walk") => void;
  setShareCode: (c: string | null) => void;
  setSnapshot: (s: string | null) => void;
  setRender: (s: string | null) => void;
  setPlacing: (p: State["placing"]) => void;
  setViewRoom: (id: string | null) => void;
  setPresenting: (on: boolean) => void;
  /** New size: neighbours move along, so shared walls stay shared */
  resizeRoom: (id: string, points: Pt[]) => void;
  /** Covering for one wall, or for all walls of the room */
  setWallMaterial: (roomId: string, material: string, wall?: number) => void;
  /** Replace an object by another product in the same place */
  swapItem: (id: string, productSlug: string) => void;

  addRoom: (room: Omit<Room, "id">) => string;
  updateRoom: (id: string, patch: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  addOpening: (o: Omit<Opening, "id">) => void;
  updateOpening: (id: string, patch: Partial<Opening>) => void;
  addItem: (productSlug: string, at?: Pt, variant?: string) => void;
  updateItem: (id: string, patch: Partial<PlanItem>) => void;
  duplicateItem: (id: string) => void;
  addDecal: (decal: Pick<Decal, "source" | "color" | "width" | "height">, roomId: string, wall?: number) => void;
  /** Stores an own picture and hangs it up; returns a message when the plan already holds too many */
  addOwnPicture: (data: string, ratio: number, roomId: string, wall?: number) => string | null;
  updateDecal: (id: string, patch: Partial<Decal>) => void;
  duplicateDecal: (id: string) => void;
  deleteSelection: () => void;
  furnish: (roomId: string, packageId: string) => void;
};

const HISTORY = 100;

/** Set by the 3D scene: returns a JPEG data URL of the current view (snapshots, PDF); `hideOwn` leaves out the visitor's own pictures. */
export const sceneCapture: { current: ((opts?: { hideOwn?: boolean }) => string) | null } = { current: null };
export const newId = () => nanoid(8);

const view = (s: Pick<State, "plan" | "level">) => (s.plan ? floorView(s.plan, s.level) : null);
/** Level after undo/redo: the storey may not exist any more. */
const keepLevel = (plan: Plan, level: number) => Math.min(level, plan.floors.length - 1);

export const usePlanner = create<State & Actions>()((set, get) => ({
  plan: null,
  level: 0,
  past: [],
  future: [],
  selection: null,
  step: "grundriss",
  view: "2d",
  camera: "orbit",
  catalog: { products: [], materials: [], stylePackages: [] },
  productMap: new Map(),
  shareCode: null,
  snapshot: null,
  render: null,
  placing: null,
  viewRoom: null,
  presenting: false,
  reframe: 0,

  setCatalog: (c) => {
    // tiles of the homepage's small bathroom that the catalogue does not offer: only for links from there
    const materials = [...c.materials, ...START_MATERIALS.filter((m) => !c.materials.some((x) => x.id === m.id)).map((m) => ({ ...m, hidden: true }))];
    set({ catalog: { ...c, materials }, productMap: new Map([...c.products, ...STAIRS, ...WELLS].map((p) => [p.slug, p])) });
  },
  load: (plan, opts) => set({ plan, level: 0, camera: "orbit", past: [], future: [], selection: null, step: opts?.step ?? (plan.rooms.length ? "einrichten" : "grundriss"), view: "2d", shareCode: null, snapshot: null, render: null, placing: null, viewRoom: null, presenting: false }),
  close: () => set({ plan: null, past: [], future: [], selection: null }),

  commit: (recipe) => {
    const { plan, past, level } = get();
    if (!plan) return;
    const before = floorView(plan, level);
    const next = recipe(before);
    if (next === before) return;
    set({ plan: mergeFloor(plan, level, next), past: [...past.slice(-HISTORY + 1), plan], future: [] });
  },
  beginGesture: () => {
    const { plan, past } = get();
    if (plan) set({ past: [...past.slice(-HISTORY + 1), plan], future: [] });
  },
  live: (recipe) => {
    const { plan, level } = get();
    if (plan) set({ plan: mergeFloor(plan, level, recipe(floorView(plan, level))) });
  },
  undo: () => {
    const { plan, past, future, level } = get();
    if (!plan || !past.length) return;
    const back = past[past.length - 1];
    set({ plan: back, level: keepLevel(back, level), past: past.slice(0, -1), future: [plan, ...future], selection: null });
  },
  redo: () => {
    const { plan, past, future, level } = get();
    if (!plan || !future.length) return;
    set({ plan: future[0], level: keepLevel(future[0], level), past: [...past, plan], future: future.slice(1), selection: null });
  },
  setLevel: (level) => {
    if (level !== get().level) set({ level, selection: null, placing: null, viewRoom: null });
  },
  addFloor: () => {
    const { plan, past } = get();
    if (!plan || plan.floors.length >= MAX_FLOORS) return;
    const next = { ...plan, floors: [...plan.floors, FLOOR_NAMES[plan.floors.length]] };
    set({ plan: next, past: [...past.slice(-HISTORY + 1), plan], future: [], level: next.floors.length - 1, selection: null, placing: null, viewRoom: null, view: "2d", step: "grundriss" });
  },
  removeTopFloor: () => {
    const { plan, past, level } = get();
    if (!plan || plan.floors.length < 2) return;
    const top = plan.floors.length - 1;
    const none = { rooms: [], openings: [], items: [], decals: [] };
    const next = { ...mergeFloor(plan, top, { ...floorView(plan, top), ...none }), floors: plan.floors.slice(0, -1) };
    set({ plan: next, past: [...past.slice(-HISTORY + 1), plan], future: [], level: Math.min(level, top - 1), selection: null, placing: null, viewRoom: null });
  },
  select: (selection) => set({ selection }),
  setStep: (step) => set({ step, view: step === "ansehen" ? "3d" : get().view, selection: null, placing: null, presenting: false }),
  setView: (view) => set({ view, placing: null, presenting: false }),
  setCamera: (camera) => set({ camera }),
  setShareCode: (shareCode) => set({ shareCode }),
  setSnapshot: (snapshot) => set({ snapshot }),
  setRender: (render) => set({ render }),
  setPlacing: (placing) => set(placing && !placing.moveId ? { placing, selection: null } : { placing }),
  setViewRoom: (viewRoom) => {
    if (get().viewRoom !== viewRoom) set({ viewRoom });
  },
  setPresenting: (presenting) => set({ presenting, placing: null, selection: null }),
  resizeRoom: (id, points) => get().commit((p) => keepDecals(resizeRoom(p, id, points), id)),
  setWallMaterial: (roomId, material, wall) =>
    get().commit((p) => ({
      ...p,
      rooms: p.rooms.map((r) => (r.id !== roomId ? r : wall === undefined ? { ...r, wallMaterial: material, wallMaterials: undefined } : { ...r, wallMaterials: { ...r.wallMaterials, [wall]: material } })),
    })),
  swapItem: (id, productSlug) => {
    const { productMap } = get();
    const plan = view(get());
    const it = plan?.items.find((x) => x.id === id);
    const product = productMap.get(productSlug);
    if (!plan || !it || !product) return;
    // a deeper or shallower product stays with its back against the wall
    const spot = placeItem(plan, product, it.x, it.y, it.rotation);
    get().updateItem(id, { productSlug, variant: product.variants[0]?.id, ...spot });
  },

  addRoom: (room) => {
    const id = newId();
    const sel = get().selection;
    const host = sel && (sel.kind === "room" || sel.kind === "wall") ? sel.id : undefined;
    get().commit((p) => ({ ...p, rooms: [...p.rooms, { ...room, id, points: placeNewRoom(p, room.points as Pt[], host) }] }));
    set({ selection: { kind: "room", id } });
    return id;
  },
  updateRoom: (id, patch) => get().commit((p) => {
    const next = { ...p, rooms: p.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) };
    return patch.height === undefined ? next : keepDecals(next, id);
  }),
  deleteRoom: (id) => {
    const room = view(get())?.rooms.find((r) => r.id === id);
    get().commit((p) => ({
      ...p,
      rooms: p.rooms.filter((r) => r.id !== id),
      openings: p.openings.filter((o) => o.roomId !== id),
      items: room ? p.items.filter((it) => roomAt({ ...p, rooms: [room] }, [it.x, it.y]) === undefined) : p.items,
    }));
    set({ selection: null });
  },
  addOpening: (o) => {
    const id = newId();
    // a picture where the new door or window goes moves aside
    get().commit((p) => keepDecals({ ...p, openings: [...p.openings, { ...o, id }] }, o.roomId));
    set({ selection: { kind: "opening", id } });
  },
  updateOpening: (id, patch) => get().commit((p) => {
    const next = { ...p, openings: p.openings.map((o) => (o.id === id ? { ...o, ...patch } : o)) };
    return keepDecals(next, next.openings.find((o) => o.id === id)?.roomId ?? "");
  }),

  addItem: (productSlug, at, variant) => {
    const { productMap, selection } = get();
    const plan = view(get());
    if (!plan) return;
    const product = productMap.get(productSlug);
    if (!product) return;
    let spot: { x: number; y: number; rotation: number };
    if (at) {
      // dropped at a point: wall products still snap to the nearest wall
      spot = placeItem(plan, product, snap(at[0], 10), snap(at[1], 10), 0);
    } else {
      // from the catalogue: the selected room (or the room of the selected item), else the bathroom; a free spot, never on top of another item
      const selItem = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id) : undefined;
      const room =
        (selection && (selection.kind === "room" || selection.kind === "wall") && plan.rooms.find((r) => r.id === selection.id)) ||
        (selItem && plan.rooms.find((r) => pointInPolygon([selItem.x, selItem.y], r.points as Pt[]))) ||
        mainRoom(plan.rooms);
      spot = room ? findFreeSpot(plan, room, product, productMap) : { x: 1000, y: 1000, rotation: 0 };
    }
    const id = newId();
    get().commit((p) => ({ ...p, items: [...p.items, { id, productSlug, variant: variant ?? product.variants[0]?.id, ...spot }] }));
    set({ selection: { kind: "item", id } });
  },
  updateItem: (id, patch) => get().commit((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })),
  duplicateItem: (id) => {
    const plan = view(get());
    const it = plan?.items.find((x) => x.id === id);
    const product = it && get().productMap.get(it.productSlug);
    const room = it && plan?.rooms.find((r) => pointInPolygon([it.x, it.y], r.points as Pt[]));
    if (!plan || !it) return;
    const spot = room && product ? findFreeSpot(plan, room, product, get().productMap) : { x: it.x + 200, y: it.y + 200, rotation: it.rotation };
    const copy = { ...it, id: newId(), ...spot };
    get().commit((p) => ({ ...p, items: [...p.items, copy] }));
    set({ selection: { kind: "item", id: copy.id } });
  },
  addDecal: (decal, roomId, wall) => {
    const plan = view(get());
    const room = plan?.rooms.find((r) => r.id === roomId);
    if (!plan || !room) return;
    const id = newId();
    const place = suggestDecal(plan, room, decal, get().productMap, wall);
    get().commit((p) => ({ ...p, decals: [...p.decals, { ...decal, id, roomId, rotation: 0, ...place }] }));
    set({ selection: { kind: "decal", id } });
  },
  addOwnPicture: (data, ratio, roomId, wall) => {
    const { plan, level, past } = get();
    const here = view(get());
    const room = here?.rooms.find((r) => r.id === roomId);
    if (!plan || !here || !room) return "Bitte legen Sie zuerst einen Raum an.";
    const known = Object.entries(plan.images).find(([, d]) => d === data)?.[0];
    if (!known && Object.keys(plan.images).length >= MAX_IMAGES) return `Eine Planung fasst ${MAX_IMAGES} eigene Bilder. Löschen Sie zuerst eines davon.`;
    const key = known ?? newId();
    const id = newId();
    const width = Math.round(ratio >= 1 ? 800 : 800 * ratio);
    const size = { width: Math.max(80, width), height: Math.max(80, Math.round(ratio >= 1 ? 800 / ratio : 800)) };
    const decal: Decal = { id, roomId, source: `bild:${key}`, rotation: 0, ...suggestDecal(here, room, size, get().productMap, wall) };
    set({
      plan: mergeFloor({ ...plan, images: { ...plan.images, [key]: data } }, level, { ...here, images: { ...plan.images, [key]: data }, decals: [...here.decals, decal] }),
      past: [...past.slice(-HISTORY + 1), plan],
      future: [],
      selection: { kind: "decal", id },
    });
    return null;
  },
  updateDecal: (id, patch) =>
    get().commit((p) => ({
      ...p,
      decals: p.decals.map((d) => {
        const room = d.id === id ? p.rooms.find((r) => r.id === d.roomId) : undefined;
        return room ? fitDecal(p, room, { ...d, ...patch }) : d;
      }),
    })),
  duplicateDecal: (id) => {
    const d = view(get())?.decals.find((x) => x.id === id);
    if (d) get().addDecal({ source: d.source, color: d.color, width: d.width, height: d.height }, d.roomId, d.wall);
  },
  deleteSelection: () => {
    const s = get().selection;
    if (!s) return;
    if (s.kind === "item") get().commit((p) => ({ ...p, items: p.items.filter((i) => i.id !== s.id) }));
    if (s.kind === "decal") get().commit((p) => ({ ...p, decals: p.decals.filter((d) => d.id !== s.id) }));
    if (s.kind === "opening") get().commit((p) => ({ ...p, openings: p.openings.filter((o) => o.id !== s.id) }));
    if (s.kind === "room") return get().deleteRoom(s.id);
    set({ selection: null });
  },
  furnish: (roomId, packageId) => {
    const { catalog, productMap } = get();
    const plan = view(get());
    const room = plan?.rooms.find((r) => r.id === roomId);
    const pkg = catalog.stylePackages.find((s) => s.id === packageId);
    if (!plan || !room || !pkg) return;
    // stairs belong to the building and stay
    const others = plan.items.filter((it) => isBuilding(it.productSlug) || roomAt({ ...plan, rooms: [room] }, [it.x, it.y]) === undefined);
    const placed = autoFurnish(plan, room, pkg, productMap, newId);
    get().commit((p) => ({
      ...p,
      items: [...others, ...placed],
      rooms: p.rooms.map((r) => (r.id === roomId ? { ...r, floorMaterial: pkg.floorMaterial, wallMaterial: pkg.wallMaterial, wallMaterials: undefined } : r)),
    }));
    set((s) => ({ viewRoom: roomId, reframe: s.reframe + 1, selection: null }));
  },
}));

/** The storey being edited, as a plan of its own. */
export const useFloorPlan = () => usePlanner(view)!;
export const currentFloorPlan = () => view(usePlanner.getState());

/** Wall decoration in words, for the PDF and the enquiry. */
export function decorationText(plan: Plan): string | null {
  if (!plan.decals.length) return null;
  const n = new Map<string, number>();
  for (const d of plan.decals) n.set(decalName(d), (n.get(decalName(d)) ?? 0) + 1);
  return [...n].map(([name, k]) => (k > 1 ? `${k} × ${name}` : name)).join(", ");
}
