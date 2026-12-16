"use client";

import { nanoid } from "nanoid";
import { create } from "zustand";
import type { PlannerMaterial, Product, StylePackage } from "@/lib/data/types";
import { autoFurnish } from "./furnish";
import { pointInPolygon, roomAt, snap, type Pt } from "./geometry";
import { placeNewRoom, resizeRoom, wallMaterialOf } from "./rooms";
import { findFreeSpot, placeItem } from "./shapes";
import type { Opening, Plan, PlanItem, Room } from "./schema";

export type Step = "grundriss" | "ausbau" | "einrichten" | "ansehen" | "kontakt";
export type Selection = { kind: "room" | "item" | "opening"; id: string } | { kind: "wall"; id: string; wall: number } | null;
export type Catalog = { products: Product[]; materials: PlannerMaterial[]; stylePackages: StylePackage[] };

type State = {
  plan: Plan | null;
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
  commit: (recipe: (p: Plan) => Plan) => void;
  /** Start of a drag: one history entry for the whole gesture */
  beginGesture: () => void;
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
  deleteSelection: () => void;
  furnish: (roomId: string, packageId: string) => void;
};

const HISTORY = 100;

/** Set by the 3D scene: returns a PNG data URL of the current view (snapshots, PDF). */
export const sceneCapture: { current: (() => string) | null } = { current: null };
export const newId = () => nanoid(8);

