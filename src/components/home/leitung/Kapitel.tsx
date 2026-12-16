import { existsSync } from "node:fs";
import { join } from "node:path";
import type { CSSProperties, ReactNode } from "react";
import { LinkButton } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import type { ImageRef } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export type Medium = "wasser" | "waerme" | "beide";

/**
 * A homepage chapter: number, a very large chapter word and the chapter content, optionally closed by one button.
 * The word ([data-wort]) and the button ([data-cta]) are targets of the snaking line (Leitung.tsx).
 */
export function Kapitel({
  id,
  nr,
  wort,
  bg = "bg-kalk",
  dark = false,
  bild,
  cta,
  children,
}: {
  id?: string;
  /** "01" … – a real sequence through the page */
  nr?: string;
  /** chapter word, set very large ("Bad", "Heizung") */
  wort?: string;
  /** background of the chapter head, the same as the first section inside */
  bg?: string;
  dark?: boolean;
  /** optional still life next to the chapter word; shown only once the file exists (requested in .ai/image-requests.md) */
  bild?: ImageRef;
  /** the button the pipe leads into at the end of the chapter */
  cta?: { label: string; href: string };
  children: ReactNode;
}) {
  const zeigeBild = bild && existsSync(join(process.cwd(), "public", bild.src));

  return (
    // the first section after the chapter word starts close under it, so word and heading read as one block
    <div id={id} className="relative isolate scroll-mt-24 [&>header+*]:!pt-8 lg:[&>header+*]:!pt-10">
      {wort && (
        <header className={cn("relative", bg, dark && "text-keramik")}>
          <div className="container-x pt-16 lg:pt-24">
            <div className="relative grid items-end gap-8 lg:grid-cols-12">
              <div aria-hidden className="relative lg:col-span-8">
                <p data-anim="up" className={cn("font-kapitel text-2xl leading-none tabular-nums", dark ? "text-keramik/70" : "text-ink-700")}>{nr}</p>
                {/* long words ("Haustechnik") get a smaller size, so the word always stays on one line */}
                <p
                  data-wort
                  data-anim="letters"
                  className={cn(
                    "mt-4 whitespace-nowrap font-kapitel uppercase tracking-[-0.005em] [hyphens:none] [text-box:trim-both_cap_alphabetic]",
                    wort.length > 8 ? "text-[clamp(3rem,0.5rem+8.5vw,10rem)]" : "text-[clamp(4.5rem,1.5rem+11vw,12.5rem)]",
                    // after the size: tailwind-merge drops a line height that comes before a font size
                    "leading-[0.8]",
                  )}
                >
                  {/* each letter springs up on its own as the chapter scrolls in (Entrances.tsx) */}
                  {Array.from(wort, (ch, i) => (
                    <span key={i} data-letter style={{ "--i": i } as CSSProperties}>
                      {ch}
                    </span>
                  ))}
                </p>
              </div>
              {zeigeBild && (
                <div data-anim="scale" style={{ "--i": 2 } as CSSProperties} className="hidden lg:col-span-4 lg:block">
                  <Img image={bild} raw sizes="30vw" className="aspect-[4/3] rounded-card" imgClassName="parallax-img" />
                </div>
              )}
            </div>
          </div>
        </header>
      )}

      {children}

      {cta && (
        <div className={cn("relative pb-16 lg:pb-24", bg, dark && "text-keramik")}>
          <div className="container-x">
            <div data-cta data-anim="up" className="inline-flex">
              <LinkButton href={cta.href} arrow className="rounded-card px-6 py-3.5">
                {cta.label}
              </LinkButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
