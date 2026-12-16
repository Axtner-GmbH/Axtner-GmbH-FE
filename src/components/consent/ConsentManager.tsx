"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import {
  acceptAll,
  consentCategories,
  openConsentSettings,
  rejectAll,
  setConsent,
  useConsent,
  useConsentSettingsOpen,
  type ConsentCategory,
} from "@/lib/consent/store";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/**
 * Own consent manager (no third-party CMP).
 * "Alle ablehnen" and "Alle akzeptieren" have the same visual weight (as on the old site, kept compliant).
 */
export function ConsentManager() {
  const consent = useConsent();
  const settingsOpen = useConsentSettingsOpen();
  const showBanner = !consent.answered && !settingsOpen;

  return (
    <>
      <AnimatePresence>{showBanner && <Banner key="banner" />}</AnimatePresence>
      <AnimatePresence>{settingsOpen && <Settings key="settings" />}</AnimatePresence>
      <button
        type="button"
        onClick={() => openConsentSettings(true)}
        className="fixed bottom-20 left-4 z-40 md:bottom-4 grid size-11 place-items-center rounded-chip border border-fuge bg-keramik text-ink shadow-2 transition-colors hover:border-ink"
        aria-label="Cookie-Dialog öffnen"
      >
        <Icon name="cookie" className="size-5" />
      </button>
    </>
  );
}

function Banner() {
  const titleId = useId();
  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1, transition: { duration: 0.6, ease: ease.out, delay: 0.6 } }}
      exit={{ y: 40, opacity: 0, transition: { duration: 0.3, ease: ease.inOut } }}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-float border-t-[3px] border-ink bg-keramik p-6 text-ink shadow-3 md:p-8"
    >
      <h2 id={titleId} className="text-lg font-bold">
        Privatsphäreeinstellungen
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">
        Wir verwenden nur notwendige Cookies, solange Sie nichts anderes wählen. Mit Ihrer Zustimmung laden wir zusätzlich
        externe Inhalte wie Google Maps und messen auf unserem eigenen Server die Ladezeiten. Sie können Ihre Auswahl jederzeit über das
        Cookie-Symbol unten links ändern. Mehr in der{" "}
        <Link href="/datenschutz" className="font-semibold underline underline-offset-4">
          Datenschutzerklärung
        </Link>{" "}
        und im{" "}
        <Link href="/impressum" className="font-semibold underline underline-offset-4">
          Impressum
        </Link>
        .
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <button type="button" onClick={() => openConsentSettings(true)} className={buttonClass("ghost", "px-4")}>
          Einstellungen öffnen
        </button>
        <button type="button" onClick={rejectAll} className={buttonClass("outline", "px-4")}>
          Alle ablehnen
        </button>
        <button type="button" onClick={acceptAll} className={buttonClass("outline", "px-4")}>
          Alle akzeptieren
        </button>
      </div>
    </motion.div>
  );
}

function Settings() {
  const consent = useConsent();
  const [draft, setDraft] = useState(consent.categories);
  const titleId = useId();
  const dialog = useRef<HTMLDivElement>(null);

  // Focus trap + Esc
  useEffect(() => {
    const el = dialog.current;
    const prev = document.activeElement as HTMLElement | null;
    el?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") openConsentSettings(false);
      if (e.key === "Tab" && el) {
        const f = el.querySelectorAll<HTMLElement>("button, input, a[href]");
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, []);

  const save = (c: Record<ConsentCategory, boolean>) => {
    setConsent(c);
    openConsentSettings(false);
  };

  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-ink/60 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1, transition: { duration: 0.5, ease: ease.overshoot } }}
        exit={{ y: 20, scale: 0.98, transition: { duration: 0.2 } }}
        data-lenis-prevent
        className="max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-float bg-keramik p-6 text-ink shadow-3 md:p-10"
      >
        <div className="flex items-start justify-between gap-6">
          <h2 id={titleId} className="text-2xl font-bold">
            Datenschutz-Einstellungen
          </h2>
          <button type="button" onClick={() => openConsentSettings(false)} aria-label="Schließen" className="rounded-chip p-2 hover:bg-kalk">
            <Icon name="close" />
          </button>
        </div>
        <ul className="mt-6 divide-y divide-fuge">
          {consentCategories.map((c) => (
            <li key={c.id} className="flex gap-6 py-5">
              <div className="flex-1">
                <p className="font-bold">{c.label}</p>
                <p className="mt-1 text-sm text-schiefer">{c.description}</p>
                {c.services.length > 0 && <p className="mt-2 text-sm text-schiefer">Dienste: {c.services.join(", ")}</p>}
              </div>
              <Toggle
                label={c.label}
                checked={draft[c.id]}
                disabled={c.required}
                onChange={(v) => setDraft((d) => ({ ...d, [c.id]: v }))}
              />
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <button type="button" onClick={() => save({ necessary: true, functional: false, analytics: false, marketing: false })} className={buttonClass("outline", "px-4")}>
            Alle ablehnen
          </button>
          <button type="button" onClick={() => save(draft)} className={buttonClass("outline", "px-4")}>
            Auswahl speichern
          </button>
          <button type="button" onClick={() => save({ necessary: true, functional: true, analytics: true, marketing: true })} className={buttonClass("outline", "px-4")}>
            Alle akzeptieren
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={cn("relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center", disabled && "cursor-not-allowed opacity-60")}>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span className="absolute inset-0 rounded-full bg-stone-400 transition-colors peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal" />
      <span className="absolute left-1 size-6 rounded-full bg-keramik shadow-1 transition-transform duration-(--duration-short) ease-(--ease-snap) peer-checked:translate-x-6" />
    </label>
  );
}
