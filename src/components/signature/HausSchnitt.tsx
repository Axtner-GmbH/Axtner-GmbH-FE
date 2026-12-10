"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Signature interaction of /leistungen/heizung (DESIGN-PLAN §6): an interactive house cross-section.
 * Three answers (age, insulation, heat distribution) redraw the section and list what matters next,
 * with links to the guides. It explains and points to a check on site; it never picks a system.
 */

type Baujahr = "vor-1978" | "1978-2001" | "ab-2002";
type Daemmung = "kaum" | "teilweise" | "gut";
type Verteilung = "heizkoerper" | "fussboden";

const BAUJAHR: { value: Baujahr; label: string }[] = [
  { value: "vor-1978", label: "vor 1978" },
  { value: "1978-2001", label: "1978 bis 2001" },
  { value: "ab-2002", label: "ab 2002" },
];
const DAEMMUNG: { value: Daemmung; label: string }[] = [
  { value: "kaum", label: "kaum gedämmt" },
  { value: "teilweise", label: "teilweise saniert" },
  { value: "gut", label: "gut gedämmt" },
];
const VERTEILUNG: { value: Verteilung; label: string }[] = [
  { value: "heizkoerper", label: "Heizkörper" },
  { value: "fussboden", label: "Fußbodenheizung" },
];

type Hint = { title: string; text: string; href: string; link: string };

function hints(b: Baujahr, d: Daemmung, v: Verteilung, vorlauf: string): Hint[] {
  const out: Hint[] = [];
  if (v === "fussboden")
    out.push({
      title: "Niedrige Vorlauftemperatur",
      text: "Flächenheizungen arbeiten mit wenig Vorlauftemperatur – eine gute Voraussetzung für eine Wärmepumpe.",
      href: "/ratgeber/waermepumpe",
      link: "Ratgeber Wärmepumpe",
    });
  else
    out.push({
      title: "Reichen die Heizkörper?",
      text: `Entscheidend ist, ob Ihre Räume am kältesten Tag mit einer Vorlauftemperatur von ${vorlauf} warm werden. Manchmal genügt es, einzelne Heizkörper zu tauschen.`,
      href: "/ratgeber/waermepumpe/mit-heizkoerpern",
      link: "Wärmepumpe mit Heizkörpern",
    });
  if (d !== "gut" && b !== "ab-2002")
    out.push({
      title: "Reihenfolge der Sanierung",
      text: "Bei älteren, wenig gedämmten Häusern lohnt der Blick auf das ganze Gebäude: Eine Energieberatung mit Sanierungsfahrplan zeigt, was zuerst kommt.",
      href: "/foerderung",
      link: "Förderung und Energieberatung",
    });
  if (b === "vor-1978" || d === "kaum")
    out.push({
      title: "Altbau richtig einschätzen",
      text: "Auch im Altbau kann eine Wärmepumpe effizient laufen. Wir messen und rechnen das vor Ort nach.",
      href: "/ratgeber/waermepumpe/altbau",
      link: "Wärmepumpe im Altbau",
    });
  out.push({
    title: "Heizlast grob abschätzen",
    text: "Wie viel Leistung Ihr Haus braucht, schätzen Sie grob mit Wohnfläche oder bisherigem Verbrauch.",
    href: "/rechner/heizlast-schaetzung",
    link: "Heizlast-Rechner",
  });
  return out;
}

function Choice<T extends string>({ legend, options, value, onChange }: { legend: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "cursor-pointer rounded-chip border px-3 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) active:scale-[0.96] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
              value === o.value ? "border-ink bg-ink text-keramik" : "border-schiefer bg-keramik text-ink hover:border-ink",
            )}
          >
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Section drawing in thin technical line work: shell, insulation layer, emitters, heat source in the basement.
 * It reacts to every answer: the rooms keep more or less warmth, the loss arrows through roof and walls
 * grow or shrink with the insulation, and the emitters show the flow. Schematic, without numbers.
 */
