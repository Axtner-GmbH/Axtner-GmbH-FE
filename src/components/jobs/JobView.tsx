import { notFound } from "next/navigation";
import { getJob, getSettings } from "@/lib/data";
import { breadcrumbLd, jobLd, pageMetadata } from "@/lib/seo";
import { SektionHero } from "@/components/ueber-uns/SektionHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { JobApplyForm } from "@/components/forms/JobApplyForm";
import { Icon } from "@/components/ui/Icon";
import { img } from "@/content/images";

export async function jobMetadata(slug: string) {
  const job = await getJob(slug);
  if (!job) return {};
  /* keyword map: "<Stelle> – Job in Bad Wörishofen | Axtner", short form when that would exceed 60 characters. */
  const long = `${job.title} – Job in Bad Wörishofen | Axtner`;
  const title = long.length <= 60 ? long : `${job.title} – Job | Axtner`;
  return pageMetadata({ title, description: job.description, path: `/${job.slug}` });
}

export async function JobView({ slug }: { slug: string }) {
  const [job, settings] = await Promise.all([getJob(slug), getSettings()]);
  if (!job) notFound();
  const crumbs = [
    { name: "Home", href: "/" },
    { name: "Über uns", href: "/ueber-uns" },
    { name: "Jobs", href: "/ueber-uns/jobs" },
    { name: job.title, href: `/${job.slug}` },
  ];
  const lists = [
    { title: "Ihre Aufgaben", items: job.tasks, icon: "wrench" as const },
    { title: "Ihr Profil", items: job.profile, icon: "users" as const },
    { title: "Das bieten wir Ihnen", items: job.benefits, icon: "check" as const },
  ];
  return (
    <>
      <JsonLd data={[jobLd(job, settings), breadcrumbLd(crumbs)]} />
<SektionHero
        id="job"
        crumbs={crumbs}
        h1={`${job.title} in ${settings.city}`}
        lines={[job.title, `Ihr Job in ${settings.city}.`]}
        text={job.intro}
        image={img("ueber-uns-werkstatt", "Hände eines Installateurs beim Verpressen eines Rohrs", "4:3")}
        ctas={[
          { label: "Jetzt bewerben", href: "#bewerbung" },
          { label: "Alle Stellen", href: "/ueber-uns/jobs" },
        ]}
      >
        <ul className="flex flex-wrap gap-2 text-sm font-semibold">
          {[job.employmentType === "PART_TIME" ? "Teilzeit" : "Vollzeit", settings.city, "Ohne Anschreiben"].map((f) => (
            <li key={f} className="rounded-chip border border-keramik/25 px-3 py-1.5">
              {f}
            </li>
          ))}
        </ul>
      </SektionHero>
      <section className="section-y">
        <div className="container-x grid gap-x-8 gap-y-12 md:grid-cols-3">
          {lists.map((l) => (
            <div key={l.title} className="border-t-2 border-ink pt-6">
              <Icon name={l.icon} className="text-schiefer" />
              <h2 className="mt-4 text-h3 font-bold">{l.title}</h2>
              <ul className="mt-5 space-y-3">
                {l.items.map((it) => (
                  <li key={it} className="flex gap-3">
                    <Icon name="check" className="mt-0.5 size-5 shrink-0 text-ink" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="section-y pt-0">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-h2 font-bold">So läuft Ihre Bewerbung ab</h2>
            <p className="mt-5 text-lead text-schiefer">
              Seit {settings.foundedYear} arbeiten wir als Handwerksbetrieb in {settings.city}. Bei uns bewerben Sie sich ohne Anschreiben und ohne lange Wartezeit.
            </p>
          </div>
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {[
              { t: "Kurzbewerbung senden", d: "Formular unten ausfüllen – Lebenslauf und Zeugnisse können Sie später nachreichen." },
              { t: "Wir melden uns", d: "Wir sehen uns Ihre Angaben an und rufen Sie für ein erstes Gespräch an." },
              { t: "Kennenlernen", d: "Persönliches Gespräch im Betrieb in Bad Wörishofen – gern mit Blick in Werkstatt und Fahrzeug." },
              { t: "Start", d: "Eintrittsdatum, Einarbeitung und Ausstattung besprechen wir gemeinsam." },
            ].map((step, i) => (
              <li key={step.t} className="relative border-t-[3px] border-fuge pt-6">
                <span aria-hidden className="absolute -top-[9px] left-0 size-3.5 rounded-chip border-2 border-kupfer bg-keramik" />
                <p className="figure text-sm text-schiefer">Schritt {i + 1}</p>
                <h3 className="mt-2 text-lg font-bold">{step.t}</h3>
                <p className="mt-2 text-ink-700">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="bewerbung" className="section-y scroll-mt-28 bg-kalk">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-h2 font-bold">Wir freuen uns auf Ihre Bewerbung</h2>
            <p className="mt-5 text-lead text-schiefer">In unter zwei Minuten beworben – ohne Anschreiben. Ihre Bewerbung behandeln wir vertraulich.</p>
            <p className="mt-8 font-semibold">
              Fragen? Rufen Sie uns an:{" "}
              <a href={settings.phoneHref} className="tabular-nums text-wasser underline underline-offset-4">
                {settings.phone}
              </a>
            </p>
          </div>
          <JobApplyForm jobTitle={job.title} />
        </div>
      </section>
    </>
  );
}
