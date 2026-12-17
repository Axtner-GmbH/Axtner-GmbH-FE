"use client";

import { DOOR_SWINGS, swingOf, swingPatch, type DoorSwing } from "@/lib/planner/doors";
import type { Wall } from "@/lib/planner/geometry";
import type { Opening, Room } from "@/lib/planner/schema";
import { usePlanner } from "@/lib/planner/store";
import { cn } from "@/lib/utils";

const name = (s: DoorSwing) => `Scharnier ${s.side}, nach ${s.into === "innen" ? "innen" : "außen"}`;

/** The door from above: wall across the middle, the room below. */
function Icon({ s }: { s: DoorSwing }) {
  const x = s.side === "links" ? 8 : 24;
  const end = 32 - x;
  const y = s.into === "innen" ? 32 : 0;
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" stroke="currentColor" aria-hidden>
      <path d="M0 16H8M24 16H32" strokeWidth="4" />
      <path d={`M${x} 16V${y}`} strokeWidth="2.4" />
      <path d={`M${x} ${y}A16 16 0 0 ${(s.side === "links") === (s.into === "innen") ? 0 : 1} ${end} 16`} strokeWidth="1.4" strokeDasharray="3 2.5" />
    </svg>
  );
}

/** The four ways a door can open, seen from its own room. */
export function DoorSwingPicker({ room, wall, door, compact }: { room: Room; wall: Wall; door: Opening; compact?: boolean }) {
  const now = swingOf(room, wall, door);
  return (
    <div role="group" aria-label="Öffnungsrichtung">
      {!compact && (
        <p className="text-xs">
          <strong>Öffnungsrichtung</strong>
          {room.name && <span className="text-schiefer"> (gesehen aus: {room.name})</span>}
        </p>
      )}
      <div className={compact ? "flex gap-1" : "mt-1.5 grid grid-cols-2 gap-2"}>
        {DOOR_SWINGS.map((s) => (
          <button
            key={s.side + s.into}
            type="button"
            aria-label={name(s)}
            title={name(s)}
            aria-pressed={s.side === now.side && s.into === now.into}
            onClick={() => usePlanner.getState().updateOpening(door.id, swingPatch(room, wall, s))}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-lg border border-stone-300 text-left text-xs transition-colors hover:border-ink aria-pressed:border-red aria-pressed:text-red",
              compact ? "w-11 justify-center" : "px-2 py-1.5",
            )}
          >
            <Icon s={s} />
            {!compact && (
              <span className="text-ink">
                Scharnier {s.side},<br />
                nach {s.into === "innen" ? "innen" : "außen"}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
