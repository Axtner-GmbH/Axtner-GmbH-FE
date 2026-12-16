"use client";

import { Icon } from "@/components/ui/Icon";
import { openConsentSettings } from "@/lib/consent/store";

export function ConsentSettingsButton() {
  return (
    <button type="button" onClick={() => openConsentSettings(true)} className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
      Einstellungen öffnen
    </button>
  );
}

/** Icon version for the contact bar in the page margin (layout/Chrome.tsx). */
export function CookieSettingsIcon({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => openConsentSettings(true)} aria-label="Cookie-Einstellungen" title="Cookie-Einstellungen" className={className}>
      <Icon name="cookie" className="size-5" />
    </button>
  );
}
