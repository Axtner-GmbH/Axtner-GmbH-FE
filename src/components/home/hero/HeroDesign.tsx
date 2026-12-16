import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import type { ImageRef } from "@/lib/data/types";
import { HeroPanel } from "./HeroPanel";
import { Zaehler } from "./Zaehler";
import s from "./design.module.css";

/**
 * Homepage hero matching the approved homepage banner design:
 * a dark panel on the left with a smooth sweeping curve, brushed charcoal satin fold on the left,
 * translucent smoked-glass outer crescent, and a single tapered red line fading out smoothly before the bottom;
 * the warm bathroom photo framed on the right; two-line promise (white + sand), text, two action buttons,
 * three services with line icons; white numbers band directly underneath.
 */
const line = (i: number) => ({ className: s.line, style: { "--i": i } as CSSProperties });

function Split({ text, offset }: { text: string; offset: number }) {
  let c = offset;
  return (
    <span aria-hidden>
      {text.split(" ").map((w, i, all) => (
        <span key={i}>
          <span className={s.word}>
            {Array.from(w).map((ch, j) => (
              <span key={j} className={s.char} style={{ "--c": c++ } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
          {i < all.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** line icons for the three services (1.5 stroke, matching the approved homepage banner design) */
const ICONS: Record<"bad" | "heizung" | "haustechnik", ReactNode> = {
  bad: (
    <>
      <path d="M4 16h24v2.5a6.5 6.5 0 0 1-6.5 6.5h-11A6.5 6.5 0 0 1 4 18.5V16Z" />
      <path d="M8 16V9a2.5 2.5 0 0 1 5 0" />
      <path d="M9.5 25l-1 2.5M22.5 25l1 2.5" />
      <circle cx="19" cy="10.5" r="1.1" />
      <circle cx="22.5" cy="7.5" r="1.5" />
    </>
  ),
  heizung: (
    <>
      {[6, 11, 16, 21, 26].map((x) => (
        <rect key={x} x={x - 1.8} y="6" width="3.6" height="20" rx="1.8" />
      ))}
      <path d="M4 10h24M4 22h24" opacity="0.45" />
    </>
  ),
  haustechnik: (
    <>
      <path d="M4 15.5 16 5.5l12 10" />
      <path d="M7 13v13h18V13" />
      <path d="M13 26v-7h6v7" />
    </>
  ),
};


export function HeroDesign({
  keyword,
  promise,
  text,
  primary,
  secondary,
  image,
  services,
  numbers,
}: {
  keyword: string;
  promise: [string, string];
  text: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  image: ImageRef;
  services: { id: keyof typeof ICONS; label: string; href: string }[];
  numbers: { value: number; unit: string; label: string }[];
  note?: string;
}) {
  return (
    <>
      <div className="relative isolate flex flex-col-reverse overflow-hidden bg-ink text-keramik lg:block lg:h-[calc(100svh-17.25rem)] lg:min-h-[35rem] lg:max-h-[46rem]">
        {/* the bathroom photo: framed so the lit stone niche & wooden stool sit right next to the curve,
            tub centered in the right half, courtyard window right, basin edge at far right */}
        <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
          <div className={`${s.photo} absolute inset-y-0 right-0 w-[172%] sm:w-[126%] lg:right-[-5%] lg:w-[97%]`}>
            <Img
              image={image}
              priority
              sizes="100vw"
              className="h-full w-full"
              imgClassName="object-[92%_62%] lg:object-[50%_42%]"
            />
          </div>
        </div>

        <HeroPanel id="hero" />

        {/* left-side content */}
        <div className="container-x relative flex h-full items-center py-12 sm:py-16 lg:py-8">
          <div className="max-w-[38rem] lg:max-w-[47%]">
            <p {...line(0)} className={`${s.line} flex items-center gap-3.5 text-sm font-medium text-keramik/90 md:text-[0.95rem]`}>
              <span aria-hidden className={`${s.eyebrowBar} h-[3.5px] w-10 bg-signal`} />
              {keyword}
            </p>
            <h1 className="mt-5 text-[clamp(2.4rem,1.2rem+3.4vw,4.35rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white lg:text-[min(3.85vw,7.5svh)]">
              <span className="sr-only">{`${promise[0]} ${promise[1]}`}</span>
              <span className="block">
                <Split text={promise[0]} offset={0} />
              </span>
              <span className="block text-keramik/60">
                <Split text={promise[1]} offset={promise[0].length + 3} />
              </span>
            </h1>
            <p {...line(1)} className={`${s.line} mt-5 max-w-[29rem] text-base leading-[1.6] text-keramik/85 [hyphens:none] md:text-[1.0625rem]`}>
              {text}
            </p>
            <div {...line(2)} className={`${s.line} mt-7 flex flex-wrap items-center gap-4`}>
              <LinkButton href={primary.href} arrow className="rounded-card px-6 py-3.5">
                {primary.label}
              </LinkButton>
              <LinkButton href={secondary.href} variant="outline-light" arrow className="rounded-card px-6 py-3.5">
                {secondary.label}
              </LinkButton>
            </div>
            <ul className="mt-9 grid grid-cols-3 sm:flex sm:flex-wrap sm:items-stretch">
              {services.map((sv, i) => (
                <li key={sv.id} className={`${s.icon} ${i > 0 ? "border-l border-keramik/20" : ""}`} style={{ "--i": i } as CSSProperties}>
                  <Link
                    href={sv.href}
                    className={`group flex h-full flex-col items-center gap-2.5 py-1 text-center text-xs font-medium text-keramik/90 sm:text-sm ${i === 0 ? "pr-3 sm:pr-7" : "px-3 sm:px-7"}`}
                  >
                    <svg
                      aria-hidden
                      viewBox="0 0 32 32"
                      className="size-8 transition-transform duration-(--duration-medium) ease-(--ease-snap) group-hover:-translate-y-1 sm:size-9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {ICONS[sv.id]}
                    </svg>
                    <span className="underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-(--duration-short) group-hover:decoration-signal">
                      {sv.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* the numbers band directly underneath */}
      <section aria-label="Axtner in Zahlen" className="bg-white">
        <div className="container-x py-9 lg:py-10">
          <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
            {numbers.map((n, i) => (
              <div
                key={n.label}
                style={{ "--i": i } as CSSProperties}
                className={`${s.stat} flex flex-col-reverse justify-end gap-2 px-4 sm:px-8 ${i % 2 === 1 ? "border-l border-fuge" : ""} ${i === 2 ? "lg:border-l lg:border-fuge" : ""} ${i === 0 ? "pl-0 sm:pl-0" : ""} ${i === 2 ? "pl-0 sm:pl-0 lg:pl-8" : ""}`}
              >
                <dt className="max-w-[19rem] text-sm leading-snug text-ink-700 [hyphens:none] md:text-[0.95rem]">{n.label}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-2.5 text-[clamp(2.5rem,1.7rem+2.1vw,3.5rem)] font-bold leading-none tracking-[-0.04em] text-ink">
                  <Zaehler value={n.value} animateOnLoad delayMs={1150 + i * 100} />
                  <span className="whitespace-nowrap text-[0.4em] font-semibold tracking-normal text-ink [hyphens:none]">{n.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
