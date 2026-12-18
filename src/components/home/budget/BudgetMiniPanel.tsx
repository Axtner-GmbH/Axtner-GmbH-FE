"use client";

import { motion } from "motion/react";
import { useId, useState, type CSSProperties } from "react";
import { LinkButton } from "@/components/ui/Button";
import { budgetContent as c } from "@/content/home/budget";
import type { BudgetRule } from "@/lib/data/types";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import s from "./budget.module.css";

const barSpring = { type: "spring", stiffness: 210, damping: 15, mass: 0.9 } as const;

/** 17000 → "17.000" (fixed format, identical on server and client). */
function thousands(n: number) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function sizeClassOf(m2: number) {
  return c.size.classes.find((k) => k.upTo === null || m2 <= k.upTo) ?? c.size.classes[c.size.classes.length - 1];
}

/** Odometer: every digit is a reel 0–9 that turns to its value. Decorative; the readable value sits next to it for screen readers. */
function RollingEuro({ value }: { value: number }) {
  const text = thousands(value);
  const chars = text.split("");
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{text} €</span>
      <span aria-hidden className="inline-flex items-end leading-[1.1]">
        {chars.map((ch, i) => {
          const fromRight = chars.length - 1 - i;
          if (ch === ".") return <span key={`p${fromRight}`} className="block h-[1.1em]">.</span>;
          return (
            <span key={`d${fromRight}`} className="block h-[1.1em] overflow-hidden">
              <span
                className={cn("flex flex-col", s.reel)}
                style={{ transform: `translateY(-${Number(ch) * 10}%)`, transitionDelay: `${fromRight * 35}ms` }}
              >
                {"0123456789".split("").map((d) => (
                  <span key={d} className="block h-[1.1em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
        <span className="ml-[0.2em] block h-[1.1em]">€</span>
      </span>
    </span>
  );
}

/** Radio group in the brand colours: white channel, the chosen option sits on a near-black thumb that slides across. */
function Segmented<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <fieldset>
      <legend className="label text-ink">{legend}</legend>
      <div className="relative mt-3 grid rounded-card border border-ink/20 bg-white p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        <span aria-hidden className="pointer-events-none absolute inset-1">
          <span
            className={cn("block h-full rounded-[4px] bg-ink shadow-2", s.thumb)}
            style={{ width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)` }}
          />
        </span>
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "relative grid min-h-12 cursor-pointer place-items-center rounded-[4px] px-2 text-center text-[0.9375rem] font-bold transition-colors duration-(--duration-short) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
              o.value === value ? "text-keramik" : "text-ink-700 hover:bg-kalk hover:text-ink",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}


export function BudgetMiniPanel({ rules }: { rules: BudgetRule[] }) {
  const id = useId();
  const reduced = useReducedMotion();
  const [m2, setM2] = useState(c.size.initial);
  const [standard, setStandard] = useState<BudgetRule["standard"]>(c.standard.initial);
  const [scope, setScope] = useState<BudgetRule["scope"]>(c.scope.initial);

  const sizeClass = sizeClassOf(m2);
  const rule = rules.find((r) => r.size === sizeClass.value && r.standard === standard && r.scope === scope);

  // Scale of the bar: lowest and highest value in the whole rule matrix.
  const lo = rules.length ? Math.min(...rules.map((r) => r.min)) : 0;
  const hi = rules.length ? Math.max(...rules.map((r) => r.max)) : 1;
  const span = Math.max(1, hi - lo);
  const left = rule ? (rule.min - lo) / span : 0;
  const width = rule ? Math.max(0.02, (rule.max - rule.min) / span) : 0;

  const standardLabel = c.standard.options.find((o) => o.value === standard)?.label ?? "";
  const scopeLabel = c.scope.options.find((o) => o.value === scope)?.label ?? "";
  const { size } = c;
  const share = (v: number) => (v - size.min) / (size.max - size.min);
  /** start, the upper bound of every size class, end */
  const marks = [size.min, ...size.classes.flatMap((k) => (k.upTo === null ? [] : [k.upTo])), size.max];
  const step = (d: number) => setM2((v) => Math.min(size.max, Math.max(size.min, v + d)));
  const stepButton =
    "grid size-11 place-items-center rounded-card border border-ink/25 bg-white text-ink shadow-1 transition-colors duration-(--duration-short) hover:border-ink hover:bg-ink hover:text-keramik disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";

  const a = c.actions.anfrage;
  const anfrageHref = a.prefill
    ? `${a.prefillHref}?${new URLSearchParams({ groesse: sizeClass.value, standard, vorhaben: scope }).toString()}`
    : a.href;

  return (
    <div className={cn("mt-6 grid gap-4 lg:mt-11 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8", s.root)}>
      {/* Inputs */}
      <form className={cn("grid gap-5 p-5 sm:gap-7 sm:p-8", s.tile)} onSubmit={(e) => e.preventDefault()} aria-label="Angaben zu Ihrem Bad">
        <div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor={`${id}-size`} className="label text-ink">
              {size.label}
            </label>
            {/* Stepper for exact values; the slider below is the quick way. */}
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => step(-size.step)} disabled={m2 <= size.min} aria-label="Raumgröße verkleinern" className={stepButton}>
                <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 8h10" />
                </svg>
              </button>
              <output htmlFor={`${id}-size`} className="figure min-w-[5.5rem] text-center text-[1.75rem] leading-none text-ink tabular-nums">
                {m2} <span className="text-base text-schiefer">m²</span>
              </output>
              <button type="button" onClick={() => step(size.step)} disabled={m2 >= size.max} aria-label="Raumgröße vergrößern" className={stepButton}>
                <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 8h10M8 3v10" />
                </svg>
              </button>
            </div>
          </div>
          <input
            id={`${id}-size`}
            type="range"
            min={size.min}
            max={size.max}
            step={size.step}
            value={m2}
            onChange={(e) => setM2(Number(e.target.value))}
            aria-valuetext={`${m2} Quadratmeter, Größenklasse ${sizeClass.label}`}
            className={cn("mt-3", s.range)}
            style={{ "--p": `${share(m2) * 100}%` } as CSSProperties}
          />
          {/* Scale: the marks sit exactly where the thumb stands at that value (the thumb travels the track minus its own width). */}
          <div aria-hidden className="relative h-9 text-[0.8125rem] font-semibold tabular-nums">
            {marks.map((v) => (
              <span
                key={v}
                className={cn("absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1 transition-colors duration-(--duration-short)", v <= m2 ? "text-ink" : "text-schiefer")}
                style={{ left: `calc(${share(v) * 100}% + ${(0.5 - share(v)) * 1.75}rem)` }}
              >
                <span className={cn("h-2 w-0.5 rounded-full", v <= m2 ? "bg-ink" : "bg-fuge")} />
                {v}
              </span>
            ))}
          </div>
          <p className="mt-1 text-[0.9375rem] text-ink-700">
            Größenklasse: <strong className="font-semibold text-ink">{sizeClass.label}</strong>
          </p>
        </div>

        <Segmented legend={c.standard.label} name={`${id}-standard`} options={c.standard.options} value={standard} onChange={setStandard} />
        <Segmented legend={c.scope.label} name={`${id}-scope`} options={c.scope.options} value={scope} onChange={setScope} />
      </form>

      {/* Result */}
      <div className={cn("flex flex-col p-5 sm:p-8", s.tile)}>
        <h3 className="label text-schiefer">{c.result.label}</h3>

        {rule ? (
          <p className="figure mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[clamp(1.9rem,1.2rem+2.6vw,3.25rem)] leading-none text-ink">
            <RollingEuro value={rule.min} />
            <span className="text-[0.5em] font-semibold text-schiefer">bis</span>
            <RollingEuro value={rule.max} />
          </p>
        ) : (
          <p className="mt-4 text-lg text-ink-700">{c.result.noRule}</p>
        )}

        {/* Range bar on the scale of all Richtwerte: position and length follow with a spring. */}
        <div aria-hidden className="mt-5">
          <div className={cn("relative h-5 overflow-hidden rounded-full", s.well)}>
            <motion.span
              className="absolute inset-y-[3px] left-0 w-full rounded-chip bg-ink"
              style={{ originX: 0 }}
              initial={false}
              animate={{ x: `${left * 100}%`, scaleX: width, opacity: rule ? 1 : 0 }}
              transition={reduced ? { duration: 0 } : barSpring}
            />
          </div>
          <div className="figure mt-2 flex justify-between text-[0.8125rem] font-semibold text-schiefer">
            <span>{thousands(lo)} €</span>
            <span>{thousands(hi)} €</span>
          </div>
        </div>

        <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-700">
          {standardLabel}, {scopeLabel}, {sizeClass.label}. {c.result.basis}
        </p>
        {c.result.stand && <p className="mt-3 text-[0.9375rem] text-schiefer">Stand: {c.result.stand}</p>}

        {/* Announced when the range changes (not on every slider step inside one size class). */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {rule
            ? `${c.result.label}: ${thousands(rule.min)} bis ${thousands(rule.max)} Euro. ${standardLabel}, ${scopeLabel}, ${sizeClass.label}.`
            : c.result.noRule}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-5">
          <LinkButton href={anfrageHref}>{a.prefill ? a.prefillLabel : a.label}</LinkButton>
          <LinkButton href={c.actions.genau.href} variant="ghost" className="min-h-11">
            {c.actions.genau.label}
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
