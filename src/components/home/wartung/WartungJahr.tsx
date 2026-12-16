import { LinkButton } from "@/components/ui/Button";
import { wartungContent as c } from "@/content/home/wartung";
import { cn } from "@/lib/utils";
import { WartungDial } from "./WartungDial";
import s from "./wartung.module.css";

/** Home section 11: a year on a dial. The dial is decoration; the text carries the content. */
export function WartungJahr() {
  return (
    <section aria-labelledby="wartung-titel" className={cn("section-y text-keramik", s.ground)}>
      <div className="container-x grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div data-anim="scale">
          <WartungDial months={c.months} className="mx-auto w-full max-w-[17rem] sm:max-w-xs lg:max-w-sm" />
        </div>
        <div data-stagger="up">
          <h2 id="wartung-titel" className="text-h2 font-bold">
            {c.title}
          </h2>
          <p className="measure mt-4 text-lg text-keramik/90">{c.lead}</p>
          <div className="mt-6 grid gap-x-12 gap-y-8 border-t border-keramik/20 pt-6 sm:grid-cols-2">
            <div>
              <h3 className="text-lg font-bold">{c.why.heading}</h3>
              <ul className="mt-3 grid gap-2">
                {c.why.items.map((t) => (
                  <li key={t} className="grid grid-cols-[1.5rem_1fr] gap-x-2 leading-relaxed text-keramik/85">
                    <span aria-hidden className="mt-[0.7em] h-[3px] w-4 rounded-full bg-signal" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold">{c.included.heading}</h3>
              <ul className="mt-3 grid gap-2">
                {c.included.items.map((t) => (
                  <li key={t} className="grid grid-cols-[1.5rem_1fr] gap-x-2 leading-relaxed text-keramik/85">
                    <svg viewBox="0 0 16 16" aria-hidden className="mt-[0.35em] size-4 text-signal" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 8.5l3.5 3.5 7.5-8" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="measure mt-5 text-sm leading-relaxed text-keramik/70">{c.included.note}</p>
          <div className="mt-6">
            <LinkButton href={c.cta.href} className="focus-visible:outline-keramik">
              {c.cta.label}
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
