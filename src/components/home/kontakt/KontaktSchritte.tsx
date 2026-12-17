"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { submitLead, type LeadResult } from "@/app/actions/lead";
import { SpamSchutz, turnstileErneuern, turnstileToken } from "@/components/forms/SpamSchutz";
import { Honeypot } from "@/components/forms/fields";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/motion/hooks";
import { CONSENT_TEXT, homeSchema } from "@/lib/validation/forms";
import { cn } from "@/lib/utils";
import { Gesendet } from "./Gesendet";
import s from "./kontakt.module.css";

const ANLIEGEN = ["Bad", "Heizung", "Wartung", "Sonstiges"] as const;

/**
 * Client-side form schema: the fields of `homeSchema` plus the choice of step 1.
 * `homeSchema` (and so the server action) has no "anliegen" field: on submit the choice is written
 * into the first line of the message, which is why the message is capped a little below the server limit.
 */
const schema = homeSchema.extend({
  anliegen: z.enum(ANLIEGEN, { error: "Bitte wählen Sie aus, worum es geht." }),
  nachricht: z.string().trim().max(4900, "Bitte kürzen Sie Ihre Nachricht auf höchstens 4.900 Zeichen.").optional().or(z.literal("")),
});
type Values = z.input<typeof schema>;
type Field = keyof Values;

const STEP_FIELDS: Field[][] = [
  ["anliegen", "plz"],
  ["name", "kontakt", "nachricht", "datenschutz"],
];
const STEP_TITLE = ["Ihr Anliegen", "Ihre Kontaktdaten"];

function utm() {
  const p = new URLSearchParams(location.search);
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const v = p.get(k);
    if (v) out[k] = v;
  }
  return out;
}

const labelCls = "block text-sm font-semibold text-keramik";
const inputCls =
  "mt-2 w-full rounded-chip border border-keramik/45 bg-keramik/[0.06] px-4 text-base text-keramik transition-[border-color,background-color] duration-(--duration-short) hover:border-keramik/70 focus:border-keramik focus:bg-keramik/10 focus-visible:outline-keramik aria-[invalid=true]:border-signal";

/** Inline error on the dark ground: light text (contrast), the red only as a marker. Linked via aria-describedby. */
function Fehler({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm font-semibold text-keramik">
      <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-signal text-[0.7rem] leading-none text-white">
        !
      </span>
      <span>{text}</span>
    </p>
  );
}

/**
 * Closing contact form in two steps (react-hook-form + zod, server action submitLead("home")).
 * Step 1: Anliegen + PLZ. Step 2: name, e-mail or phone, message, consent, honeypot.
 * Made for a dark ground (bg-ink, text-keramik).
 */
