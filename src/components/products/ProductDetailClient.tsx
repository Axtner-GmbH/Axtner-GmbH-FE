"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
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

/**
 * Photos (main photo + gallery) or 3D viewer + colour variants. The 3D viewer loads only when asked for.
 * missingPhotos (local dev site only): file names of photos the product data expects but that do not exist yet,
 * shown as labelled empty slots so it is clear what to add.
 */
export function ProductDetailClient({ product, missingPhotos = [] }: { product: Product; missingPhotos?: string[] }) {
  const [variant, setVariant] = useState(product.variants[0]);
  const [view, setView] = useState<"foto" | "3d">(product.image ? "foto" : "3d");
  const photos = product.image ? [product.image, ...(product.gallery ?? [])] : [];
  const [shown, setShown] = useState(0);
  const photo = photos[shown] ?? photos[0];
  return (
    <div>
      {product.image && (
        <div className="mb-3 flex gap-2" role="group" aria-label="Ansicht">
          {(["foto", "3d"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className="min-h-11 rounded-card border border-schiefer/60 px-4 py-2 text-sm font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-keramik"
            >
              {v === "foto" ? "Foto" : "3D-Ansicht"}
            </button>
          ))}
        </div>
      )}
      {view === "foto" && photo ? (
        <>
          <div className="relative aspect-square overflow-hidden rounded-card border border-fuge bg-white">
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill priority={shown === 0} sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-6" />
          </div>
          {(photos.length > 1 || missingPhotos.length > 0) && (
            <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label="Weitere Bilder">
              {photos.map((ph, i) => (
                <li key={ph.src}>
                  <button
                    type="button"
                    onClick={() => setShown(i)}
                    aria-pressed={shown === i}
                    aria-label={`Bild ${i + 1} von ${photos.length} zeigen`}
                    className="relative block aspect-square w-full overflow-hidden rounded-lg border-2 border-fuge bg-white aria-pressed:border-ink"
                  >
                    <Image src={ph.src} alt="" fill sizes="120px" className="object-contain p-1.5" />
                  </button>
                </li>
              ))}
              {missingPhotos.map((name, i) => (
                <li key={name} className="flex aspect-square flex-col justify-between rounded-lg border-2 border-dashed border-schiefer/50 p-2 text-[0.625rem] leading-tight text-schiefer" title={`Fehlendes Bild: ${name}`}>
                  <span className="font-bold">Bild {photos.length + i + 1} fehlt</span>
                  <span className="select-all break-all">{name}</span>
                </li>
              ))}
            </ul>
          )}
          {missingPhotos.length > 0 && (
            <p className="mt-2 text-xs text-schiefer">
              Nur lokal sichtbar: Fotos mit diesem Dateinamen in den Ordner der Produktfotos legen, dann <code>npm run produkte</code>.
            </p>
          )}
        </>
      ) : (
        <div className="relative aspect-square overflow-hidden rounded-card border border-fuge bg-kalk" role="img" aria-label={`3D Ansicht: ${product.name} (${variant?.label ?? ""}). Mit Maus oder Finger drehen.`}>
          <ProductViewer shape={product.shape} width={product.width} depth={product.depth} height={product.height} color={variant?.color ?? "#f4f2ee"} glb={product.glb} />
          {product.placeholder && <span className="absolute left-4 top-4 rounded-chip bg-keramik/95 px-2 py-1 text-xs font-bold">Platzhalter-Modell</span>}
          {!product.glb && product.approxDimensions && <span className="absolute left-4 top-4 rounded-chip bg-keramik/95 px-2 py-1 text-xs font-bold">Vereinfachtes 3D-Modell</span>}
        </div>
      )}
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
