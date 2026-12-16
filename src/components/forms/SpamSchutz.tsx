"use client";

import { useEffect, useRef } from "react";

/**
 * Cloudflare Turnstile in "interaction-only" mode: invisible for almost every visitor, a checkbox only when Cloudflare
 * is unsure. Rendered only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (else nothing is loaded from Cloudflare).
 * The token goes to the server action with turnstileToken() and is checked there (src/lib/security/spam.ts).
 */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const tokens = new Map<string, string>();
let laden: Promise<void> | null = null;

function skriptLaden(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  laden ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      laden = null;
      reject(new Error("Turnstile nicht geladen"));
    };
    document.head.appendChild(s);
  });
  return laden;
}

/** The newest token of any widget on the page (undefined without Turnstile). */
export function turnstileToken(): string | undefined {
  return [...tokens.values()].pop();
}

/** Tokens are single-use: after every send, all widgets fetch a new one. */
export function turnstileErneuern() {
  for (const id of tokens.keys()) window.turnstile?.reset(id);
  tokens.clear();
}

export function SpamSchutz() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!SITE_KEY || !ref.current) return;
    let id: string | undefined;
    let aus = false;
    skriptLaden()
      .then(() => {
        if (aus || !ref.current || !window.turnstile) return;
        id = window.turnstile.render(ref.current, {
          sitekey: SITE_KEY,
          appearance: "interaction-only",
          language: "de",
          callback: (t: string) => id && tokens.set(id, t),
          "expired-callback": () => id && tokens.delete(id),
          "error-callback": () => id && tokens.delete(id),
        });
      })
      .catch(() => {});
    return () => {
      aus = true;
      if (id) {
        tokens.delete(id);
        window.turnstile?.remove(id);
      }
    };
  }, []);

  if (!SITE_KEY) return null;
  return <div ref={ref} className="empty:hidden" />;
}
