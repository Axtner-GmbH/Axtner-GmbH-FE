"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type {
  CatalogCategory,
  Product,
  RoomType,
  Style,
} from "@/lib/data/types";
import { categoryLabels, roomLabels, styleLabels } from "@/content/catalog";
import { formatEuro } from "@/lib/utils";
import { ProductCard } from "./ProductCard";

type Facets = {
  brands: string[];
  categories: CatalogCategory[];
  maxPrice: number;
};

/** Mirrors matchesFilters in the data layer so client filtering and the Frappe API agree. */
function filter(
  products: Product[],
  f: {
    room?: string;
    brand?: string;
    style?: string;
    category?: string;
    type?: string;
    maxPrice?: number;
    q?: string;
  },
) {
  const q = f.q?.trim().toLowerCase();
  return products.filter(
    (p) =>
      (!f.room || p.roomTypes.includes(f.room as RoomType)) &&
      (!f.brand || p.brand === f.brand) &&
      (!f.style || p.styles.includes(f.style as Style)) &&
      (!f.category || p.category === f.category) &&
      (!f.type || p.productType === f.type) &&
      (!f.maxPrice || p.price <= f.maxPrice) &&
      (!q ||
        `${p.name} ${p.brand} ${p.categoryLabel} ${p.productType ?? ""} ${p.sku} ${p.variants[0]?.label ?? ""} ${p.description}`
          .toLowerCase()
          .includes(q)),
  );
}

const selectCls =
  "h-12 w-full rounded-chip border border-schiefer bg-keramik px-3 text-sm font-semibold focus:border-ink";

/** Filter state lives in the URL (?room=&brand=&style=&category=&maxPrice=&q=) so it can be shared. */
export function ProductBrowser({
  products,
  facets,
}: {
  products: Product[];
  facets: Facets;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const f = {
    room: params.get("room") ?? "",
    brand: params.get("brand") ?? "",
    style: params.get("style") ?? "",
    category: params.get("category") ?? "",
    type: params.get("type") ?? "",
    maxPrice: Number(params.get("maxPrice")) || 0,
    q: params.get("q") ?? "",
  };
  const list = useMemo(
    () => filter(products, f),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- f is rebuilt every render; its fields are the real inputs
    [products, f.room, f.brand, f.style, f.category, f.type, f.maxPrice, f.q],
  );
  /** Product types of the chosen category (or all), with counts */
  const types = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products)
      if (p.productType && (!f.category || p.category === f.category))
        m.set(p.productType, (m.get(p.productType) ?? 0) + 1);
    return [...m].sort((a, b) => a[0].localeCompare(b[0], "de"));
  }, [products, f.category]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, {
      scroll: false,
    });
  };
  const active = [
    f.room,
    f.brand,
    f.style,
    f.category,
    f.type,
    f.maxPrice ? "x" : "",
    f.q,
  ].filter(Boolean).length;

  return (
    <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
      <form
        role="search"
        aria-label="Produkte filtern"
        className="space-y-5 lg:sticky lg:top-28 lg:self-start"
        onSubmit={(e) => e.preventDefault()}
      >
        <label className="block">
          <span className="label">Suche</span>
          <input
            type="search"
            defaultValue={f.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="z. B. Waschtisch"
            className={`${selectCls} mt-2 font-normal`}
          />
        </label>
        <label className="block">
          <span className="label">Raum</span>
          <select
            value={f.room}
            onChange={(e) => set("room", e.target.value)}
            className={`${selectCls} mt-2`}
          >
            <option value="">Alle Räume</option>
            {Object.entries(roomLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Kategorie</span>
          <select
            value={f.category}
            onChange={(e) => {
              const next = new URLSearchParams(params.toString());
              if (e.target.value) next.set("category", e.target.value);
              else next.delete("category");
              next.delete("type");
              router.replace(`${pathname}${next.size ? `?${next}` : ""}`, {
                scroll: false,
              });
            }}
            className={`${selectCls} mt-2`}
          >
            <option value="">Alle Kategorien</option>
            {facets.categories.map((c) => (
              <option key={c} value={c}>
                {categoryLabels[c]}
              </option>
            ))}
          </select>
        </label>
        {types.length > 1 && (
          <label className="block">
            <span className="label">Produktart</span>
            <select
              value={f.type}
              onChange={(e) => set("type", e.target.value)}
              className={`${selectCls} mt-2`}
            >
              <option value="">Alle Produktarten</option>
              {types.map(([t, n]) => (
                <option key={t} value={t}>
                  {t} ({n})
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="label">Stil</span>
          <select
            value={f.style}
            onChange={(e) => set("style", e.target.value)}
            className={`${selectCls} mt-2`}
          >
            <option value="">Alle Stile</option>
            {Object.entries(styleLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Marke</span>
          <select
            value={f.brand}
            onChange={(e) => set("brand", e.target.value)}
            className={`${selectCls} mt-2`}
          >
            <option value="">Alle Marken</option>
            {facets.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        {facets.maxPrice > 0 && (
          <label className="block">
            <span className="label flex justify-between">
              <span>Preis bis</span>
              <span className="tabular-nums">
                {formatEuro(f.maxPrice || facets.maxPrice)}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={facets.maxPrice}
              step={50}
              value={f.maxPrice || facets.maxPrice}
              onChange={(e) =>
                set(
                  "maxPrice",
                  Number(e.target.value) >= facets.maxPrice
                    ? ""
                    : e.target.value,
                )
              }
              className="mt-3 w-full accent-[#2c6a6e]"
            />
          </label>
        )}
        {active > 0 && (
          <button
            type="button"
            onClick={() => router.replace(pathname, { scroll: false })}
            className="text-sm font-bold text-wasser underline underline-offset-4 hover:decoration-2"
          >
            Alle Filter zurücksetzen
          </button>
        )}
      </form>
      <div>
        <p className="text-sm tabular-nums text-schiefer" aria-live="polite">
          {list.length} {list.length === 1 ? "Produkt" : "Produkte"}
        </p>
        {list.length ? (
          <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
            {list.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-card border border-dashed border-schiefer/50 p-10 text-center">
            Keine Produkte gefunden. Passen Sie die Filter an.
          </p>
        )}
      </div>
    </div>
  );
}
