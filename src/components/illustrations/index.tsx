import { cn } from "@/lib/utils";

/*
 * Original animated illustrations (own designs). CSS-only, transform/opacity only.
 * Principles: squash & stretch + anticipation (drop), overlapping action (flame), secondary action (sun).
 */

export function Drop({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 120" className={cn("overflow-visible", className)} aria-hidden>
      <g className="illu-drop" style={{ transformOrigin: "40px 96px" }}>
        <path d="M40 8 C40 8 14 44 14 64 a26 26 0 0 0 52 0 C66 44 40 8 40 8Z" fill="var(--color-water)" />
        <path d="M28 62 a12 12 0 0 0 8 14" stroke="white" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      </g>
      <ellipse className="illu-drop-splash" cx="40" cy="112" rx="22" ry="3" fill="var(--color-water)" opacity="0.35" style={{ transformOrigin: "40px 112px" }} />
    </svg>
  );
}

export function Flame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 120" className={cn("overflow-visible", className)} aria-hidden>
      <path className="illu-flame-a" style={{ transformOrigin: "40px 110px" }} d="M40 6 C52 30 70 44 70 74 a30 30 0 0 1 -60 0 C10 54 24 42 28 26 C32 40 38 44 40 6Z" fill="var(--color-red)" />
      <path className="illu-flame-b" style={{ transformOrigin: "40px 110px" }} d="M40 44 C48 60 56 66 56 82 a16 16 0 0 1 -32 0 C24 70 32 64 34 54 C36 62 39 64 40 44Z" fill="#f2a33a" />
      <path className="illu-flame-c" style={{ transformOrigin: "40px 110px" }} d="M40 74 C44 82 48 86 48 92 a8 8 0 0 1 -16 0 C32 86 37 82 40 74Z" fill="#ffe6a8" />
    </svg>
  );
}

export function Sun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden>
      <g className="illu-sun-rays" style={{ transformOrigin: "60px 60px" }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="57" y="2" width="6" height="18" rx="3" fill="#f2a33a" transform={`rotate(${i * 30} 60 60)`} />
        ))}
      </g>
      <circle className="illu-sun-core" style={{ transformOrigin: "60px 60px" }} cx="60" cy="60" r="28" fill="#f7c35f" />
    </svg>
  );
}

export function HeatPump({ className, spinning = true }: { className?: string; spinning?: boolean }) {
  return (
    <svg viewBox="0 0 200 140" className={cn("overflow-visible", className)} aria-hidden>
      <rect x="4" y="4" width="192" height="122" rx="10" fill="#f3efe9" stroke="var(--color-ink)" strokeWidth="3" />
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={i} x1="140" x2="180" y1={22 + i * 12} y2={22 + i * 12} stroke="var(--color-stone-400)" strokeWidth="3" strokeLinecap="round" />
      ))}
      <circle cx="72" cy="65" r="46" fill="var(--color-ink)" />
      <g className={spinning ? "illu-fan" : undefined} style={{ transformOrigin: "72px 65px" }}>
        {[0, 120, 240].map((a) => (
          <path key={a} d="M72 65 C64 40 70 28 82 26 C88 40 84 54 72 65Z" fill="#e7e0d6" transform={`rotate(${a} 72 65)`} />
        ))}
      </g>
      <circle cx="72" cy="65" r="7" fill="var(--color-red)" />
      <rect x="20" y="126" width="22" height="10" rx="2" fill="var(--color-ink)" />
      <rect x="158" y="126" width="22" height="10" rx="2" fill="var(--color-ink)" />
    </svg>
  );
}

/** Fun loading state: a drop that keeps falling (used in Suspense fallbacks). */
export function DropLoader({ label = "Lädt …" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 py-16 text-schiefer">
      <Drop className="h-16 w-12" />
      <span className="label">{label}</span>
    </div>
  );
}
