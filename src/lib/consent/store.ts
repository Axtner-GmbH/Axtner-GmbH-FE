"use client";

import { useSyncExternalStore } from "react";
import { CONSENT_COOKIE as COOKIE, CONSENT_MAX_AGE_DAYS, CONSENT_VERSION } from "./constants";

export { CONSENT_VERSION };

export type ConsentCategory = "necessary" | "functional" | "analytics" | "marketing";

export type ConsentState = {
  answered: boolean;
  version: number;
  timestamp: string | null;
  categories: Record<ConsentCategory, boolean>;
};

export const consentCategories: { id: ConsentCategory; label: string; description: string; services: string[]; required?: boolean }[] = [
  {
    id: "necessary",
    label: "Notwendig",
    description: "Speichert Ihre Datenschutz-Auswahl und sorgt dafür, dass die Website funktioniert.",
    services: ["Datenschutz-Einstellungen (Cookie „axtner_consent“)"],
    required: true,
  },
  {
    id: "functional",
    label: "Funktional",
    description: "Externe Inhalte wie die Google-Maps-Karte auf der Kontaktseite. Erst nach Zustimmung werden Daten an Google übertragen (auch in die USA möglich).",
    services: ["Google Maps (Google Ireland Limited)"],
  },
  {
    id: "analytics",
    label: "Statistik",
    description:
      "Heatmap und Lesestatistik auf unserem eigenen Server: wohin geklickt wird, wie weit Seiten gelesen werden, wo Formulare abgebrochen werden, und die Ladezeiten. So sehen wir, was fehlt oder verbessert werden muss. Nur als Zähler je Seite, ohne Cookies, ohne Kennung, ohne Drittanbieter, ohne Ihre Eingaben.",
    services: ["Heatmap und Lesestatistik (selbst gehostet)", "Web Vitals (selbst gehostet)"],
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Messung des Erfolgs von Werbeanzeigen. Derzeit nicht im Einsatz.",
    services: [],
  },
];

const defaultState: ConsentState = {
  answered: false,
  version: CONSENT_VERSION,
  timestamp: null,
  categories: { necessary: true, functional: false, analytics: false, marketing: false },
};

let state: ConsentState = defaultState;
let loaded = false;
const listeners = new Set<() => void>();

function read(): ConsentState {
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return defaultState;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw.slice(COOKIE.length + 1))) as ConsentState;
    if (parsed.version !== CONSENT_VERSION) return defaultState;
    return { ...defaultState, ...parsed, categories: { ...defaultState.categories, ...parsed.categories, necessary: true } };
  } catch {
    return defaultState;
  }
}

function ensureLoaded() {
  if (!loaded && typeof document !== "undefined") {
    state = read();
    loaded = true;
  }
}

export function setConsent(categories: Partial<Record<ConsentCategory, boolean>>) {
  state = {
    answered: true,
    version: CONSENT_VERSION,
    timestamp: new Date().toISOString(),
    categories: { ...state.categories, ...categories, necessary: true },
  };
  const value = encodeURIComponent(JSON.stringify(state));
  document.cookie = `${COOKIE}=${value}; Path=/; Max-Age=${60 * 60 * 24 * CONSENT_MAX_AGE_DAYS}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  listeners.forEach((l) => l());
}

export function acceptAll() {
  setConsent({ functional: true, analytics: true, marketing: true });
}
export function rejectAll() {
  setConsent({ functional: false, analytics: false, marketing: false });
}

/* Settings dialog open state (shared across components) */
let settingsOpen = false;
export function openConsentSettings(open = true) {
  settingsOpen = open;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Server snapshot: nothing answered (banner not rendered on the server, no layout shift). */
const serverSnapshot = { ...defaultState, answered: true };

export function useConsent() {
  return useSyncExternalStore(
    subscribe,
    () => {
      ensureLoaded();
      return state;
    },
    () => serverSnapshot,
  );
}

export function useConsentSettingsOpen() {
  return useSyncExternalStore(subscribe, () => settingsOpen, () => false);
}

export function hasConsent(category: ConsentCategory) {
  ensureLoaded();
  return state.categories[category];
}