function Section({ b, d, v }: { b: Baujahr; d: Daemmung; v: Verteilung }) {
  const ins = d === "gut" ? 10 : d === "teilweise" ? 5 : 0;
  const floors = [160, 260]; // floor levels (y)
  // heat loss, schematic: 1 (low) … 3 (high)
  const loss = Math.max(1, (d === "kaum" ? 3 : d === "teilweise" ? 2 : 1) - (b === "ab-2002" && d !== "gut" ? 1 : 0));
  const len = 10 + loss * 9;
  const warmth = 0.1 + (3 - loss) * 0.07;
  const arrow = (x: number, y: number, dx: number, dy: number, key: string) => (
    <g key={key} className="transition-opacity duration-(--duration-medium)">
      <path d={`M${x} ${y} l${dx * len} ${dy * len}`} stroke="var(--color-signal)" strokeWidth={1 + loss * 0.6} strokeLinecap="round" strokeDasharray="5 5" className="leitung-flow" fill="none" />
      <path
        d={`M${x + dx * (len + 7)} ${y + dy * (len + 7)} l${-dx * 7 - dy * 4} ${-dy * 7 + dx * 4} l${dy * 8} ${-dx * 8} z`}
        fill="var(--color-signal)"
      />
    </g>
  );
  return (
    <svg viewBox="0 0 400 330" role="img" aria-label={`Schnitt durch ein Einfamilienhaus mit Heizung im Keller. Wärmeverlust über die Hülle: ${["gering", "mittel", "hoch"][loss - 1]}.`} className="h-auto w-full">
      {/* rooms: the better the shell, the more warmth stays inside */}
      <g fill="var(--color-kupfer)" style={{ opacity: warmth }} className="transition-opacity duration-(--duration-long)">
        <path d="M60 120 L200 42 L340 120 V160 H60 Z" />
        <rect x="60" y="160" width="280" height="100" />
        <rect x="60" y="260" width="280" height="40" />
      </g>
      <g fill="none" stroke="var(--color-ink)" strokeWidth="2" strokeLinejoin="round">
        {/* roof */}
        <path d="M40 120 L200 30 L360 120" />
        {/* walls */}
        <path d="M60 110 V300 M340 110 V300" />
        {/* floors */}
        <path d="M60 160 H340 M60 260 H340" />
        {/* ground + basement */}
        <path d="M0 300 H400" />
        <path d="M60 300 V325 H340 V300" strokeDasharray="4 4" />
      </g>
      {/* insulation layer */}
      {ins > 0 && (
        <g fill="var(--color-eiche)" opacity="0.55">
          <rect x={60 - ins} y="110" width={ins} height="190" />
          <rect x="340" y="110" width={ins} height="190" />
          <path d={`M${40 - ins} ${120 - ins / 2} L200 ${30 - ins} L${360 + ins} ${120 - ins / 2} L360 120 L200 30 L40 120 Z`} />
        </g>
      )}
      {/* heat leaving through roof and walls */}
      {arrow(120, 68, -0.5, -0.87, "r1")}
      {arrow(280, 68, 0.5, -0.87, "r2")}
      {arrow(48 - ins, 205, -1, 0, "w1")}
      {arrow(352 + ins, 205, 1, 0, "w2")}
      {/* heat source in the basement */}
      <rect x="170" y="304" width="40" height="18" rx="2" fill="var(--color-keramik)" stroke="var(--color-ink)" strokeWidth="1.5" />
      <circle cx="190" cy="313" r="4" fill="var(--color-kupfer)" className="origin-center motion-safe:animate-pulse" style={{ transformBox: "fill-box" }} />
      {/* supply pipe */}
      <path d="M190 304 V120" stroke="var(--color-kupfer)" strokeWidth="3" fill="none" />
      <path d="M190 304 V120" stroke="white" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 9" fill="none" className="leitung-flow" />
      {floors.map((y) =>
        v === "fussboden" ? (
          <g key={y}>
            <path d={`M70 ${y - 5} H330`} stroke="var(--color-kupfer)" strokeWidth="3" fill="none" />
            <path d={`M70 ${y - 5} H330`} stroke="white" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 9" fill="none" className="leitung-flow" />
            {/* gentle, even warmth rising from the floor */}
            {[100, 150, 240, 290].map((x) => (
              <path key={x} d={`M${x} ${y - 12} q5 -8 0 -16 q-5 -8 0 -16`} stroke="var(--color-kupfer)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 4" fill="none" className="leitung-flow" />
            ))}
          </g>
        ) : (
          <g key={y}>
            <rect x="80" y={y - 34} width="44" height="26" rx="2" fill="var(--color-keramik)" stroke="var(--color-kupfer)" strokeWidth="2" />
            <rect x="276" y={y - 34} width="44" height="26" rx="2" fill="var(--color-keramik)" stroke="var(--color-kupfer)" strokeWidth="2" />
            <path d={`M124 ${y - 12} H190 M190 ${y - 12} H276`} stroke="var(--color-kupfer)" strokeWidth="2" fill="none" />
            <path d={`M190 ${y - 12} H124 M190 ${y - 12} H276`} stroke="white" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="3 9" fill="none" className="leitung-flow" />
            {/* warmth rising above each radiator */}
            {[92, 102, 112, 288, 298, 308].map((x) => (
              <path key={x} d={`M${x} ${y - 38} q4 -7 0 -14 q-4 -7 0 -14`} stroke="var(--color-kupfer)" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 4" fill="none" className="leitung-flow" />
            ))}
          </g>
        ),
      )}
    </svg>
  );
}

