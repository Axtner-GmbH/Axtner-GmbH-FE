import type { Block, ServicePage } from "@/lib/data/types";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { RichText, plainText } from "@/components/content/RichText";

/** Blocks that make a chapter in "Auf dieser Seite": the ones with their own heading, without the closing call to action and the link lists. */
export function chapters(blocks: Block[]) {
  return blocks.flatMap((b, i) => {
    if (b.type === "cta" || b.type === "related" || b.type === "brands" || b.type === "band") return [];
    const heading = "heading" in b ? b.heading : undefined;
    // headings may carry fact tokens ({{f:…}}): the jump list shows the plain value
    return heading ? [{ id: `kapitel-${i}`, label: plainText(heading) }] : [];
  });
}

/**
 * "Kurz beantwortet" right under the hero (answer first): the page's answer in two sentences and three key figures,
 * next to it the chapters of the page as numbered jump links. Everything comes from the page content itself.
 */
export function Kurzantwort({
  answer,
  blocks,
  id,
  variant = "bad",
}: {
  answer: NonNullable<ServicePage["answer"]>;
  blocks: Block[];
  id: string;
  /** Each trade its own look: Bad cards, Heizung a dark band with copper figures, Haustechnik slate rows with chips. */
  variant?: "bad" | "heizung" | "haustechnik";
}) {
  const list = chapters(blocks);
  if (variant === "heizung") return <KurzHeizung answer={answer} list={list} id={id} />;
  if (variant === "haustechnik") return <KurzHaustechnik answer={answer} list={list} id={id} />;
  return (
    <section className="border-b border-fuge bg-keramik py-14 md:py-20" aria-labelledby={`${id}-kurz`}>
      <div className="container-x grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div>
          <Eyebrow>Kurz beantwortet</Eyebrow>
          <Frage id={id} question={answer.question} light={false} />
          <p className="mt-5 text-[clamp(1.35rem,1.1rem+0.9vw,1.9rem)] font-semibold leading-snug tracking-[-0.01em]">
            <RichText text={answer.text} />
          </p>
          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            {answer.facts.map((f) => (
              <div key={f.label} className="relative overflow-hidden rounded-card bg-white p-5 shadow-1 ring-1 ring-fuge">
                <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-wasser via-kupfer to-signal" />
                <dt className="figure text-xl font-bold leading-tight text-ink [text-wrap:balance]">
                  <RichText text={f.value} />
                </dt>
                <dd className="mt-2 text-sm font-medium text-ink-700">
                  <RichText text={f.label} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {list.length > 2 && <MobileToc list={list} light={false} />}
        {list.length > 2 && (
          <nav aria-label="Auf dieser Seite" className="hidden lg:block lg:pt-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-schiefer">Auf dieser Seite</p>
            <ol className="mt-4 border-t border-fuge">
              {list.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="group flex min-h-11 items-baseline gap-4 border-b border-fuge py-3 transition-colors duration-(--duration-short) hover:text-signal">
                    <span className="figure w-7 shrink-0 text-sm text-schiefer group-hover:text-signal">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1 font-semibold">{c.label}</span>
                    <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 self-center transition-transform duration-(--duration-short) group-hover:translate-y-0.5">
                      <path d="M8 1v13M3 9l5 5 5-5" stroke="currentColor" strokeWidth="1.75" fill="none" />
                    </svg>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </section>
  );
}

type Chapter = ReturnType<typeof chapters>[number];

/** The question the box answers as a visible heading; without one the heading stays for screen readers only. */
function Frage({ id, question, light }: { id: string; question?: string; light: boolean }) {
  if (!question)
    return (
      <h2 id={`${id}-kurz`} className="sr-only">
        Kurz beantwortet
      </h2>
    );
  return (
    <h2 id={`${id}-kurz`} className={`mt-4 text-[clamp(1.05rem,0.95rem+0.4vw,1.25rem)] font-bold ${light ? "text-keramik/70" : "text-schiefer"}`}>
      {question}
    </h2>
  );
}

/** Heizung: dark band, the answer large on the left, the three figures as big copper numbers divided by thin rules. */
function KurzHeizung({ answer, list, id }: { answer: NonNullable<ServicePage["answer"]>; list: Chapter[]; id: string }) {
  return (
    <section className="bg-ink py-14 text-keramik md:py-20" aria-labelledby={`${id}-kurz`}>
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <Eyebrow light>Kurz beantwortet</Eyebrow>
            <Frage id={id} question={answer.question} light />
            <p className="mt-5 text-[clamp(1.3rem,1.1rem+0.8vw,1.8rem)] font-semibold leading-snug">
              <RichText text={answer.text} />
            </p>
          </div>
          <dl className="grid content-start divide-y divide-keramik/15 border-y border-keramik/15">
            {answer.facts.map((f) => (
              <div key={f.label} className="grid gap-1 py-5 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-baseline sm:gap-6">
                <dt className="figure text-[clamp(1.6rem,1.2rem+1.2vw,2.4rem)] font-bold leading-tight text-kupfer [text-wrap:balance]">
                  <RichText text={f.value} />
                </dt>
                <dd className="text-keramik/75">
                  <RichText text={f.label} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {list.length > 2 && <MobileToc list={list} light={true} />}
        {list.length > 2 && (
          <nav aria-label="Auf dieser Seite" className="mt-12 hidden flex-wrap items-center gap-2 border-t border-keramik/15 pt-8 lg:flex">
            <p className="mr-3 text-xs font-bold uppercase tracking-[0.16em] text-keramik/60">Auf dieser Seite</p>
            {list.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="min-h-11 content-center rounded-full border border-keramik/20 px-4 py-2 text-sm font-semibold transition-colors duration-(--duration-short) hover:border-kupfer hover:text-kupfer">
                {c.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}

/** Haustechnik: limestone, the answer next to a slate-edged fact column; the chapters as a numbered two-column index. */
function KurzHaustechnik({ answer, list, id }: { answer: NonNullable<ServicePage["answer"]>; list: Chapter[]; id: string }) {
  return (
    <section className="border-t-4 border-[#8fa3b5] bg-keramik py-14 md:py-20" aria-labelledby={`${id}-kurz`}>
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <Eyebrow>Kurz beantwortet</Eyebrow>
          <Frage id={id} question={answer.question} light={false} />
          <p className="mt-5 text-[clamp(1.3rem,1.1rem+0.8vw,1.8rem)] font-semibold leading-snug">
            <RichText text={answer.text} />
          </p>
          <dl className="mt-10 grid gap-3">
            {answer.facts.map((f) => (
              <div key={f.label} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-l-4 border-[#8fa3b5] bg-[#eef1f4] py-4 pl-5 pr-4">
                <dt className="figure text-lg font-bold">
                  <RichText text={f.value} />
                </dt>
                <dd className="text-sm text-ink-700">
                  <RichText text={f.label} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {list.length > 2 && <MobileToc list={list} light={false} />}
        {list.length > 2 && (
          <nav aria-label="Auf dieser Seite" className="hidden lg:block lg:pt-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-schiefer">Auf dieser Seite</p>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2">
              {list.map((c, i) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="group flex min-h-14 items-center gap-3 rounded-card bg-[#eef1f4] px-4 py-3 transition-shadow duration-(--duration-short) hover:shadow-2">
                    <span className="figure grid size-8 shrink-0 place-items-center rounded-full bg-[#8fa3b5]/20 text-sm font-bold text-ink">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-semibold leading-snug group-hover:text-signal">{c.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </section>
  );
}

/** Phones: the chapter list folded away behind one line, so the answer box stays short. */
function MobileToc({ list, light }: { list: { id: string; label: string }[]; light: boolean }) {
  return (
    <details className={`group mt-8 rounded-card lg:hidden ${light ? "bg-keramik/10 text-keramik" : "bg-white ring-1 ring-fuge"}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold [&::-webkit-details-marker]:hidden">
        <span>
          Inhalt dieser Seite <span className="figure opacity-60">({list.length})</span>
        </span>
        <svg viewBox="0 0 16 16" aria-hidden className="size-4 transition-transform group-open:rotate-180">
          <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.75" fill="none" />
        </svg>
      </summary>
      <ol className="px-5 pb-4">
        {list.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} className={`flex min-h-11 items-baseline gap-3 border-t py-2.5 ${light ? "border-keramik/15" : "border-fuge"}`}>
              <span className="figure w-6 shrink-0 text-sm opacity-60">{String(i + 1).padStart(2, "0")}</span>
              <span>{c.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
