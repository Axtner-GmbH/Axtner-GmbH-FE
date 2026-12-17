"use client";

import { coveringName } from "@/lib/planner/covering";
import { useRef, useState } from "react";
import { sceneCapture, usePlanner } from "@/lib/planner/store";

/**
 * "Fotorealistisches Bild": sends the current 3D view to /api/planner/render and shows the result
 * next to the planning view (drag to compare). The result is kept for the PDF.
 * The user is told before the click that the image goes to Google; nothing personal is part of it.
 */
export function RealRender() {
  const plan = usePlanner((s) => s.plan)!;
  const view = usePlanner((s) => s.view);
  const render = usePlanner((s) => s.render);
  const catalog = usePlanner((s) => s.catalog);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [before, setBefore] = useState<string | null>(null);
  const [pos, setPos] = useState(50);
  const dialog = useRef<HTMLDialogElement>(null);

  const run = async () => {
    // own pictures stay here: what goes to Google shows the room only
    const shot = sceneCapture.current?.({ hideOwn: true });
    if (!shot) return;
    setBusy(true);
    setError(null);
    setBefore(shot);
    usePlanner.getState().setSnapshot(sceneCapture.current?.() ?? shot);
    const names = (key: "floorMaterial" | "wallMaterial") => [...new Set(plan.rooms.map((r) => coveringName(catalog.materials, r[key])).filter((n) => n !== "–").map((n) => n.replace(/[^\p{L}\p{N} .,&()×\-/]/gu, " ").slice(0, 160)))];
    try {
      const res = await fetch("/api/planner/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: shot, floors: names("floorMaterial"), walls: names("wallMaterial"), lighting: plan.lighting, room: plan.mode }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; message?: string };
      if (!res.ok || !data.image) throw new Error(data.message || "Das Bild konnte nicht erzeugt werden.");
      usePlanner.getState().setRender(data.image);
      setPos(50);
      dialog.current?.showModal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Das Bild konnte nicht erzeugt werden.");
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!render) return;
    const a = document.createElement("a");
    a.href = render;
    a.download = `${plan.name || "Planung"}-Visualisierung.png`;
    a.click();
  };

  return (
    <>
      <button
        type="button"
        onClick={run}
        disabled={busy || view !== "3d"}
        className="relative inline-flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-ink px-4 text-sm font-bold text-paper transition-colors disabled:opacity-50"
      >
        {busy && <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 animate-[render-sweep_1.4s_linear_infinite] bg-gradient-to-r from-transparent via-white/25 to-transparent" />}
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />
        </svg>
        {busy ? "Bild wird berechnet …" : render ? "Neues Bild erzeugen" : "Als reales Bild erzeugen"}
      </button>
      {render && !busy && (
        <button type="button" onClick={() => dialog.current?.showModal()} className="text-sm font-bold underline underline-offset-4">
          Letztes Bild ansehen
        </button>
      )}
      <p role={error ? "alert" : undefined} className={error ? "text-xs font-bold text-red" : "text-xs text-schiefer"}>
        {error ?? "Die aktuelle 3D-Ansicht wird dafür an Google (Gemini) übertragen und dort in ein fotorealistisches Bild umgerechnet. Eigene Bilder an den Wänden werden dabei weggelassen, persönliche Daten sind nicht enthalten. Das Ergebnis ist eine KI-Visualisierung, keine verbindliche Darstellung."}
      </p>

      <dialog ref={dialog} aria-label="Fotorealistische Visualisierung" className="m-auto w-[min(72rem,calc(100vw-2rem))] max-w-none rounded-float bg-paper p-0 text-ink shadow-3 backdrop:bg-ink/70 backdrop:backdrop-blur-sm" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        {render && (
          <div className="p-4 md:p-6">
            <div className="relative aspect-video overflow-hidden rounded-card bg-stone-200 select-none">
              {/* eslint-disable-next-line @next/next/no-img-element -- data URLs from the canvas / API, nothing to optimise */}
              <img src={render} alt="Fotorealistische KI-Visualisierung Ihrer Planung" className="absolute inset-0 size-full object-cover" />
              {before && (
                <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={before} alt="" className="absolute inset-0 size-full object-cover" />
                </div>
              )}
              {before && <span aria-hidden className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-paper shadow-2" style={{ left: `${pos}%` }} />}
              <span className="absolute left-3 top-3 rounded-chip bg-ink/80 px-2.5 py-1 text-xs font-bold text-paper">3D-Planung</span>
              <span className="absolute right-3 top-3 rounded-chip bg-ink/80 px-2.5 py-1 text-xs font-bold text-paper">KI-Visualisierung</span>
            </div>
            {before && (
              <label className="mt-4 block text-sm font-bold">
                Vergleichen
                <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="mt-2 w-full accent-ink" />
              </label>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={download} className="h-11 rounded-lg bg-ink px-5 text-sm font-bold text-paper">
                Bild herunterladen
              </button>
              <button type="button" onClick={() => dialog.current?.close()} className="h-11 rounded-lg border border-stone-300 px-5 text-sm font-bold" autoFocus>
                Schließen
              </button>
              <p className="text-xs text-schiefer sm:ml-auto">Das Bild wird in Ihre PDF-Planungsmappe übernommen.</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
