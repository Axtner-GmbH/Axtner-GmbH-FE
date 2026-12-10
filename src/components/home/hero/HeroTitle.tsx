import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import s from "./hero.module.css";

/** Words with their characters and the running character index (drives the stagger). */
function splitWords(text: string) {
  const out: { chars: string[]; start: number }[] = [];
  let start = 0;
  for (const word of text.split(" ")) {
    if (!word) continue;
    const chars = Array.from(word);
    out.push({ chars, start });
    start += chars.length;
  }
  return out;
}

/**
 * Homepage H1 with a split-text entrance: words stay whole (natural line breaks), characters rise one after the other.
 * The split is done on the server, the motion is plain CSS (hero.module.css): no JavaScript, no layout shift, LCP unaffected.
 * Screen readers get the intact sentence (aria-label); `textContent` is still exactly `text`.
 */
export function HeroTitle({ text, className }: { text: string; className?: string }) {
  const words = splitWords(text);
  return (
    <h1 aria-label={text} className={cn("max-w-3xl text-[clamp(2.2rem,1.3rem+2.9vw,4.4rem)] font-bold leading-[1.02] tracking-[-0.03em]", className)}>
      <span aria-hidden>
        {words.map(({ chars, start }, w) => (
          <span key={w}>
            <span className={s.word}>
              {chars.map((ch, c) => (
                <span key={c} className={s.char} style={{ "--i": start + c } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </span>
            {w < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </h1>
  );
}

/** Wrapper for the hero buttons: each direct child arrives after the headline, with a small pull-back first. */
export function HeroActions({ children, className, delayMs = 900 }: { children: ReactNode; className?: string; delayMs?: number }) {
  return (
    <div className={cn(s.actions, "flex flex-wrap items-center gap-4", className)} style={{ "--hero-actions-delay": `${delayMs}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
