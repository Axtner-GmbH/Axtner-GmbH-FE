"use client";

import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ease, softSpring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/**
 * Step wizard frame: steps slide 40 px with overshoot (direction aware), progress bar fills with a spring
 * and its leading dot wobbles (secondary action). Buttons: "Vorheriger Schritt" / "Nächster Schritt" / "Senden".
 *
 * Counting matches what the page promises: a tool announced with "sechs Fragen" counts "Frage 1 von 6". The steps after
 * the questions (result, contact details) have a name instead of a number (`danach`), and the pipe is full by then.
 */
export function WizardShell({
  step,
  total,
  direction,
  onBack,
  onNext,
  isLast,
  pending,
  children,
  labels,
  danach = [],
}: {
  step: number;
  total: number;
  direction: 1 | -1;
  onBack: () => void;
  onNext: () => void;
  isLast: boolean;
  pending?: boolean;
  children: ReactNode;
  labels?: { next?: string; submit?: string };
  /** names of the last steps that are not questions, e.g. ["Ihr Preisrahmen", "Ihre Kontaktdaten"] */
  danach?: string[];
}) {
  const fragen = total - danach.length;
  const gezaehlt = Math.min(step + 1, fragen);
  const inFragen = step < fragen;
  const progress = useSpring(gezaehlt / fragen, softSpring);
  const width = useTransform(progress, (p) => `${p * 100}%`);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    progress.set(gezaehlt / fragen);
  }, [progress, gezaehlt, fragen]);

  // Move focus to the new step's first control (keyboard + screen reader users)
  useEffect(() => {
    if (step === 0) return;
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("input:not([tabindex='-1']), select, textarea")?.focus(), 350);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <div className="rounded-float border border-fuge bg-keramik p-5 shadow-2 sm:p-6 md:p-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm font-semibold">
        <span aria-live="polite">{inFragen ? `${danach.length ? "Frage" : "Schritt"} ${step + 1} von ${fragen}` : danach[step - fragen]}</span>
        {danach.length > 0 && step < total - 1 && <span className="text-schiefer">{inFragen ? `Danach: ${danach[0]}` : "Anfrage nur, wenn Sie möchten"}</span>}
      </div>
      <div
        className="relative mt-4 h-[3px] bg-fuge"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={fragen}
        aria-valuenow={gezaehlt}
        aria-label="Fortschritt"
      >
        {/* "Die Leitung": one joint per step, water flows up to the current step */}
        <motion.div className="absolute inset-y-0 left-0 bg-gradient-to-r from-wasser to-kupfer" style={{ width }} />
        {Array.from({ length: fragen }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-chip border-2 transition-colors duration-(--duration-short)",
              i < gezaehlt ? "border-kupfer bg-kupfer" : "border-schiefer bg-keramik",
            )}
            style={{ left: `${((i + 1) / fragen) * 100}%` }}
          />
        ))}
      </div>

      <div ref={panel} className="relative mt-8 min-h-72 overflow-hidden md:mt-10">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1, transition: { duration: 0.42, ease: ease.overshoot } },
              exit: (d: number) => ({ x: d * -40, opacity: 0, transition: { duration: 0.25, ease: ease.inOut } }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={onBack}>
            Vorheriger Schritt
          </Button>
        ) : (
          <span />
        )}
        <Button type={isLast ? "submit" : "button"} onClick={isLast ? undefined : onNext} disabled={pending} arrow>
          {isLast ? (pending ? "Wird gesendet …" : labels?.submit ?? "Senden") : labels?.next ?? "Nächster Schritt"}
        </Button>
      </div>
    </div>
  );
}
