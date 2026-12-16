"use client";

import { MapEmbed } from "@/components/layout/MapEmbed";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { setConsent, useConsent } from "@/lib/consent/store";

/** The Google map after consent; before that a compact note with the button, instead of a large empty area. */
export function Anfahrt({ ziel }: { ziel: string }) {
  const erlaubt = useConsent().categories.functional;
  if (erlaubt) return <MapEmbed query={ziel} className="aspect-[4/3] w-full rounded-card sm:aspect-[2/1]" />;
  return (
    <div className="rounded-card border border-fuge bg-keramik p-6 sm:p-8">
      <p className="flex items-center gap-3 text-h3 font-bold">
        <Icon name="pin" className="shrink-0 text-schiefer" />
        Karte hier anzeigen
      </p>
      <p className="measure mt-3 text-sm leading-relaxed text-schiefer">
        Die Karte kommt von Google Maps. Erst wenn Sie sie laden, werden Daten wie Ihre IP-Adresse an Google übertragen. Damit stimmen Sie der Kategorie „Funktional“ zu. Ändern können Sie das jederzeit in den Cookie-Einstellungen.
      </p>
      <button type="button" onClick={() => setConsent({ functional: true })} className={buttonClass("outline", "mt-5")}>
        Google-Karte laden
      </button>
    </div>
  );
}
