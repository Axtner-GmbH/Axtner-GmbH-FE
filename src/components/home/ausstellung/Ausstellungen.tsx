import type { ReactNode } from "react";
import type { Showroom } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { FotoPlatz } from "../story/FotoPlatz";
import { Pruefen } from "../story/Pruefen";
import { Kippbild } from "./Kippbild";

/** Maps search for the showroom (name plus city, the city only once). No address is invented. */
function routeHref(s: Showroom) {
  const query = s.name.toLowerCase().includes(s.city.toLowerCase()) ? s.name : `${s.name} ${s.city}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

const link = "inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2";

/**
 * Showrooms: per location a photo slot that tilts with the cursor, the city as large type, the name and a route link.
 * Address, opening hours and photos are not confirmed yet and stay marked [PRÜFEN]; there is no open/closed status
 * until real hours exist. `children`: the consent-gated map, mounted by the page.
 */
export function Ausstellungen({ showrooms, children, className }: { showrooms: Showroom[]; children?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <ul className="border-t border-ink">
        {showrooms.map((s, i) => (
          <li key={s.city} className="grid items-center gap-x-16 gap-y-8 border-b border-fuge py-10 lg:grid-cols-2 lg:py-14">
            <Kippbild className={cn("aspect-[3/2] w-full", i % 2 === 1 && "lg:order-2")}>
              <FotoPlatz motif={i % 2 === 0 ? 2 : 1} className="size-full shadow-(--shadow-2)" />
            </Kippbild>
            <div>
              <h3 className="text-display-xl font-bold">{s.city}</h3>
              <p className="mt-4 text-lg font-semibold">{s.name}</p>
              <p className="mt-3">
                <Pruefen>Adresse und Öffnungszeiten</Pruefen>
              </p>
              <p className="mt-5 flex flex-wrap gap-x-8">
                <a href={routeHref(s)} target="_blank" rel="noopener noreferrer" className={link}>
                  Route planen
                  <span className="sr-only">
                    {" "}
                    zur {s.name} (öffnet in neuem Tab)
                  </span>
                </a>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                    Website der Ausstellung
                    <span className="sr-only"> {s.city} (öffnet in neuem Tab)</span>
                  </a>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {children && <div className="mt-10 lg:mt-14">{children}</div>}
    </div>
  );
}
