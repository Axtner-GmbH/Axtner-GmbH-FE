import Link from "next/link";
import { ViewTransition } from "react";
import { Img } from "@/components/ui/Img";
import type { Gewerk, GewerkId } from "@/content/home/leistungen";
import { cn, vtName } from "@/lib/utils";
import { FliesenWelle } from "./FliesenWelle";
import { KupferLeitung } from "./KupferLeitung";
import { LuftPartikel } from "./LuftPartikel";
import styles from "./leistungen.module.css";

/** Pipe colour of the branch above each panel (signature element) and the material tint over the photo. */
const MATERIAL: Record<GewerkId, { drop: string; tint: string }> = {
  bad: { drop: "bg-wasser", tint: styles.tintBad },
  heizung: { drop: "bg-gradient-to-b from-kupfer to-signal", tint: styles.tintHeizung },
  haustechnik: { drop: "bg-gradient-to-b from-wasser to-kupfer", tint: styles.tintHaustechnik },
};

function Material({ id }: { id: GewerkId }) {
  if (id === "bad") return <FliesenWelle />;
  if (id === "heizung") return <KupferLeitung />;
  return <LuftPartikel />;
}

/**
 * Home › Leistungen: three material panels. Bad = ceramic tiles that flip in a wave, Heizung = a copper pipe with a travelling
 * heat glow, Haustechnik = air particles over stone. The text is server-rendered; the expanding behaviour on desktop comes from
 * the `.gewerke` rules in globals.css. Each panel is a heading with a link list and works without hover.
 */
export function LeistungenPanels({ services }: { services: Gewerk[] }) {
  return (
    <ul className="gewerke grid grid-cols-1 gap-6">
      {services.map((s) => (
        <li key={s.href} className="relative min-w-0 lg:pt-10">
          <span aria-hidden className={cn("leitung-drop absolute left-8 top-0 hidden h-10 w-[3px] lg:block", MATERIAL[s.id].drop)} />
          <div data-gewerk={s.id} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-card bg-ink p-6 pt-44 text-keramik lg:h-[36rem] lg:p-8">
            <ViewTransition name={vtName(s.href)}>
              <Img image={s.image} sizes="(min-width: 1024px) 50vw, 100vw" className="gewerk-zoom absolute inset-0 -z-20" />
            </ViewTransition>
            <div aria-hidden className={cn(styles.tint, MATERIAL[s.id].tint)} />
            <Material id={s.id} />
            <p className="text-sm font-semibold text-keramik/85 lg:whitespace-nowrap">{s.question}</p>
            <h3 className="mt-1 text-h2 font-bold">
              <Link href={s.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-keramik">
                {s.title}
              </Link>
            </h3>
            <div className="gewerk-more lg:w-[26rem]">
              <p className="mt-3 max-w-md text-keramik/90">{s.text}</p>
              <p className="mt-3 max-w-md border-l-2 border-keramik/40 pl-3 text-sm text-keramik/90">{s.how}</p>
              <ul className="relative z-10 mt-5 flex flex-wrap gap-2">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex min-h-11 items-center rounded-chip border border-keramik/50 bg-ink/30 px-3 py-2 text-sm font-semibold backdrop-blur-sm transition-colors duration-(--duration-short) hover:border-keramik hover:bg-keramik hover:text-ink focus-visible:outline-keramik"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
