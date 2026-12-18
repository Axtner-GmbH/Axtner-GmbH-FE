"use client";

import { isStairs, MAX_FLOORS, STAIRS } from "@/lib/planner/floors";
import { useFloorPlan, usePlanner } from "@/lib/planner/store";
import { Section, SmallButton } from "./Panels";

/** Storeys of the house and the stairs between them. */
export function FloorsSection() {
  const plan = useFloorPlan();
  const floors = usePlanner((s) => s.plan!.floors);
  const level = usePlanner((s) => s.level);
  const stairs = usePlanner((s) => s.plan!.stairs);
  const { setLevel, addFloor, removeTopFloor, addItem } = usePlanner.getState();
  const top = floors.length - 1;
  const here = plan.items.some((it) => isStairs(it.productSlug));
  return (
    <Section title="Stockwerke">
      <div className="space-y-1" role="group" aria-label="Stockwerk bearbeiten">
        {floors.map((name, i) => (
          <button key={name} type="button" aria-pressed={level === i} onClick={() => setLevel(i)} className="flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm font-bold hover:bg-stone-100 aria-pressed:bg-ink aria-pressed:text-paper">
            {name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {floors.length < MAX_FLOORS && <SmallButton onClick={addFloor}>+ Stockwerk</SmallButton>}
        {floors.length > 1 && (
          <SmallButton variant="danger" onClick={removeTopFloor}>
            {floors[top]} entfernen
          </SmallButton>
        )}
      </div>
      {plan.rooms.length > 0 && level < MAX_FLOORS - 1 && (
        <div className="space-y-2">
          <p className="text-xs font-bold">Treppe nach oben</p>
          <div className="flex flex-wrap gap-2">
            {STAIRS.map((s) => (
              <SmallButton key={s.slug} onClick={() => addItem(s.slug)}>
                {s.name}
              </SmallButton>
            ))}
          </div>
        </div>
      )}
      {floors.length > 1 && level < top && !here && plan.rooms.length > 0 && <p className="text-xs text-schiefer">Von hier führt noch keine Treppe nach oben.</p>}
      {level > 0 && <p className="text-xs text-schiefer">Die gestrichelten Linien zeigen das Stockwerk darunter{stairs.some((s) => (s.level ?? 0) === level - 1) ? ", das Feld mit Kreuz die Öffnung über der Treppe" : ""}.</p>}
    </Section>
  );
}
