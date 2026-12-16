import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** Teach tailwind-merge the custom theme tokens, so `text-h2` (size) and `text-ink` (colour) don't cancel each other. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["display-xl", "display", "h2", "h3", "lead", "label"],
      color: ["kalk", "keramik", "ink", "ink-700", "ink-800", "schiefer", "signal", "signal-700", "wasser", "kupfer", "eiche", "fuge", "paper", "muted", "red", "red-50", "red-700", "water"],
      radius: ["chip", "card", "float"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEuro(value: number, opts: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    ...opts,
  }).format(value);
}

/** Product price; 0 means the price is given on request (no real price yet). */
export function formatPrice(value: number, prefix = "") {
  return value > 0 ? `${prefix}${formatEuro(value)}` : "Preis auf Anfrage";
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "long", year: "numeric" }).format(
    new Date(iso),
  );
}

export function formatArea(m2: number) {
  return `${m2.toLocaleString("de-DE", { maximumFractionDigits: 2 })} m²`;
}

/** view-transition-name from a path (must be a valid CSS identifier). */
export function vtName(path: string) {
  return `hero-${path.replace(/^\/+/, "").replace(/[^a-z0-9-]/gi, "-") || "home"}`;
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://axtner-gmbh.de";

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}
