"use client";

import { useSyncExternalStore } from "react";
import type { OpeningHours } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * Live "open now" line from the regular opening hours (Europe/Berlin, whatever the visitor's time zone).
 * Rendered on the client only (the server HTML is cached and must not freeze a time).
 * Public holidays are not known here: the wording stays with the regular hours.
 */
const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT: Record<string, string> = { Monday: "Mo", Tuesday: "Di", Wednesday: "Mi", Thursday: "Do", Friday: "Fr", Saturday: "Sa", Sunday: "So" };

function status(hours: OpeningHours[]) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday");
  const now = `${get("hour")}:${get("minute")}`;
  const slot = (d: string) => hours.find((h) => h.dayOfWeek.includes(d) && h.opens && h.closes);
  const today = slot(day);
  if (today && now >= today.opens! && now < today.closes!) return `1|Jetzt geöffnet bis ${today.closes} Uhr`;
  if (today && now < today.opens!) return `0|Öffnet heute um ${today.opens} Uhr`;
  const start = WEEK.indexOf(day);
  for (let i = 1; i <= 7; i++) {
    const d = WEEK[(start + i) % 7];
    const s = slot(d);
    if (s) return `0|Öffnet ${i === 1 ? "morgen" : SHORT[d]} um ${s.opens} Uhr`;
  }
  return "";
}

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 30_000);
  return () => clearInterval(id);
};

export function OpenStatus({ hours, className }: { hours: OpeningHours[]; className?: string }) {
  const value = useSyncExternalStore(
    subscribe,
    () => status(hours),
    () => "",
  );
  if (!value) return null;
  const open = value.startsWith("1");
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span aria-hidden className="relative grid size-2 place-items-center">
        {open && <span className="absolute size-2 rounded-full bg-wasser motion-safe:animate-ping" />}
        <span className={cn("size-2 rounded-full", open ? "bg-wasser" : "border border-schiefer")} />
      </span>
      {value.slice(2)}
    </span>
  );
}
