"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { RechnerParameter } from "@/lib/data/rechner-schema";
import { fmtNumber, parseDe } from "@/lib/rechner/format";
import { cn } from "@/lib/utils";

/* Shared, accessible building blocks of the calculator islands (labels always visible, hints linked via aria-describedby). */

const inputCls =
  "w-full rounded-chip border border-schiefer bg-keramik px-4 py-3 text-base tabular-nums text-ink outline-none transition-[border-color,box-shadow] duration-(--duration-micro) focus:border-ink focus:shadow-[inset_0_0_0_1px_var(--color-ink)] aria-[invalid=true]:border-signal";

/** Number input state: raw text (German format) + parsed value. */
export function useNumber(initial = "") {
  const [raw, setRaw] = useState(initial);
  const value = parseDe(raw);
  return { raw, setRaw, value: value !== null && Number.isNaN(value) ? null : value, invalid: value !== null && (Number.isNaN(value) || value < 0) };
}
export type NumberState = ReturnType<typeof useNumber>;

export function NumberField({
  label,
  unit,
  state,
  hint,
  note,
  placeholder,
  className,
}: {
  label: string;
  unit?: string;
  state: NumberState;
  hint?: ReactNode;
  note?: ReactNode;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  const hintId = `${id}-h`;
  const errId = `${id}-e`;
  const describedBy = [hint || note ? hintId : null, state.invalid ? errId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
        {unit && <span className="font-semibold text-schiefer"> ({unit})</span>}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={state.raw}
          placeholder={placeholder}
          onChange={(e) => state.setRaw(e.target.value)}
          aria-invalid={state.invalid}
          aria-describedby={describedBy}
          className={cn(inputCls, unit && "pr-20")}
        />
        {unit && (
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-schiefer">
            {unit}
          </span>
        )}
      </div>
      {(hint || note) && (
        <div id={hintId} className="mt-1.5 space-y-1 text-sm text-schiefer">
          {hint && <p>{hint}</p>}
          {note}
        </div>
      )}
      {state.invalid && (
        <p id={errId} className="mt-1.5 text-sm font-semibold text-signal">
          Bitte eine Zahl ab 0 eingeben, z. B. 12,5.
        </p>
      )}
    </div>
  );
}

export function SelectInput<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
  className,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string }[];
  hint?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} aria-describedby={hint ? `${id}-h` : undefined} className={cn(inputCls, "mt-1.5")}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && (
        <p id={`${id}-h`} className="mt-1.5 text-sm text-schiefer">
          {hint}
        </p>
      )}
    </div>
  );
}

export function RadioGroup<T extends string>({
  legend,
  name,
  value,
  onChange,
  options,
  className,
}: {
  legend: string;
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { value: T; label: string }[];
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="text-sm font-semibold text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-chip border px-4 py-2 text-sm font-semibold transition-colors duration-(--duration-micro) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal",
              value === o.value ? "border-ink bg-ink text-keramik" : "border-schiefer bg-keramik hover:border-ink",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="size-4 accent-ink" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckboxField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? `${id}-h` : undefined}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ink"
      />
      <div>
        <label htmlFor={id} className="cursor-pointer font-semibold text-ink">
          {label}
        </label>
        {hint && (
          <div id={`${id}-h`} className="mt-0.5 text-sm text-schiefer">
            {hint}
          </div>
        )}
      </div>
    </div>
  );
}

/** Same look and data attribute as the server-side <Pruefen>, so the content QA report counts it. */
export function PruefenMark({ note }: { note?: string }) {
  return (
    <mark data-pruefen className="rounded bg-amber-100 px-1 py-0.5 text-[0.8em] font-bold text-amber-900 ring-1 ring-amber-300">
      [PRÜFEN{note ? `: ${note}` : ""}]
    </mark>
  );
}

/**
 * Status of a parameter next to the field that uses it:
 * value null → visible [PRÜFEN] marker plus a request to enter the value; unverified → "Stand … · ungeprüft".
 */
