/** Visible marker for facts Axtner has not confirmed yet (same look as on the rest of the homepage). */
export function Pruefen({ children }: { children: string }) {
  return (
    <mark data-pruefen className="rounded bg-amber-100 px-1 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
      [PRÜFEN: {children}]
    </mark>
  );
}
