"use client";

import { useEffect, useRef } from "react";
import type { Plan } from "@/lib/planner/schema";
import { choiceText, type StartChoices } from "@/lib/planner/start";

/** The visitor comes from the homepage with a tile, tap finish and light, but already has a plan here: ask, never overwrite. */
export function ChoiceDialog({ choices, last, onKeep, onNew, onClose }: { choices: StartChoices; last: Plan; onKeep: () => void; onNew: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const btn = "min-h-11 w-full rounded-lg px-4 py-2 text-sm font-bold";
  return (
    <dialog ref={ref} aria-labelledby="auswahl-titel" onClose={onClose} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-float bg-paper p-7 text-ink shadow-3 backdrop:bg-ink/60">
      <h2 id="auswahl-titel" className="text-h3 font-bold">
        Neues Bad beginnen?
      </h2>
      <p className="mt-3 text-sm">
        Sie haben in diesem Browser schon eine Planung: <strong>{last.name}</strong>. Möchten Sie mit Ihrer Auswahl ein neues Bad beginnen?
      </p>
      <p className="mt-2 text-sm text-schiefer">Ihre Auswahl: {choiceText(choices)}. Die vorhandene Planung bleibt auf dem Startbildschirm erhalten.</p>
      <div className="mt-6 space-y-2">
        <button type="button" className={`${btn} bg-red text-paper`} onClick={onNew}>
          Neues Bad mit dieser Auswahl
        </button>
        <button type="button" className={`${btn} border border-stone-300 hover:border-ink`} onClick={onKeep}>
          „{last.name}“ weiterplanen
        </button>
      </div>
    </dialog>
  );
}
