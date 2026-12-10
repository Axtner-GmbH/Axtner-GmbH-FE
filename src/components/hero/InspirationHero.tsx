import { HeroText, type HeroBase } from "./HeroText";
import { StilFaecher, type Stil } from "./StilFaecher";
import { cn } from "@/lib/utils";

/**
 * Badinspiration hero "Das Titelblatt": the one dark banner of the Bad pages, like the cover of an interior magazine.
 * The page text is the cover panel, the bath styles (the page's own gallery items) open next to it like a fan.
 */
export function InspirationHero({ styles, label, line = "from-wasser to-[#4f9399]", ...text }: HeroBase & { styles: Stil[]; label?: string; line?: string }) {
  return (
    <section className="relative bg-ink text-keramik" aria-labelledby={`${text.id}-h1`}>
      <StilFaecher items={styles} label={label} cover={<HeroText {...text} split={false} light big />} />
      <span aria-hidden className={cn("hero-line absolute inset-x-0 bottom-0 block h-1 bg-gradient-to-r", line)} />
    </section>
  );
}
