import type { Product, RoomType, StylePackage } from "@/lib/data/types";

/**
 * What the planner offers. Axtner builds bathrooms and heating: other rooms can be drawn and get coverings, radiators
 * and lamps, but no living-room or kitchen furniture. The rules live here and not in the data, so they also apply to
 * the catalogue from Frappe.
 */
/** Furniture and kitchen units the planner had until 2026-12: gone from the catalogue and taken out of saved plans. */
export const REMOVED_PRODUCTS = new Set(["bett-180", "bett-90", "kleiderschrank-200", "sofa-3", "esstisch-160", "stuhl", "teppich", "kueche-unterschrank-60", "kueche-oberschrank-60"]);

export const isBathroom = (type: RoomType) => type === "bad" || type === "wc";

/** Placeholders replaced by real products are not offered; the double washbasin has no real counterpart yet. */
export function offered(p: Pick<Product, "slug" | "hidden" | "placeholder" | "category" | "roomTypes">) {
  if (REMOVED_PRODUCTS.has(p.slug) || (p.hidden && p.slug !== "waschtisch-doppel-120")) return false;
  return !p.placeholder || p.category === "heizkoerper" || p.roomTypes.some(isBathroom);
}

/** The room a plan is about: the bathroom, else the guest WC, else the first room. 3D and the panels start there. */
export const mainRoom = <R extends { type: RoomType }>(rooms: R[]): R | undefined => rooms.find((r) => r.type === "bad") ?? rooms.find((r) => r.type === "wc") ?? rooms[0];

/** Style packages for "Automatisch einrichten": bathrooms only. */
export const offeredPackages = (all: StylePackage[], type: RoomType) => (isBathroom(type) ? all.filter((s) => s.roomType === type) : []);
