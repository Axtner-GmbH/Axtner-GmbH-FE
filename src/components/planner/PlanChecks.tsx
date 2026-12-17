"use client";

import { useMemo, useState } from "react";
import { planIssues, suggestOpening, type PlanIssue } from "@/lib/planner/rooms";
import { usedFloors } from "@/lib/planner/floors";
import { currentFloorPlan, usePlanner } from "@/lib/planner/store";
import { cn } from "@/lib/utils";

export type FloorIssue = PlanIssue & { level: number };

/** Open points of the plan on all storeys (missing doors/windows, furniture in front of them) with their fixes. */
export function usePlanIssues(): FloorIssue[] {
  const plan = usePlanner((s) => s.plan);
  const productMap = usePlanner((s) => s.productMap);
  return useMemo(() => {
    if (!plan) return [];
    const floors = usedFloors(plan);
    return floors.flatMap(({ name, level, view }) => planIssues(view, productMap).map((i) => ({ ...i, level, text: floors.length > 1 ? `${name}, ${i.text}` : i.text })));
  }, [plan, productMap]);
}

/** Sets a door or window where it makes sense; the visitor can drag it afterwards. */
function autoPlace(issue: FloorIssue) {
  const s = usePlanner.getState();
  s.setLevel(issue.level);
  const plan = currentFloorPlan();
  const room = plan?.rooms.find((r) => r.id === issue.roomId);
  if (!plan || !room || issue.kind === "blocked") return false;
  const o = suggestOpening(plan, room, issue.kind, s.productMap);
  if (!o) return false;
  s.addOpening(o);
  s.setViewRoom(room.id);
  return true;
}

/** Opens the 3D view with the door/window "in hand": the next click on a wall places it. */
function placeByHand(issue: FloorIssue) {
  const s = usePlanner.getState();
  s.setLevel(issue.level);
  if (s.step === "kontakt" || s.step === "grundriss") s.setStep("ausbau");
  s.setView("3d");
  s.setCamera("orbit");
  s.setViewRoom(issue.roomId);
  if (issue.kind === "blocked") s.select({ kind: "opening", id: issue.openingId! });
  else s.setPlacing({ kind: issue.kind });
}

export function IssueList({ issues }: { issues: FloorIssue[] }) {
  const [failed, setFailed] = useState<string | null>(null);
  const btn = "min-h-11 rounded-lg px-3 py-1.5 lg:min-h-9 text-xs font-bold transition-colors";
  return (
    <ul className="space-y-3">
      {issues.map((i) => (
        <li key={i.id} className="text-sm">
          <p className="font-semibold">{i.text}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {i.kind === "blocked" ? (
              <button type="button" className={cn(btn, "bg-ink text-paper hover:bg-ink-700")} onClick={() => placeByHand(i)}>
                In 3D anzeigen
              </button>
            ) : (
              <>
                <button type="button" className={cn(btn, "bg-ink text-paper hover:bg-ink-700")} onClick={() => setFailed(autoPlace(i) ? null : i.id)}>
                  Automatisch setzen
                </button>
                <button type="button" className={cn(btn, "border border-stone-300 hover:border-ink")} onClick={() => placeByHand(i)}>
                  Selbst setzen
                </button>
                {i.kind === "window" && (
                  <button type="button" className={cn(btn, "hover:bg-stone-100")} onClick={() => {
                      usePlanner.getState().setLevel(i.level);
                      usePlanner.getState().updateRoom(i.roomId, { noWindow: true });
                    }}>
                    Raum ohne Fenster
                  </button>
                )}
              </>
            )}
          </div>
          {failed === i.id && (
            <p role="alert" className="mt-1.5 text-xs text-red">
              Keine Wand ist dafür lang genug. Vergrößern Sie den Raum oder verschieben Sie vorhandene Öffnungen.
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Corner badge over the 2D and 3D view. */
export function PlanChecks() {
  const issues = usePlanIssues();
  const placing = usePlanner((s) => s.placing);
  const presenting = usePlanner((s) => s.presenting);
  const [open, setOpen] = useState(false);
  if (!issues.length || placing || presenting) return null;
  return (
    <div className="pointer-events-none absolute right-2 top-2 z-20 w-72 max-w-[calc(100%-1rem)] *:pointer-events-auto lg:right-3 lg:top-3">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto flex h-11 items-center gap-2 rounded-card bg-paper px-3.5 text-sm font-bold shadow-lg">
        <span className="grid size-6 place-items-center rounded-full bg-red text-xs text-paper">{issues.length}</span>
        <span className="max-lg:sr-only">{issues.length === 1 ? "Offener Punkt" : "Offene Punkte"}</span>
      </button>
      {open && (
        <div className="mt-2 max-h-[50vh] overflow-y-auto rounded-card bg-paper p-4 shadow-lg">
          <IssueList issues={issues} />
        </div>
      )}
    </div>
  );
}
