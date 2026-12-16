import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { img } from "@/content/images";
import { KarriereLaufband } from "./KarriereLaufband";

const ART = { FULL_TIME: "Vollzeit", PART_TIME: "Teilzeit" } as const;

/**
 * Home › Karriere: the one red, full-bleed section of the page. Running headline, a photo with one sentence and the
 * number of open positions, and every open position as a white card (role, full or part time).
 * Only data from the job openings is shown; benefits stay on the job pages until Axtner confirms them.
 * White on #CB241E is 5.5:1 (AA for normal text); focus rings are white.
 */
export function KarriereBand({ jobs, heading, text }: { jobs: { slug: string; title: string; employmentType: keyof typeof ART }[]; heading: string; text: string }) {
  if (jobs.length === 0) return null;
  const count = jobs.length === 1 ? "Derzeit ist eine Stelle ausgeschrieben." : `Derzeit sind ${jobs.length} Stellen ausgeschrieben.`;
  return (
    <section aria-labelledby="karriere-titel" className="section-y overflow-hidden bg-signal text-white selection:bg-white selection:text-ink">
      <KarriereLaufband heading={heading} />
      <div className="container-x mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[1fr_1.9fr] lg:gap-12">
        <div data-anim="up" className="flex flex-col">
          <Img
            image={img("jobs", "Team-Fahrzeug und Werkzeugkoffer vor einer Werkstatt", "4:3")}
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="aspect-[16/10] rounded-card shadow-3"
            imgClassName="parallax-img"
          />
          <p className="mt-6 text-lead font-semibold">{text}</p>
          <p className="mt-1 text-lg">{count}</p>
          <Link
            href="/ueber-uns/jobs"
            className="btn-squash mt-6 inline-flex min-h-12 items-center gap-2 self-start rounded-chip bg-ink px-6 font-bold text-white transition-colors duration-(--duration-short) hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Alle Stellen ansehen
            <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
        <ul data-stagger="scale" className="grid content-start gap-3 sm:grid-cols-2">
          {jobs.map((j) => (
            <li key={j.slug} className="flex">
              <Link
                href={`/${j.slug}`}
                className="group flex w-full items-center justify-between gap-4 rounded-card bg-white px-5 py-4 text-ink shadow-2 lift transition-shadow duration-(--duration-short) hover:shadow-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span>
                  <span className="block text-lg font-bold leading-snug">{j.title}</span>
                  <span className="mt-1 inline-block rounded-chip border border-ink/20 px-2 py-0.5 text-xs font-bold uppercase tracking-[0.1em] text-ink-700">{ART[j.employmentType]}</span>
                </span>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-kalk text-signal transition-colors duration-(--duration-short) group-hover:bg-signal group-hover:text-white">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
