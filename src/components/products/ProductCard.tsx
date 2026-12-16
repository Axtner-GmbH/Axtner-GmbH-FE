import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data/types";
import type { CardProduct } from "@/lib/produkte/katalog";
import { farbeVon } from "@/lib/produkte/katalog";
import { alsEintrag } from "@/lib/produkte/merkeintrag";
import { formatPrice } from "@/lib/utils";
import { MerkButton } from "./MerkButton";

/**
 * Product photo (Axtner's own product photos, cut out on white) or, without one, a proportional front-view
 * silhouette on a grout grid. Photos come only from Axtner / the GC export / manufacturer downloads – never generated.
 */
/** Grout grid (10 × 10 tiles) as one path, so no SVG ids collide when many cards render. */
const GRID = Array.from({ length: 9 }, (_, i) => `M${(i + 1) * 10} 0V100M0 ${(i + 1) * 10}H100`).join("");

export function ProductThumb({ product, sizes = "160px" }: { product: Pick<Product, "image" | "variants" | "width" | "height">; sizes?: string }) {
  if (product.image)
    return (
      <span className="relative block size-full bg-white">
        <Image src={product.image.src} alt="" fill sizes={sizes} className="object-contain p-1.5" />
      </span>
    );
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

/**
 * Product card (DESIGN-PLAN §5): the cut-out photo, then what tells one model from the next: name, finish, dimensions.
 * The price line appears only with a real price. The whole card is the link; the Merken button lies above it.
 */
export function ProductCard({ product, as: Titel = "h3" }: { product: CardProduct; as?: "h2" | "h3" }) {
  const farbe = farbeVon(product);
  return (
    <article className="group relative">
      <div className="relative aspect-square overflow-hidden rounded-card border border-fuge bg-white transition-colors duration-(--duration-micro) group-hover:border-ink">
        <ProductThumb product={product} sizes="(min-width: 1024px) 22vw, (min-width: 768px) 33vw, 50vw" />
      </div>
      <Titel className="mt-3 hyphens-auto text-sm font-bold leading-snug sm:text-base">
        <Link href={`/produkte/${product.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
          {product.name}
        </Link>
      </Titel>
      {farbe && <p className="mt-1 text-sm text-schiefer">{farbe}</p>}
      {product.masse && <p className="mt-0.5 text-sm tabular-nums text-schiefer">{product.masse}</p>}
      {product.price > 0 && <p className="figure mt-1 text-sm">{formatPrice(product.price, "ab ")}</p>}
      <MerkButton produkt={alsEintrag(product)} kompakt />
    </article>
  );
}
