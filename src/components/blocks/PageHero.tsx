import { ViewTransition } from "react";
import type { ImageRef, Link as LinkT } from "@/lib/data/types";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { cn } from "@/lib/utils";
import { Label } from "./SectionTitle";

/**
 * Page hero: the page's only H1 (finding 10). Light limestone band (reading pages are never dark).
 * The image is the LCP element (priority) and morphs from cards (view transition).
 * The headline is the page's one orchestrated entrance (data-hero-settle).
 */
export function PageHero({
  eyebrow,
  heading,
  text,
  image,
  ctas,
  breadcrumbs,
  transitionName,
  compact,
  werkzeug,
}: {
  eyebrow?: string;
  heading: string;
  text?: string;
  image?: ImageRef;
  ctas?: LinkT[];
  breadcrumbs?: { name: string; href: string }[];
  transitionName?: string;
  compact?: boolean;
  /** Calculator pages: on phones only breadcrumb, H1 and one sentence, so the tool starts on the first screen. */
  werkzeug?: boolean;
}) {
  return (
    <section className="relative bg-kalk text-ink">
      <div
        className={cn(
          "container-x grid grid-cols-1 items-center gap-10 pt-10 lg:gap-16",
          compact ? "pb-12 md:pb-16" : "pb-16 md:pb-24",
          werkzeug && "max-lg:pb-6 max-lg:pt-5",
          image && "lg:grid-cols-[1.15fr_1fr]",
        )}
      >
        <div className={cn(compact ? "lg:py-6" : "lg:py-10")}>
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
          {eyebrow && <Label className={cn("mt-8", werkzeug && "max-lg:hidden")}>{eyebrow}</Label>}
          <h1 data-hero-settle className={cn("max-w-4xl text-display font-bold text-balance max-sm:hyphens-auto wrap-break-word", eyebrow ? "mt-3" : "mt-8", werkzeug && "max-lg:text-h2")}>
            {heading}
          </h1>
          {text && <p className={cn("measure mt-6 text-lead text-schiefer", werkzeug && "max-lg:mt-3 max-lg:text-base")}>{text}</p>}
          {ctas && ctas.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-4">
              {ctas.map((c, i) => (
                <LinkButton key={c.href} href={c.href} variant={i === 0 ? "primary" : "outline"}>
                  {c.label}
                </LinkButton>
              ))}
            </div>
          )}
        </div>
        {image && (
          <ViewTransition name={transitionName}>
            <Img
              image={image}
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className={cn("hero-open rounded-card", werkzeug && "max-lg:hidden", compact ? "aspect-[16/10]" : "aspect-[4/3] lg:aspect-[6/7] lg:max-h-[calc(100svh-13rem)] lg:w-full")}
            />
          </ViewTransition>
        )}
      </div>
      {/* the pipe as base line: draws across once */}
      <span aria-hidden className="hero-line absolute inset-x-0 bottom-0 block h-[3px] bg-gradient-to-r from-wasser via-kupfer to-signal" />
    </section>
  );
}
