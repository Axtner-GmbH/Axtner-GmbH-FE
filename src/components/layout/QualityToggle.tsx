"use client";

import { useId } from "react";
import { openConsentSettings } from "@/lib/consent/store";
import { useQualityPreference, type QualityPreference } from "@/lib/motion/tier";
import { cn } from "@/lib/utils";

const options: { value: QualityPreference; label: string }[] = [
  { value: "auto", label: "Automatisch" },
  { value: "reduziert", label: "Reduziert" },
];

/** "Qualität": the visitor can switch the heavy effects off (kept in localStorage, read by `useTier()`). */
export function QualityToggle({ className }: { className?: string }) {
  const id = useId();
  const [quality, setQuality] = useQualityPreference();
  return (
    <div role="group" aria-labelledby={id} className={cn("flex items-center gap-3", className)}>
      <span id={id} className="font-semibold text-ink">
        Qualität
      </span>
      <div className="inline-flex rounded-card border border-fuge bg-keramik p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={quality === o.value}
            onClick={() => setQuality(o.value)}
            className="min-h-11 rounded-[4px] px-3 font-semibold text-schiefer transition-colors duration-(--duration-micro) hover:text-ink aria-pressed:bg-ink aria-pressed:text-keramik"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Footer link that reopens the consent dialog. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => openConsentSettings(true)}
      className={cn("underline decoration-transparent underline-offset-4 hover:text-ink hover:decoration-ink", className)}
    >
      Cookie-Einstellungen
    </button>
  );
}
