import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { buttonClass } from "@/components/ui/Button";
import { img } from "@/content/images";
import { KarriereLaufband } from "./KarriereLaufband";

const ART = { FULL_TIME: "Vollzeit", PART_TIME: "Teilzeit" } as const;
/** openings shown straight away on phones */
const ERSTE = 4;

type Stelle = { slug: string; title: string; employmentType: keyof typeof ART };

function StellenKarte({ job }: { job: Stelle }) {
  return (
    <Link
      href={`/${job.slug}`}
      className="group lift flex w-full items-center justify-between gap-4 rounded-card bg-white px-4 py-3 text-ink shadow-1 transition-shadow duration-(--duration-short) hover:shadow-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-5"
    >
      <span>
        <span className="block font-bold leading-snug lg:text-lg">{job.title}</span>
        <span className="mt-0.5 block text-sm text-ink-700">{ART[job.employmentType]}</span>
      </span>
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-kalk text-signal transition-colors duration-(--duration-short) group-hover:bg-signal group-hover:text-white">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}

/**
 * Home › Karriere: the one red, full-bleed section of the page. Running headline, a photo with one sentence and the
 * number of open positions, and every open position as a white card (role, full or part time). Phones show the first
 * four and open the rest on request, so the list does not take a whole screen of scrolling.
 * Only data from the job openings is shown; benefits stay on the job pages until Axtner confirms them.
 * White on #CB241E is 5.5:1 (AA for normal text); focus rings are white.
 */
export function KarriereBand({ jobs, heading, text }: { jobs: Stelle[]; heading: string; text: string }) {
  if (jobs.length === 0) return null;
  const count = jobs.length === 1 ? "Derzeit ist eine Stelle ausgeschrieben." : `Derzeit sind ${jobs.length} Stellen ausgeschrieben.`;
  return (
    <section aria-labelledby="karriere-titel" data-leitung-sperre className="section-y overflow-hidden bg-signal text-white selection:bg-white selection:text-ink">
      <KarriereLaufband heading={heading} />
      <div className="container-x mt-5 grid gap-6 lg:mt-7 lg:grid-cols-[1fr_1.9fr] lg:gap-12">
        <div data-anim="up" className="flex flex-col">
          <Img
            image={img("jobs", "Team-Fahrzeug und Werkzeugkoffer vor einer Werkstatt", "4:3")}
            sizes="(min-width: 1024px) 30vw, 100vw"
            className="aspect-[16/8] rounded-card shadow-2 lg:aspect-[16/10]"
            imgClassName="parallax-img"
          />
          <p className="mt-4 text-lead font-semibold">{text}</p>
          <p className="mt-1 text-lg">{count}</p>
          <Link
            href="/ueber-uns/jobs"
            className={buttonClass("dark", "mt-4 self-start before:bg-white hover:text-ink focus-visible:text-ink focus-visible:outline-white")}
          >
            Alle Stellen ansehen
            <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
        <div>
          <ul data-stagger="scale" className="grid content-start gap-3 sm:grid-cols-2">
            {jobs.map((j, i) => (
              <li key={j.slug} className={i >= ERSTE ? "hidden md:flex" : "flex"}>
                <StellenKarte job={j} />
              </li>
            ))}
          </ul>
          {jobs.length > ERSTE && (
            <details className="group/mehr mt-3 md:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-card border border-white/70 px-4 font-semibold group-open/mehr:hidden focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                {jobs.length - ERSTE === 1 ? "Eine weitere Stelle zeigen" : `${jobs.length - ERSTE} weitere Stellen zeigen`}
              </summary>
              <ul className="grid gap-3">
                {jobs.slice(ERSTE).map((j) => (
                  <li key={j.slug} className="flex">
                    <StellenKarte job={j} />
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
