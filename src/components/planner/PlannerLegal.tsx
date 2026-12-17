"use client";

import { LegalLinks } from "@/components/legal/LegalLinks";
import { openConsentSettings } from "@/lib/consent/store";
import { cn } from "@/lib/utils";

/** The planner has no site footer: legal pages and cookie settings stay reachable here. */
export function PlannerLegal({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 text-xs text-schiefer", className)}>
      <LegalLinks className="[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center" />
      <button type="button" onClick={() => openConsentSettings(true)} className="min-h-11 underline-offset-4 hover:underline">
        Cookie-Einstellungen
      </button>
    </div>
  );
}
