import Link from "next/link";
import type { ReactNode } from "react";
import { zielOk } from "@/components/content/ziele";

/**
 * The working area of a Planungshilfen tool page, right under the banner.
 * Left: heading, one sentence, then the questions to come (taken from the wizard's own step definitions),
 * what happens afterwards, what changes the result and further reading (sticky on desktop).
 * Right: the wizard (it brings its own card).
 * Tone: "hell" (limestone, water line) for Bad, "dunkel" (ink, copper line) for Heizung.
 */
export function WerkzeugBuehne({
  id,
  heading,
  text,
  questions,
  after,
  facts,
  links,
  note,
  tone = "hell",
  flow,
  children,
}: {
  /** anchor for the banner links (#rechner, #assistent) */
  id: string;
  heading: string;
  text: string;
  questions: string[];
  /** what happens after the last question */
  after: string;
  /** optional heading + list, e.g. what changes the price */
  facts?: { heading: string; items: string[] };
  links: { label: string; href: string }[];
  note?: string;
  tone?: "hell" | "dunkel";
  /** overrides the line colour, e.g. copper for Heizung on the light tone */
  flow?: string;
  children: ReactNode;
}) {
  const dark = tone === "dunkel";
  const c: Record<string, string> = dark
    ? { section: "bg-ink text-keramik", muted: "text-keramik/75", line: "bg-kupfer", dot: "border-keramik/30 bg-ink", pipe: "bg-keramik/20", link: "text-keramik", rule: "border-keramik/15" }
    : { section: "bg-kalk text-ink", muted: "text-ink-700", line: "bg-wasser", dot: "border-ink/25 bg-white", pipe: "bg-fuge", link: "text-wasser", rule: "border-fuge" };

  if (flow) c.line = flow;
  return (
    <section id={id} aria-labelledby={`${id}-titel`} className={`relative isolate scroll-mt-24 overflow-hidden ${c.section}`}>
      {/* the flow line along the top edge: water for Bad, heat for Heizung */}
      <span aria-hidden className={`absolute inset-x-0 top-0 h-1 ${c.line}`} />
      <div className="container-x py-16 lg:py-24">

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <div className="space-y-10 lg:sticky lg:top-28">
              <div>
                <h2 id={`${id}-titel`} className="text-h2 font-bold [hyphens:none]">
                  {heading}
                </h2>
                <p className={`mt-4 text-lg leading-relaxed ${c.muted}`}>{text}</p>
              </div>

              <div>
                <h3 className="text-lg font-bold">Diese Fragen erwarten Sie</h3>
                <ol className="mt-4">
                  {questions.map((q, i) => (
                    <li key={q} className="relative flex gap-4 pb-4 last:pb-0">
                      {i < questions.length - 1 && <span aria-hidden className={`absolute bottom-0 left-[0.8rem] top-7 w-px ${c.pipe}`} />}
                      <span className={`grid size-[1.6rem] shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums ${c.dot}`}>{i + 1}</span>
                      <span className={`pt-0.5 text-[0.95rem] leading-snug ${c.muted}`}>{q}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 border-l-2 border-signal pl-4 text-[0.95rem] font-semibold leading-snug">{after}</p>
              </div>

              {facts && (
                <div className={`border-t pt-8 ${c.rule}`}>
                  <h3 className="text-lg font-bold">{facts.heading}</h3>
                  <ul className={`mt-4 space-y-2.5 text-[0.95rem] ${c.muted}`}>
                    {facts.items.map((f) => (
                      <li key={f} className="flex gap-3">
                        <span aria-hidden className={`mt-[0.55rem] h-1 w-3 shrink-0 rounded-full ${c.line}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            {/* the wizard brings its own (light) card; keep its text dark on the dark tone */}
            <div className="text-ink">{children}</div>
            {note && <p className={`mt-6 max-w-2xl text-sm ${c.muted}`}>{note}</p>}
            <div className={`mt-10 border-t pt-8 ${c.rule}`}>
              <h3 className="text-lg font-bold">Weiterlesen</h3>
              <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
                {links.filter((l) => zielOk(l.href)).map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={`font-semibold underline underline-offset-4 hover:decoration-2 ${c.link}`}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
