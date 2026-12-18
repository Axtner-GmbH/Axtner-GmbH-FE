import "server-only";
import { headers } from "next/headers";

/**
 * Spam protection for the form and planner server actions (Frappe only accepts the website's module tokens, so the
 * website itself has to stop floods):
 *  1. a limit per visitor IP and kind of request (in memory: the website runs as one Node process), and
 *  2. Cloudflare Turnstile, when TURNSTILE_SECRET_KEY (server) and NEXT_PUBLIC_TURNSTILE_SITE_KEY (browser) are set.
 *     Without keys only the limit and the honeypot field protect the forms.
 */
const LIMITS = {
  /** contact forms, wizards, planner request: as Frappe's old guest limit (FORM_LIMIT_PRO_STUNDE overrides it, e.g. for e2e tests) */
  anfrage: { max: Number(process.env.FORM_LIMIT_PRO_STUNDE) || 10, fensterMs: 60 * 60_000 },
  bewerbung: { max: Number(process.env.FORM_LIMIT_PRO_STUNDE) || 5, fensterMs: 60 * 60_000 },
  /** planner autosave (every change after a pause) */
  planung: { max: 120, fensterMs: 60 * 60_000 },
};
export type SpamArt = keyof typeof LIMITS;

const g = globalThis as unknown as { __axtnerLimits?: Map<string, number[]> };
const treffer: Map<string, number[]> = (g.__axtnerLimits ??= new Map<string, number[]>());
let aufgeraeumt = 0;

/** Real visitor IP: nginx appends it as the LAST X-Forwarded-For entry (earlier entries come from the client). */
async function besucherIp(): Promise<string> {
  const h = await headers();
  const xff = h.get("x-forwarded-for");
  const letzte = xff?.split(",").map((s) => s.trim()).filter(Boolean).pop();
  return letzte || h.get("x-real-ip") || "unbekannt";
}

function limitErreicht(art: SpamArt, ip: string): boolean {
  const { max, fensterMs } = LIMITS[art];
  const jetzt = Date.now();
  if (jetzt - aufgeraeumt > 10 * 60_000) {
    aufgeraeumt = jetzt;
    for (const [k, t] of treffer) if (!t.length || jetzt - t[t.length - 1] > 60 * 60_000) treffer.delete(k);
  }
  const key = `${art}:${ip}`;
  const liste = (treffer.get(key) ?? []).filter((t: number) => jetzt - t < fensterMs);
  if (liste.length >= max) {
    treffer.set(key, liste);
    return true;
  }
  liste.push(jetzt);
  treffer.set(key, liste);
  return false;
}

export const turnstileAktiv = () => Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

async function turnstileOk(token: string | undefined, ip: string): Promise<boolean> {
  if (!turnstileAktiv()) return true;
  if (!token || token.length > 2048) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, ...(ip !== "unbekannt" ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (e) {
    // Cloudflare unreachable: let the request through (the limit still applies) instead of losing a real inquiry
    console.warn(`[spam] Turnstile-Prüfung nicht erreichbar: ${e instanceof Error ? e.message : String(e)}`);
    return true;
  }
}

/** null = allowed, otherwise the message for the visitor. */
export async function spamPruefen(art: SpamArt, turnstile?: string, { mitTurnstile = true } = {}): Promise<string | null> {
  const ip = await besucherIp();
  if (limitErreicht(art, ip)) {
    return art === "planung"
      ? "Sie haben in kurzer Zeit sehr oft gespeichert. Ihre Planung bleibt in diesem Browser erhalten; bitte versuchen Sie es in einer Stunde erneut."
      : "Sie haben in kurzer Zeit sehr viele Anfragen gesendet. Bitte versuchen Sie es in einer Stunde erneut oder rufen Sie uns an.";
  }
  if (mitTurnstile && !(await turnstileOk(turnstile, ip))) {
    return "Die Sicherheitsprüfung hat nicht geklappt. Bitte warten Sie einen Moment und senden Sie dann erneut.";
  }
  return null;
}
