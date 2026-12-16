"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import { CONSENT_TEXT } from "@/lib/validation/forms";
import { spring } from "@/lib/motion/tokens";
import { SpamSchutz } from "./SpamSchutz";
import { cn } from "@/lib/utils";

const inputCls =
  "peer w-full rounded-chip border border-schiefer bg-keramik px-4 pb-2.5 pt-6 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-transparent focus:border-ink focus:shadow-[inset_0_0_0_1px_var(--color-ink)] aria-[invalid=true]:border-signal";
const labelCls =
  "pointer-events-none absolute left-4 top-4 origin-left text-base text-schiefer transition-transform duration-200 ease-(--ease-settle) peer-focus:-translate-y-2.5 peer-focus:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-2.5 peer-[:not(:placeholder-shown)]:scale-75";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-semibold text-signal">
      {message}
    </p>
  );
}

type TextFieldProps = { label: string; error?: string; required?: boolean; className?: string } & ComponentProps<"input">;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ label, error, required, className, ...rest }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          placeholder={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-e` : undefined}
          aria-required={required}
          className={inputCls}
          {...rest}
        />
        <label htmlFor={id} className={labelCls}>
          {label}
          {required && <span aria-hidden> *</span>}
        </label>
      </div>
      <FieldError id={`${id}-e`} message={error} />
    </div>
  );
});

type TextAreaProps = { label: string; error?: string; className?: string } & ComponentProps<"textarea">;
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ label, error, className, ...rest }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <div className="relative">
        <textarea ref={ref} id={id} placeholder={label} rows={5} aria-invalid={Boolean(error)} className={cn(inputCls, "resize-y")} {...rest} />
        <label htmlFor={id} className={labelCls}>
          {label}
        </label>
      </div>
      <FieldError id={`${id}-e`} message={error} />
    </div>
  );
});

type SelectProps = { label: string; options: { value: string; label: string }[]; error?: string; className?: string } & ComponentProps<"select">;
export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField({ label, options, error, className, ...rest }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <select ref={ref} id={id} aria-invalid={Boolean(error)} className={cn(inputCls, "py-3.5")} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError id={`${id}-e`} message={error} />
    </div>
  );
});

/** Big answer cards (radio group). Press = anticipation squash, select = overshoot pop. */
export function ChoiceCards({
  legend,
  name,
  options,
  value,
  onChange,
  error,
  columns = 2,
  legendClassName,
}: {
  legend: ReactNode;
  name: string;
  options: readonly { value: string; label: string }[];
  value?: string;
  onChange: (v: string) => void;
  error?: string;
  columns?: 2 | 3;
  legendClassName?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-e` : undefined}>
      <legend className={cn("text-h3 font-bold", legendClassName)}>{legend}</legend>
      <div className={cn("mt-6 grid gap-3", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <motion.label
              key={o.value}
              whileTap={{ scaleX: 1.03, scaleY: 0.95 }}
              animate={checked ? { scale: [1, 1.04, 1] } : { scale: 1 }}
              transition={spring}
              className={cn(
                "relative flex cursor-pointer items-center gap-4 rounded-card border p-5 font-semibold transition-colors duration-(--duration-micro)",
                checked ? "border-ink bg-kalk shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-schiefer/50 bg-keramik hover:border-ink",
              )}
            >
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="peer sr-only" />
              <span
                aria-hidden
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal",
                  checked ? "border-ink bg-ink" : "border-schiefer",
                )}
              >
                {checked && (
                  <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} viewBox="0 0 16 16" className="size-3.5 text-keramik">
                    <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.5" fill="none" />
                  </motion.svg>
                )}
              </span>
              {o.label}
            </motion.label>
          );
        })}
      </div>
      <FieldError id={`${id}-e`} message={error} />
    </fieldset>
  );
}

/** Privacy consent checkbox – on EVERY form (finding 2). */
export const ConsentField = forwardRef<HTMLInputElement, { error?: string } & ComponentProps<"input">>(function ConsentField({ error, ...rest }, ref) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-e` : undefined}
          className="mt-1 size-5 shrink-0 cursor-pointer accent-ink"
          {...rest}
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-ink-700">
          {CONSENT_TEXT.replace("Datenschutzerklärung", "§")
            .split("§")
            .flatMap((part, i) =>
              i === 0
                ? [part]
                : [
                    <Link key="l" href="/datenschutz" target="_blank" className="font-semibold text-wasser underline underline-offset-2">
                      Datenschutzerklärung
                    </Link>,
                    part,
                  ],
            )}{" "}
          <span aria-hidden>*</span>
        </label>
      </div>
      <FieldError id={`${id}-e`} message={error} />
      {/* every lead form has this consent field: the spam check (Turnstile, when configured) sits right below it */}
      <SpamSchutz />
    </div>
  );
});

/** Hidden honeypot – bots fill it, humans never see it. */
export const Honeypot = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Honeypot(props, ref) {
  return (
    <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
      <label>
        Faxnummer
        <input ref={ref} type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
});

export function FormMessage({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-card border-l-4 border-signal bg-red-50 p-4 text-sm font-semibold text-signal-700">
      {children}
    </p>
  );
}

export function RequiredNote() {
  return <p className="text-sm text-schiefer">* Pflichtfelder</p>;
}
