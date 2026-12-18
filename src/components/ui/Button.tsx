import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/motion/Magnetic";

type Variant = "primary" | "dark" | "light" | "outline" | "outline-light" | "ghost";
type Size = "md" | "sm";

/*
 * One button system for the whole site. Every control that does something looks like one of these:
 *
 *   1 primary                  red, filled    the one main action of a view
 *   2 outline / outline-light  hairline       the alternative next to it (light / dark ground)
 *     dark / light             filled         the main action where red is not available (red or dark ground, tools)
 *   3 ghost                    underlined     a quiet third way
 *
 * Shape: always 6 px (rounded-card). 2 px (rounded-chip) belongs to inputs and tags, round only to badges that are not
 * buttons of their own (arrow in a row, step number). No pills, no square buttons.
 * Size: md 48 px, sm 44 px (header, cards, tools); never below the 44 px touch target. Do not restyle buttons per page.
 *
 * Press squash (0.96) with the `snap` easing: tactile, no glow.
 * Primary only: `.btn-squash` (globals.css) squashes on press and springs back with a slight stretch.
 * Hover: the button fills from the bottom like a basin (::before, transform only).
 */
const base =
  "group/btn relative isolate overflow-hidden inline-flex items-center justify-center gap-3 rounded-card text-[0.9375rem] font-semibold leading-tight transition-[transform,background-color,color,border-color] duration-[var(--duration-short)] ease-snap active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-(--duration-medium) before:ease-(--ease-flow) hover:before:scale-y-100 focus-visible:before:scale-y-100";

const sizes: Record<Size, string> = {
  md: "min-h-12 px-6 py-3",
  sm: "min-h-11 px-4 py-2.5",
};

const variants: Record<Variant, string> = {
  /** Primary action: the only place red appears on a button. */
  primary: "btn-squash bg-signal text-white before:bg-signal-700",
  dark: "bg-ink text-keramik before:bg-schiefer",
  /** For dark (immersive) surfaces only. */
  light: "bg-keramik text-ink before:bg-fuge",
  /** Secondary action. */
  outline: "border border-ink text-ink before:bg-ink hover:text-keramik focus-visible:text-keramik",
  /** Secondary action on dark (immersive) surfaces only. */
  "outline-light": "border border-keramik/70 text-keramik before:bg-keramik hover:text-ink focus-visible:text-ink",
  ghost: "overflow-visible px-0 py-2 text-wasser before:hidden underline decoration-1 underline-offset-4 hover:decoration-2",
};

export function buttonClass(variant: Variant = "primary", className?: string, size: Size = "md") {
  return cn(base, sizes[size], variants[variant], className);
}

/** Icon-only controls (menu, search, close, back to top): the same shape and the same 44 px target. */
export const iconButton = "grid size-11 shrink-0 place-items-center rounded-card transition-colors duration-(--duration-micro)";

/** Only where something genuinely moves you on (next step, planner hand-off). */
function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className="size-4 transition-transform duration-[var(--duration-short)] ease-flow group-hover/btn:translate-x-1"
    >
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
    </svg>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className,
  arrow = false,
  magnetic,
  size,
  ...rest
}: { href: string; children: ReactNode; variant?: Variant; size?: Size; className?: string; arrow?: boolean; magnetic?: boolean } & Omit<
  ComponentProps<typeof Link>,
  "href" | "className"
>) {
  const external = /^https?:/.test(href);
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  const el = external ? (
    <a href={href} className={buttonClass(variant, className, size)} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <Link href={href} className={buttonClass(variant, className, size)} {...rest}>
      {content}
    </Link>
  );
  // Magnetic pull only on the primary call to action (DESIGN-PLAN §7).
  return (magnetic ?? variant === "primary") ? <Magnetic>{el}</Magnetic> : el;
}

export function Button({
  children,
  variant = "primary",
  className,
  arrow = false,
  size,
  ...rest
}: { variant?: Variant; size?: Size; arrow?: boolean } & ComponentProps<"button">) {
  return (
    <button className={buttonClass(variant, className, size)} {...rest}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </button>
  );
}