export function KontaktSchritte({ className }: { className?: string }) {
  const uid = useId();
  const reduced = useReducedMotion();
  const [nav, setNav] = useState<{ step: number; dir: number; focus: Field | null }>({ step: 0, dir: 1, focus: null });
  const { step, dir } = nav;
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<LeadResult | null>(null);
  const { register, handleSubmit, trigger, setError, setFocus, control, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { plz: "", name: "", kontakt: "", nachricht: "", fax: "" },
  });
  const anliegen = useWatch({ control, name: "anliegen" });
  const plz = useWatch({ control, name: "plz" });

  // Focus follows the step: first field of the new step, or the field with the error that sent the user back.
  const shown = useRef(0);
  useEffect(() => {
    if (shown.current === nav.step) return;
    shown.current = nav.step;
    setFocus(nav.focus ?? STEP_FIELDS[nav.step][0]);
  }, [nav, setFocus]);

  const goTo = (to: number, focus?: Field) => setNav((n) => ({ step: to, dir: to > n.step ? 1 : -1, focus: focus ?? null }));

  const next = async () => {
    // validates step 1 only; on failure react-hook-form focuses the first invalid field
    if (await trigger(STEP_FIELDS[0], { shouldFocus: true })) goTo(1);
  };

  const send = (v: Values) =>
    startTransition(async () => {
      const { anliegen: topic, nachricht, ...rest } = v;
      const message = [`Anliegen: ${topic}`, nachricht?.trim()].filter(Boolean).join("\n\n");
      const res = await submitLead("home", { ...rest, nachricht: message }, { utm: utm(), path: location.pathname, turnstile: turnstileToken() });
      turnstileErneuern();
      if (!res.ok && res.fieldErrors) {
        const keys = Object.keys(res.fieldErrors) as Field[];
        for (const k of keys) setError(k, { message: res.fieldErrors[k]?.[0] });
        const first = STEP_FIELDS.flat().find((f) => keys.includes(f));
        if (first && STEP_FIELDS[0].includes(first)) goTo(0, first);
        else if (first) setFocus(first);
      }
      setResult(res);
    });

  if (result?.ok) return <Gesendet>Wir melden uns bei Ihnen, in der Regel am nächsten Werktag.</Gesendet>;

  const id = (name: string) => `${uid}-${name}`;
  const err = (name: Field) => errors[name]?.message;
  const described = (name: Field, extra?: string) => [err(name) ? id(`${name}-e`) : null, extra ?? null].filter(Boolean).join(" ") || undefined;
  const share = (step + 1) / STEP_FIELDS.length;

  return (
    <form
      noValidate
      aria-label="Anfrage in zwei Schritten"
      className={cn("relative text-keramik", className)}
      onSubmit={(e) => {
        if (step === 0) {
          e.preventDefault();
          void next();
          return;
        }
        void handleSubmit(send, (bad) => {
          // an error in a field of step 1 (not visible now): go back to it
          const first = STEP_FIELDS[0].find((f) => bad[f]);
          if (first) goTo(0, first);
        })(e);
      }}
    >
      {/* Progress: the red bar settles first, the knob follows and overshoots a little (secondary motion). Same look as the budget slider. */}
      <div>
        <p aria-live="polite" className="label flex flex-wrap justify-between gap-x-6 text-keramik">
          <span>
            Schritt {step + 1} von {STEP_FIELDS.length}
          </span>
          <span className="text-keramik/75">{STEP_TITLE[step]}</span>
        </p>
        <div aria-hidden className="relative mt-3 h-1.5 rounded-full bg-keramik/20">
          <span className="absolute inset-0 origin-left rounded-full bg-signal transition-transform duration-(--duration-medium) ease-(--ease-settle)" style={{ transform: `scaleX(${share})` }} />
          <span
            className="absolute inset-0 transition-transform delay-75 duration-(--duration-long) ease-[cubic-bezier(0.34,1.3,0.64,1)]"
            style={{ transform: `translateX(${(share - 1) * 100}%)` }}
          >
            <span className="absolute right-0 top-1/2 size-5 -translate-y-1/2 translate-x-1/2 rounded-full border-[3px] border-signal bg-white shadow-2" />
          </span>
        </div>
      </div>

      <motion.div
        key={step}
        initial={reduced ? false : { x: dir * 56, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ x: { type: "spring", stiffness: 320, damping: 19, mass: 0.9 }, opacity: { duration: 0.2 } }}
        className="mt-8 grid gap-6"
      >
        {step === 0 ? (
          <>
            <fieldset>
              <legend id={id("anliegen-l")} className={labelCls}>
                Worum geht es?
              </legend>
              <div role="radiogroup" aria-labelledby={id("anliegen-l")} aria-required aria-invalid={Boolean(err("anliegen"))} aria-describedby={described("anliegen")} className="mt-3 flex flex-wrap gap-3">
                {ANLIEGEN.map((o) => (
                  <label
                    key={o}
                    className={cn(
                      "group/chip inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-chip border border-keramik/45 py-2 pl-4 pr-5 font-semibold transition-[background-color,border-color,color,transform] duration-(--duration-short) ease-(--ease-snap) hover:border-keramik active:scale-95 has-[:checked]:border-keramik has-[:checked]:bg-keramik has-[:checked]:text-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3 has-[:focus-visible]:outline-keramik",
                      anliegen === o && s.chip,
                    )}
                  >
                    <input type="radio" value={o} aria-describedby={described("anliegen")} className="sr-only" {...register("anliegen")} />
                    <svg viewBox="0 0 16 16" aria-hidden className="size-4" fill="none" stroke="currentColor">
                      <circle cx="8" cy="8" r="6.5" strokeWidth="1.5" className="opacity-70 group-has-[:checked]/chip:opacity-0" />
                      <path d="M3 8.5l3 3 7-7" strokeWidth="2.5" className="origin-center scale-0 transition-transform duration-(--duration-short) ease-(--ease-snap) group-has-[:checked]/chip:scale-100" />
                    </svg>
                    {o}
                  </label>
                ))}
              </div>
              <Fehler id={id("anliegen-e")} text={err("anliegen")} />
            </fieldset>

            <div className="max-w-xs">
              <label htmlFor={id("plz")} className={labelCls}>
                Postleitzahl
              </label>
              <input
                id={id("plz")}
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={5}
                aria-required
                aria-invalid={Boolean(err("plz"))}
                aria-describedby={described("plz", id("plz-h"))}
                className={cn(inputCls, "h-12 tabular-nums")}
                {...register("plz")}
              />
              <p id={id("plz-h")} className="mt-2 text-sm text-keramik/75">
                Fünf Ziffern, damit wir Ihre Anfrage dem Ort zuordnen können.
              </p>
              <Fehler id={id("plz-e")} text={err("plz")} />
            </div>

            <div>
              <Button type="submit" variant="light" arrow>
                Weiter
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-keramik/75">
              Anliegen: <span className="font-semibold text-keramik">{anliegen}</span>, Postleitzahl <span className="font-semibold tabular-nums text-keramik">{plz}</span>
            </p>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor={id("name")} className={labelCls}>
                  Name
                </label>
                <input id={id("name")} type="text" autoComplete="name" aria-required aria-invalid={Boolean(err("name"))} aria-describedby={described("name")} className={cn(inputCls, "h-12")} {...register("name")} />
                <Fehler id={id("name-e")} text={err("name")} />
              </div>
              <div>
                <label htmlFor={id("kontakt")} className={labelCls}>
                  E-Mail oder Telefon
                </label>
                <input id={id("kontakt")} type="text" autoComplete="email" aria-required aria-invalid={Boolean(err("kontakt"))} aria-describedby={described("kontakt")} className={cn(inputCls, "h-12")} {...register("kontakt")} />
                <Fehler id={id("kontakt-e")} text={err("kontakt")} />
              </div>
            </div>
            <div>
              <label htmlFor={id("nachricht")} className={labelCls}>
                Ihre Nachricht <span className="font-normal text-keramik/75">(freiwillig)</span>
              </label>
              <textarea id={id("nachricht")} rows={4} aria-invalid={Boolean(err("nachricht"))} aria-describedby={described("nachricht")} className={cn(inputCls, "resize-y py-3")} {...register("nachricht")} />
              <Fehler id={id("nachricht-e")} text={err("nachricht")} />
            </div>
            <div>
              <div className="flex items-start gap-3">
                <input
                  id={id("datenschutz")}
                  type="checkbox"
                  aria-required
                  aria-invalid={Boolean(err("datenschutz"))}
                  aria-describedby={described("datenschutz")}
                  className="mt-0.5 size-6 shrink-0 cursor-pointer accent-keramik focus-visible:outline-keramik"
                  {...register("datenschutz")}
                />
                <label htmlFor={id("datenschutz")} className="text-sm leading-relaxed text-keramik/90">
                  {CONSENT_TEXT}
                </label>
              </div>
              <p className="mt-1 pl-9 text-sm">
                <Link href="/datenschutz" className="inline-flex min-h-11 items-center font-semibold text-keramik underline underline-offset-4 hover:decoration-2 focus-visible:outline-keramik">
                  Datenschutzerklärung lesen
                </Link>
              </p>
              <Fehler id={id("datenschutz-e")} text={err("datenschutz")} />
              <SpamSchutz />
            </div>
            <Honeypot {...register("fax")} />
            {result && !result.ok && (
              <p role="alert" className="flex items-start gap-2 border-l-[3px] border-signal pl-4 text-sm font-semibold text-keramik">
                {result.message}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <Button type="button" variant="outline-light" onClick={() => goTo(0)}>
                Zurück
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Wird gesendet …" : "Anfrage senden"}
              </Button>
            </div>
          </>
        )}
      </motion.div>
    </form>
  );
}