export function HausSchnitt({ vorlauf, ungeprueft }: { vorlauf: string; ungeprueft: boolean }) {
  const [b, setB] = useState<Baujahr>("1978-2001");
  const [d, setD] = useState<Daemmung>("teilweise");
  const [v, setV] = useState<Verteilung>("heizkoerper");
  const list = hints(b, d, v, vorlauf);

  return (
    <section aria-labelledby="haus-schnitt-titel" className="section-y bg-kalk">
      <div className="container-x">
        <div className="max-w-3xl">
          <h2 id="haus-schnitt-titel" className="text-h2 font-bold">
            Ihr Haus im Schnitt
          </h2>
          <p className="measure mt-5 text-lead text-ink-700">
            Drei Angaben zu Ihrem Haus – und Sie sehen, worauf es bei der neuen Heizung ankommt. Die passende Lösung legen wir nach einem Termin vor Ort fest.
          </p>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="space-y-6">
            <Choice legend="Baujahr" options={BAUJAHR} value={b} onChange={setB} />
            <Choice legend="Dämmung" options={DAEMMUNG} value={d} onChange={setD} />
            <Choice legend="Wärmeverteilung" options={VERTEILUNG} value={v} onChange={setV} />
            <figure className="rounded-card border border-fuge bg-keramik p-4">
              <Section b={b} d={d} v={v} />
              <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-fuge pt-3 text-xs text-schiefer">
                <span className="inline-flex items-center gap-2"><span aria-hidden className="h-[3px] w-5 bg-kupfer" /> Heizwasser</span>
                <span className="inline-flex items-center gap-2"><span aria-hidden className="h-0 w-5 border-t-2 border-dashed border-signal" /> Wärmeverlust (schematisch)</span>
                <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3 bg-eiche/55" /> Dämmung</span>
              </figcaption>
            </figure>
          </div>
          <div aria-live="polite">
            <p className="font-semibold text-schiefer">Darauf kommt es bei Ihrem Haus an</p>
            <ol className="mt-4 space-y-4">
              {list.map((h, i) => (
                <li key={h.title} className="relative rounded-card border border-fuge bg-keramik py-5 pr-5 pl-12">
                  <span className="figure absolute top-5 left-4 grid size-6 place-items-center rounded-chip border-2 border-kupfer text-xs">{i + 1}</span>
                  <p className="font-bold text-ink">{h.title}</p>
                  <p className="mt-1 text-ink-700">{h.text}</p>
                  <Link href={h.href} className="mt-2 inline-block text-sm font-semibold text-wasser underline underline-offset-4 hover:decoration-2">
                    {h.link}
                  </Link>
                </li>
              ))}
            </ol>
            {ungeprueft && (
              <p className="mt-4 text-sm text-schiefer">
                <mark data-pruefen className="rounded bg-amber-100 px-1 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
                  [PRÜFEN: Vorlauftemperatur gegen die Quelle prüfen]
                </mark>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
