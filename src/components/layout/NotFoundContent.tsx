import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";

/** The pipe ends in a dripping tap (DESIGN-PLAN §3/§6). Line drawing in the installer's style; the drop loops slowly. */
function DrippingTap() {
  return (
    <svg viewBox="0 0 220 200" aria-hidden className="h-44 w-auto text-ink">
      {/* incoming pipe (the signature element ends here) */}
      <path d="M0 40 H96" stroke="var(--color-fuge)" strokeWidth="6" fill="none" />
      <path d="M0 40 H96" stroke="var(--color-wasser)" strokeWidth="6" strokeDasharray="3 9" className="leitung-flow" fill="none" />
      {/* tap body */}
      <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <rect x="96" y="28" width="24" height="24" rx="2" />
        <path d="M120 36 H158 a14 14 0 0 1 14 14 V74" />
        <path d="M120 46 H150 a8 8 0 0 1 8 8 V74" />
        <path d="M156 74 H174" />
        <path d="M108 28 V14 M96 14 H120" />
      </g>
      {/* the drop */}
      <g className="illu-drop" style={{ transformOrigin: "165px 90px" }}>
        <path d="M165 82 C160 90 158 94 158 98 a7 7 0 0 0 14 0 C172 94 170 90 165 82 Z" fill="var(--color-wasser)" />
      </g>
      {/* puddle */}
      <ellipse cx="165" cy="184" rx="26" ry="4" fill="none" stroke="var(--color-fuge)" strokeWidth="2" />
      <ellipse className="illu-drop-splash" style={{ transformOrigin: "165px 184px" }} cx="165" cy="184" rx="14" ry="2.5" fill="none" stroke="var(--color-wasser)" strokeWidth="1.5" />
    </svg>
  );
}

const PATHS = [
  { href: "/leistungen/bad", label: "Bad und Badsanierung" },
  { href: "/leistungen/heizung", label: "Heizung und Wärmepumpe" },
  { href: "/ratgeber", label: "Ratgeber" },
  { href: "/rechner", label: "Rechner" },
];

export function NotFoundContent() {
  return (
    <section className="grid min-h-[70svh] place-items-center bg-kalk pb-24 pt-24" data-heatmap-404>
      <div className="container-x grid items-center gap-12 md:grid-cols-[auto_1fr]">
        <DrippingTap />
        <div>
          <p className="label text-schiefer">Fehler 404</p>
          <h1 className="mt-3 max-w-2xl text-display font-bold">Diese Seite ist leider versickert.</h1>
          <p className="measure mt-5 text-lg text-ink-700">Die Adresse gibt es nicht (mehr). Vielleicht finden Sie hier, was Sie suchen:</p>
          <ul className="mt-4 flex flex-wrap gap-x-6">
            {PATHS.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="inline-flex min-h-11 items-center font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <LinkButton href="/">Zur Startseite</LinkButton>
            <LinkButton href="/kontakt" variant="outline">
              Kontakt
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
