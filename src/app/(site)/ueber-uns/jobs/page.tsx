import Link from "next/link";
import { getJobs, getSettings } from "@/lib/data";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { pageMeta } from "@/content/pages/misc";
import { img } from "@/content/images";
import { SektionHero } from "@/components/ueber-uns/SektionHero";
import { SectionTitle } from "@/components/blocks/SectionTitle";
import { JsonLd } from "@/components/seo/JsonLd";
import { JobApplyForm } from "@/components/forms/JobApplyForm";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/ui/Icon";

export const metadata = pageMetadata({ ...pageMeta.jobs, path: "/ueber-uns/jobs" });

const employment = { FULL_TIME: "Vollzeit", PART_TIME: "Teilzeit" } as const;

export default async function JobsPage() {
  const [jobs, settings] = await Promise.all([getJobs(), getSettings()]);
  const buero = (title: string) => /kaufm/i.test(title);
  const groups = [
    { title: "Im Handwerk", jobs: jobs.filter((j) => !buero(j.title)) },
    { title: "Im Büro", jobs: jobs.filter((j) => buero(j.title)) },
  ].filter((g) => g.jobs.length > 0);
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Über uns", href: "/ueber-uns" },
    { name: "Jobs", href: "/ueber-uns/jobs" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <SektionHero
        id="jobs"
        crumbs={crumbs}
        h1={`Jobs in ${settings.city}`}
        lines={[`Jobs in ${settings.city}.`, "Ihr Platz in unserem Team."]}
        text="Arbeiten bei Axtner GmbH: ein Familienbetrieb mit Tradition, modernen Projekten und einem Team, das zusammenhält."
        image={img("jobs", "Team-Fahrzeug und Werkzeugkoffer vor einer Werkstatt")}
        ctas={[
          { label: "Offene Stellen ansehen", href: "#stellen" },
          { label: "Direkt bewerben", href: "#bewerbung" },
        ]}
      />

      {/* the job page answered in four facts, all from this page */}
      <section aria-label="Kurz zu den Jobs" className="border-b border-fuge bg-keramik py-10">
        <dl className="container-x grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: `${jobs.length} offene Stellen`, label: "im Handwerk und im Büro" },
            { value: settings.city, label: "Arbeitsort und Firmensitz" },
            { value: "Ohne Anschreiben", label: "das Kurzformular reicht" },
            { value: "Initiativ", label: "bewerben Sie sich auch ohne passende Anzeige" },
          ].map((f) => (
            <div key={f.value} className="border-l-2 border-signal pl-4">
              <dt className="figure text-xl font-bold">{f.value}</dt>
              <dd className="mt-1 text-sm text-ink-700">{f.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="stellen" className="section-y">
        <div className="container-x">
          <SectionTitle title="Unsere offenen Stellen" />
          {/* grouped by where the work happens; every card is a real link to the job page (finding 8) */}
          {groups.map((g) => (
            <div key={g.title} className="mt-12">
              <h3 className="flex items-baseline gap-3 text-xl font-bold">
                {g.title}
                <span className="text-base font-semibold text-ink-700">{g.jobs.length} {g.jobs.length === 1 ? "Stelle" : "Stellen"}</span>
              </h3>
              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {g.jobs.map((j) => (
                  <li key={j.slug}>
                    <Link
                      href={`/${j.slug}`}
                      className="group flex h-full flex-col rounded-card bg-white p-6 ring-1 ring-fuge transition-[transform,box-shadow] duration-(--duration-medium) ease-(--ease-settle) hover:-translate-y-1 hover:shadow-2 motion-reduce:transition-none md:p-7"
                    >
                      <span className="flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-chip bg-kalk px-2 py-1">{employment[j.employmentType]}</span>
                        <span className="rounded-chip bg-kalk px-2 py-1">{settings.city}</span>
                      </span>
                      <span className="mt-4 text-xl font-bold leading-snug underline decoration-transparent decoration-2 underline-offset-4 transition-[text-decoration-color] group-hover:decoration-signal">{j.title}</span>
                      <ul className="mt-3 grid gap-1.5 text-sm text-ink-700">
                        {j.tasks.slice(0, 2).map((task) => (
                          <li key={task} className="flex gap-2">
                            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-wasser" />
                            {task}
                          </li>
                        ))}
                      </ul>
                      <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-signal-700">
                        Stelle ansehen
                        <svg aria-hidden viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) group-hover:translate-x-1">
                          <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section-y bg-kalk">
        <div className="container-x">
          <SectionTitle title="Das bieten wir Ihnen" />
          <ul className="mt-12 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {jobs[0].benefits.map((b) => (
              <li key={b} className="flex gap-4 border-t border-fuge pt-5">
                <Icon name="check" className="shrink-0 text-wasser" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <SectionTitle title="In drei Schritten ins Team" />
            <p className="measure mt-6 text-lg text-schiefer">
              Kurze Wege, klare Absprachen und ein Team, das sich gegenseitig hilft. Neue Kolleginnen und Kollegen arbeiten sich mit
              erfahrenen Monteuren ein.
            </p>
            <ol className="mt-10 grid gap-6">
              {[
                { title: "Kurzformular ausfüllen", text: "Ein paar Angaben zu Ihnen und zur gewünschten Stelle – ein Anschreiben brauchen Sie nicht." },
                { title: "Wir melden uns", text: "Wir lesen Ihre Bewerbung persönlich und behandeln sie vertraulich." },
                { title: "Persönlich kennenlernen", text: "Alles Weitere besprechen wir in einem Gespräch bei uns in " + settings.city + "." },
              ].map((step, i) => (
                <li key={step.title} className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="figure grid size-11 place-items-center rounded-full bg-ink font-bold text-keramik">{i + 1}</span>
                  <div>
                    <h3 className="font-bold">{step.title}</h3>
                    <p className="mt-1 text-ink-700">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-h3 font-bold">Sie möchten noch etwas wissen?</h2>
            <div className="mt-4">
              <Accordion
                defaultOpen={null}
                items={[
                  { title: "Ihre Bewerbung behandeln wir vertraulich", content: "Ihre Daten nutzen wir ausschließlich für das Bewerbungsverfahren und geben sie nicht weiter." },
                  { title: "Brauche ich ein Anschreiben?", content: "Nein. Unser Kurzformular reicht völlig – den Rest besprechen wir persönlich." },
                  { title: "Kann ich mich auch initiativ bewerben?", content: "Ja, tragen Sie einfach Ihren Wunschberuf in das Feld „Bewerbung als“ ein." },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section id="bewerbung" className="section-y scroll-mt-24 bg-kalk">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <SectionTitle title="Wir freuen uns auf Ihre Bewerbung" intro="Ihr neuer Job: in vier kurzen Schritten beworben." />
          <JobApplyForm />
        </div>
      </section>
    </>
  );
}
