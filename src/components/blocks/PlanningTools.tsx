import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { SectionTitle } from "./SectionTitle";

export const planningTools = [
  { id: "3d-planer", title: "3D-Planer", text: "Bad oder ganze Wohnung in 3D planen, einrichten und direkt anfragen.", href: "/leistungen/planungshilfen/3d-planer", art: "cube" as const, start: "Bad oder Wohnung planen" },
  { id: "heizungsanfrage-assistent", title: "Heizungsanfrage-Assistent", text: "Drei Fragen zu Haus und Zeitplan, danach Ihre Kontaktdaten.", href: "/leistungen/planungshilfen/heizungsanfrage-assistent", art: "flame" as const, start: "Heizung anfragen" },
  { id: "bad-budgetkalkulator", title: "Ihr Bad-Budgetkalkulator", text: "Unverbindlichen Preisrahmen für Ihr neues Bad berechnen.", href: "/leistungen/planungshilfen/bad-budgetkalkulator", art: "drop" as const, start: "Budget berechnen" },
  { id: "klima-planer", title: "Klima-Planer", text: "Raumgröße eingeben, in 3D ansehen und die Zahl der Klimageräte abschätzen.", href: "/leistungen/planungshilfen/klima-planer", art: "wind" as const, start: "Klimageräte abschätzen" },
  { id: "elements-plus", title: "Virtueller Showroom", text: "Badstile, Marken und Produkte entdecken.", href: "/leistungen/planungshilfen/elements-plus", art: "sun" as const, start: "Showroom ansehen" },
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
        <ul className={`rise mt-8 grid max-sm:border-t max-sm:border-fuge sm:mt-14 sm:grid-cols-2 sm:gap-4 ${tools.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {tools.map((t) => (
            <li key={t.id} className="max-sm:border-b max-sm:border-fuge">
              <Link
                href={t.href}
                className="group relative flex h-full flex-col overflow-hidden transition-colors duration-(--duration-micro) max-sm:grid max-sm:grid-cols-[2rem_1fr_auto] max-sm:items-center max-sm:gap-x-4 max-sm:py-4 sm:rounded-card sm:border sm:border-fuge sm:bg-keramik sm:p-7 sm:pt-8 sm:hover:border-schiefer"
              >
                <span aria-hidden className={`absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] transition-transform duration-(--duration-medium) ease-(--ease-flow) group-hover:scale-x-100 max-sm:hidden ${STRIPE[t.art]}`} />
                <Icon name={ICON[t.art]} className="size-7 text-schiefer sm:size-8" />
                <div className="flex flex-1 flex-col">
                  <h3 className="text-lg font-bold sm:mt-8 sm:text-h3">{t.title}</h3>
                  <p className="mt-0.5 flex-1 text-schiefer sm:mt-2">{t.text}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink sm:mt-6">
                  <span className="max-sm:sr-only">{t.start}</span>
                  <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover:translate-x-1" aria-hidden>
                    <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex flex-wrap gap-x-8 gap-y-1 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center sm:mt-10">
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
