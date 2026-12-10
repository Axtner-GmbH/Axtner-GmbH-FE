"use client";

import { nanoid } from "nanoid";
import { create } from "zustand";
import type { PlannerMaterial, Product, StylePackage } from "@/lib/data/types";
import { autoFurnish } from "./furnish";
import { centroid, roomAt, snap, type Pt } from "./geometry";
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

  setCatalog: (c) => set({ catalog: c, productMap: new Map(c.products.map((p) => [p.slug, p])) }),
  load: (plan, opts) => set({ plan, past: [], future: [], selection: null, step: opts?.step ?? (plan.rooms.length ? "einrichten" : "grundriss"), view: "2d", shareCode: null, snapshot: null }),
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
  setStep: (step) => set({ step, view: step === "ansehen" ? "3d" : get().view, selection: null }),
  setView: (view) => set({ view }),
  setCamera: (camera) => set({ camera }),
  setShareCode: (shareCode) => set({ shareCode }),
  setSnapshot: (snapshot) => set({ snapshot }),
  setRender: (render) => set({ render }),

  addRoom: (room) => {
    const id = newId();
    get().commit((p) => ({ ...p, rooms: [...p.rooms, { ...room, id }] }));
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
    let pos = at;
    if (!pos) {
      const room = (selection?.kind === "room" && plan.rooms.find((r) => r.id === selection.id)) || plan.rooms[0];
      pos = room ? centroid(room.points as Pt[]) : [1000, 1000];
    }
    const id = newId();
    get().commit((p) => ({ ...p, items: [...p.items, { id, productSlug, variant: variant ?? product.variants[0]?.id, x: snap(pos[0], 10), y: snap(pos[1], 10), rotation: 0 }] }));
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
      rooms: p.rooms.map((r) => (r.id === roomId ? { ...r, floorMaterial: pkg.floorMaterial, wallMaterial: pkg.wallMaterial } : r)),
    }));
  },
}));

/** Rough price: products + floor/wall materials (example values, VERIFY with Axtner). */
export function estimatePlan(plan: Plan, catalog: Catalog, productMap: Map<string, Product>) {
  const products = plan.items.reduce((s, it) => s + (productMap.get(it.productSlug)?.price ?? 0), 0);
  let materials = 0;
  for (const r of plan.rooms) {
    const floor = catalog.materials.find((m) => m.id === r.floorMaterial);
    const wall = catalog.materials.find((m) => m.id === r.wallMaterial);
    let a = 0;
    let per = 0;
    for (let i = 0; i < r.points.length; i++) {
      const [x1, y1] = r.points[i];
      const [x2, y2] = r.points[(i + 1) % r.points.length];
      a += x1 * y2 - x2 * y1;
      per += Math.hypot(x2 - x1, y2 - y1);
    }
    const floorM2 = Math.abs(a / 2) / 1e6;
    const wallM2 = (per * r.height) / 1e6;
    materials += floorM2 * (floor?.pricePerM2 ?? 0) + wallM2 * (wall?.pricePerM2 ?? 0);
  }
  return { products, materials: Math.round(materials), total: Math.round(products + materials) };
}
