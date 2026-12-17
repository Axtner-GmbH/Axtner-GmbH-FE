import type { Product, RoomType, StylePackage } from "@/lib/data/types";

/**
 * What the planner offers. Axtner builds bathrooms and heating: other rooms can be drawn, get coverings, radiators
 * and lamps, but no living-room or kitchen furniture. The catalogue still knows those products, so plans saved earlier
 * open unchanged. The rule lives here and not in the data, so it also applies to the catalogue from Frappe.
 */
export const isBathroom = (type: RoomType) => type === "bad" || type === "wc";

/** Placeholders replaced by real products are not offered; the double washbasin has no real counterpart yet. */
export function offered(p: Pick<Product, "slug" | "hidden" | "placeholder" | "category" | "roomTypes">) {
  if (p.hidden && p.slug !== "waschtisch-doppel-120") return false;
  return !p.placeholder || p.category === "heizkoerper" || p.roomTypes.some(isBathroom);
}

/** Style packages for "Automatisch einrichten": bathrooms only. */
export const offeredPackages = (all: StylePackage[], type: RoomType) => (isBathroom(type) ? all.filter((s) => s.roomType === type) : []);
