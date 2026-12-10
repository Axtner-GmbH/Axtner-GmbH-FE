import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { SectionTitle } from "./SectionTitle";

export const planningTools = [
  { id: "3d-planer", title: "3D Planer", text: "Bad oder ganze Wohnung in 3D planen, einrichten und direkt anfragen.", href: "/leistungen/planungshilfen/3d-planer", art: "cube" as const },
  { id: "heizungsanfrage-assistent", title: "Heizungsanfrage-Assistent", text: "In drei Schritten zur passenden Heizungsanfrage.", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", art: "flame" as const },
  { id: "bad-budgetkalkulator", title: "Ihr Bad-Budgetkalkulator", text: "Unverbindlichen Preisrahmen für Ihr neues Bad berechnen.", href: "/leistungen/planungshilfen/bad-budgetkalkulator", art: "drop" as const },
  { id: "klima-planer", title: "Klima-Planer", text: "Raumgröße eingeben, in 3D ansehen und die Zahl der Klimageräte abschätzen.", href: "/leistungen/planungshilfen/klima-planer", art: "wind" as const },
  { id: "elements-plus", title: "Virtueller Showroom", text: "Badstile, Marken und Produkte entdecken.", href: "/leistungen/planungshilfen/elements-plus", art: "sun" as const },
];

/** Flow colour per tool: water for Bad, heat for Heizung (signature element). */
const STRIPE = { cube: "bg-wasser", flame: "bg-kupfer", drop: "bg-wasser", wind: "bg-wasser", sun: "bg-eiche" } as const;
const ICON = { cube: "cube", flame: "flame", drop: "bath", wind: "wind", sun: "spark" } as const;

export function PlanningTools({ heading, exclude = [] }: { heading: string; exclude?: string[] }) {
  const tools = planningTools.filter((t) => !exclude.includes(t.id));
  return (
    <section className="section-y bg-kalk">
      <div className="container-x">
        <SectionTitle eyebrow="Planungshilfen" title={heading} />
        <ul className={`rise mt-14 grid gap-4 sm:grid-cols-2 ${tools.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {tools.map((t) => (
            <li key={t.id}>
              <Link
                href={t.href}
                className="group relative flex h-full flex-col overflow-hidden rounded-card border border-fuge bg-keramik p-7 pt-8 transition-colors duration-(--duration-micro) hover:border-schiefer"
              >
                <span aria-hidden className={`absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] transition-transform duration-(--duration-medium) ease-(--ease-flow) group-hover:scale-x-100 ${STRIPE[t.art]}`} />
                <Icon name={ICON[t.art]} className="size-8 text-schiefer" />
                <h3 className="mt-8 text-h3 font-bold">{t.title}</h3>
                <p className="mt-2 flex-1 text-schiefer">{t.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  Starten
                  <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                    <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          <Link href="/leistungen/planungshilfen" className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
            Alle Planungshilfen im Überblick
          </Link>
          <Link href="/rechner" className="font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
            Rechner für Kosten, Förderung und Heizlast
          </Link>
        </p>
      </div>
    </section>
  );
}