export const usePlanner = create<State & Actions>()((set, get) => ({
  plan: null,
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

  setCatalog: (c) => set({ catalog: c, productMap: new Map(c.products.map((p) => [p.slug, p])) }),
  load: (plan, opts) => set({ plan, past: [], future: [], selection: null, step: opts?.step ?? (plan.rooms.length ? "einrichten" : "grundriss"), view: "2d", shareCode: null, snapshot: null, render: null, placing: null, viewRoom: null, presenting: false }),
  close: () => set({ plan: null, past: [], future: [], selection: null }),

  commit: (recipe) => {
    const { plan, past } = get();
    if (!plan) return;
    const next = recipe(plan);
    if (next === plan) return;
    set({ plan: next, past: [...past.slice(-HISTORY + 1), plan], future: [] });
  },
  beginGesture: () => {
    const { plan, past } = get();
    if (plan) set({ past: [...past.slice(-HISTORY + 1), plan], future: [] });
  },
  live: (recipe) => {
    const { plan } = get();
    if (plan) set({ plan: recipe(plan) });
  },
  undo: () => {
    const { plan, past, future } = get();
    if (!plan || !past.length) return;
    set({ plan: past[past.length - 1], past: past.slice(0, -1), future: [plan, ...future], selection: null });
  },
  redo: () => {
    const { plan, past, future } = get();
    if (!plan || !future.length) return;
    set({ plan: future[0], past: [...past, plan], future: future.slice(1), selection: null });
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
  resizeRoom: (id, points) => get().commit((p) => resizeRoom(p, id, points)),
  setWallMaterial: (roomId, material, wall) =>
    get().commit((p) => ({
      ...p,
      rooms: p.rooms.map((r) => (r.id !== roomId ? r : wall === undefined ? { ...r, wallMaterial: material, wallMaterials: undefined } : { ...r, wallMaterials: { ...r.wallMaterials, [wall]: material } })),
    })),
  swapItem: (id, productSlug) => {
    const { plan, productMap } = get();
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
  updateRoom: (id, patch) => get().commit((p) => ({ ...p, rooms: p.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
  deleteRoom: (id) => {
    const room = get().plan?.rooms.find((r) => r.id === id);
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
    get().commit((p) => ({ ...p, openings: [...p.openings, { ...o, id }] }));
    set({ selection: { kind: "opening", id } });
  },
  updateOpening: (id, patch) => get().commit((p) => ({ ...p, openings: p.openings.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),

  addItem: (productSlug, at, variant) => {
    const { plan, productMap, selection } = get();
    if (!plan) return;
    const product = productMap.get(productSlug);
    if (!product) return;
    let spot: { x: number; y: number; rotation: number };
    if (at) {
      // dropped at a point: wall products still snap to the nearest wall
      spot = placeItem(plan, product, snap(at[0], 10), snap(at[1], 10), 0);
    } else {
      // from the catalogue: the selected room (or the room of the selected item), else the first room; a free spot, never on top of another item
      const selItem = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id) : undefined;
      const room =
        (selection && (selection.kind === "room" || selection.kind === "wall") && plan.rooms.find((r) => r.id === selection.id)) ||
        (selItem && plan.rooms.find((r) => pointInPolygon([selItem.x, selItem.y], r.points as Pt[]))) ||
        plan.rooms[0];
      spot = room ? findFreeSpot(plan, room, product, productMap) : { x: 1000, y: 1000, rotation: 0 };
    }
    const id = newId();
    get().commit((p) => ({ ...p, items: [...p.items, { id, productSlug, variant: variant ?? product.variants[0]?.id, ...spot }] }));
    set({ selection: { kind: "item", id } });
  },
  updateItem: (id, patch) => get().commit((p) => ({ ...p, items: p.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) })),
  duplicateItem: (id) => {
    const it = get().plan?.items.find((x) => x.id === id);
    if (!it) return;
    const copy = { ...it, id: newId(), x: it.x + 200, y: it.y + 200 };
    get().commit((p) => ({ ...p, items: [...p.items, copy] }));
    set({ selection: { kind: "item", id: copy.id } });
  },
  deleteSelection: () => {
    const s = get().selection;
    if (!s) return;
    if (s.kind === "item") get().commit((p) => ({ ...p, items: p.items.filter((i) => i.id !== s.id) }));
    if (s.kind === "opening") get().commit((p) => ({ ...p, openings: p.openings.filter((o) => o.id !== s.id) }));
    if (s.kind === "room") return get().deleteRoom(s.id);
    set({ selection: null });
  },
  furnish: (roomId, packageId) => {
    const { plan, catalog, productMap } = get();
    const room = plan?.rooms.find((r) => r.id === roomId);
    const pkg = catalog.stylePackages.find((s) => s.id === packageId);
    if (!plan || !room || !pkg) return;
    const others = plan.items.filter((it) => roomAt({ ...plan, rooms: [room] }, [it.x, it.y]) === undefined);
    const placed = autoFurnish(plan, room, pkg, productMap, newId);
    get().commit((p) => ({
      ...p,
      items: [...others, ...placed],
      rooms: p.rooms.map((r) => (r.id === roomId ? { ...r, floorMaterial: pkg.floorMaterial, wallMaterial: pkg.wallMaterial, wallMaterials: undefined } : r)),
    }));
    set((s) => ({ viewRoom: roomId, reframe: s.reframe + 1, selection: null }));
  },
}));

/** Rough price: products + floor/wall materials (example values, VERIFY with Axtner). */
export function estimatePlan(plan: Plan, catalog: Catalog, productMap: Map<string, Product>) {
  const products = plan.items.reduce((s, it) => s + (productMap.get(it.productSlug)?.price ?? 0), 0);
  let materials = 0;
  for (const r of plan.rooms) {
    const floor = catalog.materials.find((m) => m.id === r.floorMaterial);
    let a = 0;
    let wallCost = 0;
    for (let i = 0; i < r.points.length; i++) {
      const [x1, y1] = r.points[i];
      const [x2, y2] = r.points[(i + 1) % r.points.length];
      a += x1 * y2 - x2 * y1;
      const m2 = (Math.hypot(x2 - x1, y2 - y1) * r.height) / 1e6;
      wallCost += m2 * (catalog.materials.find((m) => m.id === wallMaterialOf(r, i))?.pricePerM2 ?? 0);
    }
    const floorM2 = Math.abs(a / 2) / 1e6;
    materials += floorM2 * (floor?.pricePerM2 ?? 0) + wallCost;
  }
  return { products, materials: Math.round(materials), total: Math.round(products + materials) };
}
