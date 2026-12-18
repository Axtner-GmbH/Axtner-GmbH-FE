import type { Link as LinkT, OpeningHours } from "@/lib/data/types";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export type HeroBase = {
  /** unique per page: heading id and SVG ids */
  id: string;
  eyebrow?: string;
  heading: string;
  text?: string;
  cta?: LinkT;
  /** optional second action, shown as a quiet text link next to the red button */
  cta2?: LinkT;
  /** short proof points under the lead */
  points?: string[];
  crumbs: { name: string; href: string }[];
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
};

export const heroAction = (cta?: LinkT) => cta ?? { label: "Beratung anfragen", href: "/kontakt" };

/**
 * The text every page hero shares, so all heroes read as one site even when their composition differs:
 * breadcrumbs, eyebrow with the red line, H1, lead, the one red action and the phone with open status.
 * Each hero places it differently (card, title block, cover panel); `light` sets it on a dark ground,
 * `contactClassName` can hide the phone block where the hero has no room (e.g. lg:hidden); `crumbs={false}` leaves the breadcrumbs to the hero, `big` sets the H1 one step larger.
 */
export function HeroText({
  id,
  eyebrow,
  heading,
  text,
  cta,
  cta2,
  points,
  crumbs,
  phone,
  phoneHref,
  hours,
  className,
  split = true,
  light = false,
  big = false,
  showCrumbs = true,
  contactClassName,
}: HeroBase & { className?: string; split?: boolean; light?: boolean; big?: boolean; showCrumbs?: boolean; contactClassName?: string }) {
  const action = heroAction(cta);
  return (
    <div className={className}>
      {showCrumbs && <Breadcrumbs items={crumbs} light={light} />}
      {eyebrow && (
        <p className={cn("flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em]", showCrumbs && "mt-6", light ? "text-keramik/75" : "text-schiefer")}>
          <span aria-hidden className="h-0.5 w-8 bg-signal" /> {eyebrow}
        </p>
      )}
      <div className={cn("mt-5 grid gap-6", split && "md:grid-cols-[1fr_auto] md:items-end md:gap-16")}>
        <div>
          <h1 id={`${id}-h1`} data-hero-settle className={cn("max-w-3xl font-bold", big ? "text-[clamp(2.4rem,1.6rem+2.6vw,4.4rem)] leading-[1.02] tracking-[-0.03em]" : "text-h2")}>
            {heading}
          </h1>
          {text && <p className={cn("measure mt-3 text-lg", light ? "text-keramik/80" : "text-ink-700")}>{text}</p>}
          <HeroPoints points={points} light={light} />
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <LinkButton href={action.href} arrow>
            {action.label}
          </LinkButton>
          {cta2 && <SecondLink cta={cta2} light={light} />}
          <div className={cn("flex flex-col", contactClassName)}>
            <a href={phoneHref} className="figure inline-flex min-h-11 items-center gap-3 text-lg font-semibold underline decoration-transparent underline-offset-4 hover:decoration-current">
              <Icon name="phone" className="size-5 text-signal" /> {phone}
            </a>
            <OpenStatus hours={hours} className={cn("text-sm font-semibold", light && "text-keramik/85")} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** The quiet second hero action: underlined text, no second red button. */
export function SecondLink({ cta, light = false }: { cta: LinkT; light?: boolean }) {
  return (
    <a
      href={cta.href}
      className={cn(
        "inline-flex min-h-11 items-center font-semibold underline decoration-signal decoration-2 underline-offset-[6px] transition-colors duration-(--duration-short) hover:text-signal",
        light ? "text-keramik" : "text-ink",
      )}
    >
      {cta.label}
    </a>
  );
}

/** The page's proof points under the hero lead: a check and a short fact each, in one row that wraps. */
export function HeroPoints({ points, light = false, className }: { points?: string[]; light?: boolean; className?: string }) {
  if (!points?.length) return null;
  return (
    <ul className={cn("mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold", light ? "text-keramik/85" : "text-ink-700", className)}>
      {points.map((p) => (
        <li key={p} className="flex items-center gap-2">
          <Icon name="check" className={cn("size-4 shrink-0", light ? "text-keramik" : "text-signal")} />
          {p}
        </li>
      ))}
    </ul>
  );
}
