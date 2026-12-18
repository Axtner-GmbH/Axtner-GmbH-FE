import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqContent as c } from "@/content/home/faq";
import { faqLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import s from "./faq.module.css";

/**
 * Home section 18: FAQ on native <details> (no JavaScript needed, all answers are in the HTML).
 * FAQPage JSON-LD carries only items with a confirmed, marker-free `ldAnswer`.
 */
export function HomeFaq() {
  const ld = c.items.flatMap((it) => (it.ldAnswer ? [{ question: it.question, answer: it.ldAnswer }] : []));
  return (
    <section aria-labelledby="faq-titel" className="section-y bg-keramik">
      <div className="container-x grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
        <div data-anim="up">
          <h2 id="faq-titel" className="text-h2 font-bold">
            {c.title}
          </h2>
          <p className="measure mt-3 text-lg text-ink-700">{c.intro}</p>
        </div>
        <div data-stagger="up" className={cn("border-y border-fuge", s.list)}>
          {c.items.map((it, i) => (
            <details key={it.id} className={cn("group/faq", i > 0 && "border-t border-fuge", s.item)}>
              <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-6 py-3.5 lg:py-4">
                <h3 className="text-lg font-semibold md:text-xl">{it.question}</h3>
                <svg viewBox="0 0 20 20" aria-hidden className={cn("size-5 shrink-0 text-ink", s.icon)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line className={s.level} x1="3" y1="10" x2="17" y2="10" />
                  <line className={s.upright} x1="10" y1="3" x2="10" y2="17" />
                </svg>
              </summary>
              <div className="measure pb-7 pr-6 text-[1.0625rem] leading-relaxed text-ink-700 md:pr-14">
                {it.answer.map((p) => (
                  <p key={p} className="mt-3 first:mt-0">
                    {p}
                  </p>
                ))}
                
                {it.link && (
                  <p className="mt-4">
                    <Link href={it.link.href} className="inline-flex min-h-11 items-center font-semibold text-wasser underline decoration-1 underline-offset-4 hover:decoration-2">
                      {it.link.label}
                    </Link>
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
      {ld.length > 0 && <JsonLd data={faqLd(ld)} />}
    </section>
  );
}
