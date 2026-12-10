"use client";

import { ConsentGate } from "@/components/consent/ConsentGate";

/** Google Maps iframe – loaded only after "Funktional" consent. */
export function MapEmbed({ query, className }: { query: string; className?: string }) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  return (
    <ConsentGate category="functional" service="Google Maps" className={className}>
      <iframe
        title={`Karte: ${query}`}
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={className}
        style={{ border: 0, filter: "grayscale(1) contrast(1.1)" }}
      />
    </ConsentGate>
  );
}
