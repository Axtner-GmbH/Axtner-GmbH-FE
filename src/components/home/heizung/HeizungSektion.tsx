import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { heizung as c } from "@/content/home/heizung";

/** Home › Heizung: three systems as cards, the three steps of a modernisation, the funding note and the brands. */
export function HeizungSektion() {
  return (
    <section className="section-y bg-kalk" aria-labelledby="heizung-titel">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-schiefer">
              <span aria-hidden className="h-0.5 w-8 bg-signal" />
              Heizung
            </p>
            <h2 id="heizung-titel" className="mt-3 text-h2 font-bold">
              {c.title}
            </h2>
            <p className="mt-3 text-lg text-ink-700">{c.intro}</p>
          </div>
          <LinkButton href={c.more.href} variant="outline">
            {c.more.label}
          </LinkButton>
        </div>

        <ul className="mt-7 grid gap-5 md:grid-cols-3">
          {c.systeme.map((s) => (
            <li key={s.title} className="flex">
              <Link href={s.link.href} className="group flex w-full flex-col overflow-hidden rounded-card bg-white shadow-1 ring-1 ring-fuge transition-shadow duration-(--duration-short) hover:shadow-2 hover:ring-ink">
                <Img
                  image={s.image}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  className="aspect-[5/2]"
                  imgClassName="transition-transform duration-(--duration-scene) ease-(--ease-flow) group-hover:scale-[1.05] motion-reduce:transition-none"
                />
                <div className="flex grow flex-col p-5">
                  <h3 className="text-h3 font-bold">{s.title}</h3>
                  <p className="mt-2 text-ink-700">{s.text}</p>
                  <span className="mt-auto flex items-center gap-2 pt-3 font-bold">
                    <span className="underline decoration-signal decoration-2 underline-offset-8">{s.link.label}</span>
                    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" className="size-4 text-signal transition-transform duration-(--duration-short) group-hover:translate-x-1">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-card bg-white p-6 shadow-1 ring-1 ring-fuge sm:p-7">
            <h3 className="text-h3 font-bold">{c.ablauf.title}</h3>
            <ol className="mt-4 grid gap-6 sm:grid-cols-3">
              {c.ablauf.steps.map((st, i) => (
                <li key={st.title} className="border-t-2 border-ink pt-3">
                  <p className="flex items-baseline gap-3 font-bold leading-snug">
                    <span aria-hidden className="figure text-2xl leading-none text-signal">
                      {i + 1}
                    </span>
                    {st.title}
                  </p>
                  <p className="mt-1 text-sm text-ink-700">{st.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <LinkButton href={c.cta.href}>{c.cta.label}</LinkButton>
              <p className="text-sm text-schiefer">{c.cta.hint}</p>
            </div>
          </div>

          <div className="flex flex-col rounded-card bg-ink p-6 text-keramik sm:p-7">
            <h3 className="text-h3 font-bold">{c.foerderung.title}</h3>
            <p className="mt-3 text-keramik/90">{c.foerderung.text}</p>
            <Link href={c.foerderung.link.href} className="mt-3 inline-flex min-h-11 items-center self-start font-semibold underline decoration-signal decoration-2 underline-offset-8 hover:decoration-keramik">
              {c.foerderung.link.label}
            </Link>
            <div className="mt-auto border-t border-keramik/20 pt-3">
              <p className="text-sm text-keramik/80">{c.marken.text}</p>
              <p className="flex flex-wrap gap-x-5 text-xl font-bold tracking-tight">
                {c.marken.names.map((n) => (
                  <Link key={n} href={c.marken.href} className="inline-flex min-h-11 items-center hover:underline hover:underline-offset-4">
                    {n}
                  </Link>
                ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