export function ParamNote({ param, userHint }: { param: RechnerParameter | null; userHint?: string }) {
  if (!param) return <PruefenMark note="Parameter fehlt" />;
  if (param.value === null)
    return (
      <p>
        {userHint ?? "Bitte tragen Sie Ihren eigenen Wert ein."} <PruefenMark note="kein geprüfter Wert hinterlegt" />
      </p>
    );
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
      <span>
        Startwert {fmtNumber(param.value, 3)}
        {param.unit ? ` ${param.unit}` : ""}
      </span>
      {param.source && (
        <a href={param.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:decoration-2">
          Quelle
          <span className="sr-only">: {param.source.title} (externer Link)</span>
        </a>
      )}
      <span>Stand {param.stand}</span>
      {!param.verified && (
        <span data-pruefen title={param.note ?? param.label} className="font-bold text-amber-900">
          ungeprüft
        </span>
      )}
    </p>
  );
}

/** Result region ("the outlet" of the pipe): announced politely, reserved height so the page does not jump while typing. */
export function ResultPanel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <section aria-labelledby={id} data-outlet className={cn("rounded-card border-t-4 border-ink bg-kalk p-6 text-ink shadow-1 md:p-8", className)}>
      <h2 id={id} className="font-display text-h3 font-bold">
        {title}
      </h2>
      <div aria-live="polite" className="mt-5 min-h-48">
        {children}
      </div>
    </section>
  );
}

export function Missing({ fehlend }: { fehlend: string[] }) {
  return (
    <div className="text-ink-700">
      <p>Für ein Ergebnis fehlen noch diese Angaben:</p>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        {fehlend.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
    </div>
  );
}

export function BigValue({ children, label }: { children: ReactNode; label: string }) {
  return (
    <p>
      <span className="label block text-schiefer">{label}</span>
      <span className="figure mt-1 block text-[clamp(2rem,1.4rem+2.5vw,3.25rem)] leading-none text-ink">{children}</span>
    </p>
  );
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <p className="mt-6 border-t border-fuge pt-4 text-sm text-schiefer">{children}</p>;
}

/**
 * Form wrapper: no submit (results update while typing); Enter does not reload the page.
 * Carries "Die Leitung" (DESIGN-PLAN §3): each group of inputs is a pipe segment that fills once
 * every text input in it has a value; the result panel is the outlet.
 */
export function CalcForm({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const [fill, setFill] = useState({ px: 0, height: 0, done: false });

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    const update = () => {
      const groups = Array.from(form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-segment]"));
      let px = 0;
      let done = groups.length > 0;
      for (const g of groups) {
        const inputs = Array.from(g.querySelectorAll<HTMLInputElement>('input[type="text"]'));
        const complete = inputs.every((i) => i.value.trim() !== "" && i.getAttribute("aria-invalid") !== "true");
        if (!complete) {
          done = false;
          px = g.offsetTop + 28; // the joint at the legend
          break;
        }
        px = g.offsetTop + g.offsetHeight;
      }
      setFill({ px, height: form.offsetHeight, done });
    };
    update();
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    const ro = new ResizeObserver(update);
    ro.observe(form);
    return () => {
      form.removeEventListener("input", update);
      form.removeEventListener("change", update);
      ro.disconnect();
    };
  }, []);

  return (
    <form ref={ref} aria-label={label} onSubmit={(e) => e.preventDefault()} noValidate className="relative space-y-8 pl-7 md:pl-9">
      <span aria-hidden className="absolute top-0 bottom-0 left-[0.4375rem] w-[3px] -translate-x-1/2 bg-fuge" />
      <span
        aria-hidden
        className="absolute top-0 left-[0.4375rem] w-[3px] -translate-x-1/2 origin-top bg-gradient-to-b from-wasser via-kupfer to-signal transition-transform duration-(--duration-medium) ease-(--ease-flow)"
        style={{ height: fill.height || "100%", transform: `scaleY(${fill.height ? fill.px / fill.height : 0})` }}
      />
      {children}
    </form>
  );
}

export function Group({ legend, children, className }: { legend: string; children: ReactNode; className?: string }) {
  return (
    <fieldset data-segment className={cn("relative rounded-card border border-fuge bg-keramik p-5 md:p-6", className)}>
      <span aria-hidden className="absolute top-6 -left-[1.6rem] size-3.5 rounded-chip border-2 border-schiefer bg-keramik md:-left-[2.1rem]" />
      <legend className="px-2 font-display text-lg font-bold text-ink">{legend}</legend>
      <div className="mt-2 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
