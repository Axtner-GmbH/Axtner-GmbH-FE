"use client";

import type { ReactNode } from "react";
import { setConsent, useConsent, type ConsentCategory } from "@/lib/consent/store";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/**
 * Renders children only after consent for `category`. Otherwise shows a placeholder
 * with an "activate" button – never a blank area (audit finding 3).
 */
export function ConsentGate({
  category,
  service,
  children,
  className,
  dark,
}: {
  category: ConsentCategory;
  service: string;
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  const consent = useConsent();
  if (consent.categories[category]) return <>{children}</>;
  return (
    <div className={cn("grid place-items-center rounded-card p-6 text-center", dark ? "bg-ink-800 text-keramik" : "bg-kalk text-ink", className)}>
      <div className="max-w-sm">
        <p className="font-bold">{service} ist deaktiviert</p>
        <p className={cn("mt-2 text-sm", dark ? "text-keramik/80" : "text-schiefer")}>
          Beim Laden werden Daten an den Anbieter übertragen. Mit einem Klick stimmen Sie der Kategorie „
          {category === "functional" ? "Funktional" : category === "analytics" ? "Statistik" : "Marketing"}“ zu.
        </p>
        <button type="button" onClick={() => setConsent({ [category]: true })} className={buttonClass(dark ? "light" : "dark", "mt-4 px-5 py-3")}>
          {service} aktivieren
        </button>
      </div>
    </div>
  );
}
