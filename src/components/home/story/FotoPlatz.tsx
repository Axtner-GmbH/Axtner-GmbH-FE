import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Pruefen } from "./Pruefen";

/**
 * Drawn stand-in for a photo that does not exist yet (Claude never generates images).
 * Four simple motifs in the material colours; replace the whole slot with <Img> once Axtner supplies own photos.
 */
export function FotoMotiv({ motif = 0, className }: { motif?: number; className?: string }) {
  const m = ((motif % 4) + 4) % 4;
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden className={cn("block size-full", className)}>
      <rect width="400" height="400" fill="var(--color-kalk)" />
      <rect width="400" height="270" fill="var(--color-eiche)" opacity="0.28" />
      {/* tile joints */}
      <g stroke="var(--color-keramik)" strokeWidth="2" opacity="0.8">
        {[80, 160, 240, 320].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="270" />
        ))}
        {[90, 180].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <rect y="270" width="400" height="130" fill="var(--color-fuge)" />
      <line x1="0" y1="270" x2="400" y2="270" stroke="var(--color-schiefer)" strokeWidth="2" />
      {m === 0 && (
        <g fill="none" stroke="var(--color-kupfer)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-10 120 H150 V230 H300 V60 H410" />
          <g fill="var(--color-keramik)" strokeWidth="5">
            <circle cx="150" cy="120" r="14" />
            <circle cx="150" cy="230" r="14" />
            <circle cx="300" cy="230" r="14" />
            <circle cx="300" cy="60" r="14" />
          </g>
        </g>
      )}
      {m === 1 && (
        <g stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round">
          <path d="M90 270 V120 a55 55 0 0 1 110 0 V270Z" fill="var(--color-keramik)" />
          <path d="M210 270 V150 a50 50 0 0 1 100 0 V270Z" fill="var(--color-wasser)" fillOpacity="0.45" />
          <circle cx="182" cy="200" r="5" fill="var(--color-kupfer)" stroke="none" />
        </g>
      )}
      {m === 2 && (
        <g stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <rect x="140" y="50" width="120" height="120" rx="60" fill="var(--color-wasser)" fillOpacity="0.35" />
          <path d="M110 215 H290 V235 a40 40 0 0 1 -40 40 H150 a40 40 0 0 1 -40 -40Z" fill="var(--color-keramik)" />
          <path d="M200 215 V190 H228" fill="none" stroke="var(--color-kupfer)" strokeWidth="8" />
          <rect x="180" y="275" width="40" height="70" fill="var(--color-eiche)" />
        </g>
      )}
      {m === 3 && (
        <g fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round">
          <path d="M200 70 L320 130 V260 L200 320 L80 260 V130Z" fill="var(--color-keramik)" />
          <path d="M80 130 L200 190 L320 130 M200 190 V320" />
          <path d="M120 215 L160 235 V275 L120 255Z" fill="var(--color-wasser)" fillOpacity="0.45" />
          <path d="M235 235 L290 208" stroke="var(--color-kupfer)" strokeWidth="8" strokeLinecap="round" />
        </g>
      )}
      <rect x="10" y="10" width="380" height="380" fill="none" stroke="var(--color-schiefer)" strokeWidth="1.5" strokeDasharray="6 8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Photo slot: the drawn motif plus the visible "[PRÜFEN: eigenes Foto]" label. `children` = overlays (e.g. the black-and-white layer). */
export function FotoPlatz({ motif = 0, className, children }: { motif?: number; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-card bg-kalk", className)}>
      <FotoMotiv motif={motif} className="absolute inset-0" />
      {children}
      <p className="absolute bottom-3 left-3 z-10 text-sm">
        <Pruefen>eigenes Foto</Pruefen>
      </p>
    </div>
  );
}
