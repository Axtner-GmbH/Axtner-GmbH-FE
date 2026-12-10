import type { ImageRef } from "@/lib/data/types";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { HeroText, type HeroBase } from "./HeroText";
import { SchwellePlan } from "./SchwelleZeichnung";

/**
 * Barrierefreies Bad hero "Der Plan": the banner is a plan sheet lying on grid paper. The section through the bath fills
 * the sheet and turns from the old bath into the barrier-free one; the page text is the sheet's title block, with the
 * photo, project and maker below it. A Fachbetrieb shows what it plans – drawn, not promised.
 */
export function BarrierefreiHero({ image, ...text }: HeroBase & { image?: ImageRef }) {
  return (
    <section className="relative overflow-hidden bg-kalk text-ink" aria-labelledby={`${text.id}-h1`}>
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(7_6_4/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(7_6_4/0.05)_1px,transparent_1px)] bg-[size:48px_48px]"
      />
      <div className="container-x relative pb-16 pt-8 md:pb-20 lg:pt-10">
        <Breadcrumbs items={text.crumbs} />
        <div className="mt-6 lg:mt-8">
          <SchwellePlan photo={image}>
            <HeroText {...text} split={false} showCrumbs={false} />
          </SchwellePlan>
        </div>
      </div>
      <span aria-hidden className="hero-line absolute inset-x-0 bottom-0 block h-1 bg-gradient-to-r from-wasser to-[#4f9399]" />
    </section>
  );
}
