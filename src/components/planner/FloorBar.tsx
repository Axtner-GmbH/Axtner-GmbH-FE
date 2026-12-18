"use client";

import { usePlanner } from "@/lib/planner/store";

/** Switches between the storeys in the 2D plan (top storey on top, as in the house). */
export function FloorBar() {
  const floors = usePlanner((s) => s.plan!.floors);
  const level = usePlanner((s) => s.level);
  const view = usePlanner((s) => s.view);
  if (floors.length < 2 || view !== "2d") return null;
  return (
    <div className="absolute bottom-4 left-4 z-10 flex flex-col-reverse overflow-hidden rounded-card bg-paper shadow-lg" role="group" aria-label="Stockwerk">
      {floors.map((name, i) => (
        <button key={name} type="button" aria-pressed={level === i} onClick={() => usePlanner.getState().setLevel(i)} className="min-h-11 px-4 text-left text-sm font-bold hover:bg-stone-100 aria-pressed:bg-ink aria-pressed:text-paper">
          {name}
        </button>
      ))}
    </div>
  );
}
