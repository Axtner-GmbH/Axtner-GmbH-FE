"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Product } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { DropLoader } from "@/components/illustrations";

const ProductViewer = dynamic(() => import("./ProductViewer"), {
  ssr: false,
  loading: () => (
    <div className="grid size-full place-items-center">
      <DropLoader />
    </div>
  ),
});

/** Viewer + colour variants. The selected variant is passed to the planner via the query string. */
export function ProductDetailClient({ product }: { product: Product }) {
  const [variant, setVariant] = useState(product.variants[0]);
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-card border border-fuge bg-kalk" role="img" aria-label={`3D Ansicht: ${product.name} (${variant?.label ?? ""}). Mit Maus oder Finger drehen.`}>
        <ProductViewer shape={product.shape} width={product.width} depth={product.depth} height={product.height} color={variant?.color ?? "#f4f2ee"} />
        {product.placeholder && <span className="absolute left-4 top-4 rounded-chip bg-keramik/95 px-2 py-1 text-xs font-bold">Platzhalter-Modell</span>}
      </div>
      {product.variants.length > 1 && (
        <fieldset className="mt-6">
          <legend className="label">Ausführung: {variant?.label}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariant(v)}
                aria-pressed={variant?.id === v.id}
                className={cn("size-11 rounded-full border-2 ring-offset-2 ring-offset-keramik", variant?.id === v.id ? "border-ink ring-2 ring-ink" : "border-schiefer/60 hover:border-ink")}
                style={{ background: v.color }}
              >
                <span className="sr-only">{v.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
