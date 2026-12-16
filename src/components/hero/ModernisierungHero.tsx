import { existsSync } from "node:fs";
import path from "node:path";
import type { ImageRef } from "@/lib/data/types";
import { img } from "@/content/images";
import { HeroText, type HeroBase } from "./HeroText";
import { VorherNachher } from "./VorherNachher";
import { cn } from "@/lib/utils";

/** The real "before" photo (requested in .ai/image-requests.md as *bad-vorher*); until it exists the after photo is shown aged. */
const BEFORE = img("bad-vorher", "Altes Badezimmer mit kleinen, farbigen Fliesen, Duschtasse und älteren Armaturen", "16:9");

/**
 * Badmodernisierung hero "Heute | Neu": the whole banner is a before/after comparison, full-bleed, with the huge words
 * HEUTE and NEU that swap as the handle moves. The text floats over it as a card (the card of the Leistungen final scene);
 * on phones the card overlaps the lower edge of the picture. On desktop the card leaves out the phone block (it is in the
 * top bar and the side tab) and the banner keeps a minimum height, so the card always ends well above HEUTE.
 */
export function ModernisierungHero({
  image,
  before,
  line = "from-wasser to-[#4f9399]",
  caption,
  ...text
}: HeroBase & { image?: ImageRef; before?: ImageRef; line?: string; caption?: string }) {
  // a page can bring its own before photo (Heizungsmodernisierung: the old boiler); Bad waits for bad-vorher
  const own = before ?? BEFORE;
  const realBefore = existsSync(path.join(process.cwd(), "public", own.src));
  const after = image ?? img("badmodernisierung", "Modernisiertes Badezimmer", "16:9");
  return (
    <section className="relative bg-kalk text-ink" aria-labelledby={`${text.id}-h1`}>
      <div className="relative flex flex-col lg:block lg:h-[calc(100svh-4rem)] lg:max-h-[62rem] lg:min-h-[52rem]">
        <VorherNachher
          before={realBefore ? own : after}
          after={after}
          aged={!realBefore}
          caption={caption}
          className="order-2 aspect-[4/5] sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto"
        />
        <div className="container-x relative z-10 order-1 pb-6 pt-6 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:top-0 lg:mt-0 lg:pb-0 lg:pt-8">
          <HeroText
            {...text}
            split={false}
            contactClassName="lg:hidden"
            className="hero-open rounded-float bg-keramik/95 p-6 shadow-3 backdrop-blur-md md:p-8 lg:pointer-events-auto lg:max-w-[34rem]"
          />
        </div>
      </div>
      <span aria-hidden className={cn("hero-line absolute inset-x-0 bottom-0 z-10 block h-1 bg-gradient-to-r", line)} />
    </section>
  );
}
