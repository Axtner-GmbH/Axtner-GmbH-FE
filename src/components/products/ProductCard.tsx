import Link from "next/link";
import type { Product } from "@/lib/data/types";
import { formatEuro } from "@/lib/utils";

/**
 * Proportional front-view silhouette on a grout grid instead of a product photo. Product photos come only from the
 * GC export / manufacturer downloads (brief hard rule) – never generated or copied.
 */
/** Grout grid (10 × 10 tiles) as one path, so no SVG ids collide when many cards render. */
const GRID = Array.from({ length: 9 }, (_, i) => `M${(i + 1) * 10} 0V100M0 ${(i + 1) * 10}H100`).join("");

export function ProductThumb({ product }: { product: Product }) {
  const color = product.variants[0]?.color ?? "#f4f2ee";
  const scale = 80 / Math.max(product.width, product.height);
  const w = Math.max(8, product.width * scale);
  const h = Math.max(4, product.height * scale);
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden>
      <rect width="100" height="100" fill="#f8f7f4" />
      <path d={GRID} fill="none" stroke="#d3d0c8" strokeWidth=".4" />
      <rect x={50 - w / 2} y={90 - h} width={w} height={h} rx={Math.min(4, w / 6)} fill={color} stroke="#070604" strokeOpacity=".35" strokeWidth=".6" />
    </svg>
  );
}

/** Product card (DESIGN-PLAN §5): keramik square, silhouette on the grout grid. Hover shows the dimensions – the one hover change. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/produkte/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-card border border-fuge bg-keramik">
        <ProductThumb product={product} />
        <span className="figure absolute left-3 top-3 rounded-chip bg-keramik/95 px-2 py-1 text-xs text-ink opacity-0 transition-opacity duration-[var(--duration-micro)] group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="sr-only">Maße: </span>
          {product.width} × {product.depth} × {product.height} mm
        </span>
        {product.variants.length > 1 && (
          <span className="absolute bottom-3 right-3 flex -space-x-1.5" aria-label={`${product.variants.length} Ausführungen`}>
            {product.variants.slice(0, 4).map((v) => (
              <span key={v.id} className="size-4 rounded-full border-2 border-keramik" style={{ background: v.color }} />
            ))}
          </span>
        )}
      </div>
      <p className="label mt-4 text-schiefer">{product.categoryLabel}</p>
      <h3 className="mt-1 font-bold">{product.name}</h3>
      <p className="figure mt-1 text-sm font-semibold text-schiefer">ab {formatEuro(product.price)}</p>
    </Link>
  );
}
