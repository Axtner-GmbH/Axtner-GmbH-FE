"use client";

import { useEffect } from "react";
import { useConsent } from "@/lib/consent/store";

/**
 * Core Web Vitals – self-hosted npm package (no unpkg.com, audit finding 9),
 * loaded and reported only after "Statistik" consent. Sends to our own /api/vitals.
 */
export function WebVitals() {
  const consent = useConsent();
  const allowed = consent.answered && consent.categories.analytics;

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    import("web-vitals").then(({ onCLS, onINP, onLCP, onFCP, onTTFB }) => {
      if (cancelled) return;
      const send = (m: { name: string; value: number; rating: string; id: string }) => {
        const body = JSON.stringify({ name: m.name, value: m.value, rating: m.rating, id: m.id, path: location.pathname });
        if (!navigator.sendBeacon?.("/api/vitals", body)) fetch("/api/vitals", { method: "POST", body, keepalive: true });
      };
      onCLS(send);
      onINP(send);
      onLCP(send);
      onFCP(send);
      onTTFB(send);
    });
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  return null;
}
