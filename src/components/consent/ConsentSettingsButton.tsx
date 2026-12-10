"use client";

import { openConsentSettings } from "@/lib/consent/store";

export function ConsentSettingsButton() {
  return (
    <button type="button" onClick={() => openConsentSettings(true)} className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
      Einstellungen öffnen
    </button>
  );
}
