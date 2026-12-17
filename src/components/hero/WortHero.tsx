import type { ImageRef, Link as LinkT, OpeningHours } from "@/lib/data/types";
import { Breadcrumbs } from "@/components/layout/Chrome";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Img } from "@/components/ui/Img";
import { HeroPoints, SecondLink } from "./HeroText";
import { cn } from "@/lib/utils";
import { WortZoom } from "./WortZoom";
import s from "./wortHero.module.css";

export type Flow = "wasser" | "waerme" | "technik" | "alle";

/** Pipe colours per trade (HOMEPAGE-STIL §2): water for bath, copper → red for heat, water → copper for building services. */
const PIPE: Record<
  Flow,
  { from: string; via: string; to: string; tw: string }
> = {
  wasser: {
    from: "var(--color-wasser)",
    via: "#4f9399",
    to: "var(--color-wasser)",
    tw: "from-wasser via-wasser to-[#4f9399]",
  },
  waerme: {
    from: "var(--color-kupfer)",
    via: "var(--color-kupfer)",
    to: "var(--color-signal)",
    tw: "from-kupfer via-kupfer to-signal",
  },
  technik: {
    from: "#8fa3b5",
    via: "var(--color-schiefer)",
    to: "#8fa3b5",
    tw: "from-[#8fa3b5] via-schiefer to-[#8fa3b5]",
  },
  alle: {
    from: "var(--color-wasser)",
    via: "var(--color-kupfer)",
    to: "var(--color-signal)",
    tw: "from-wasser via-kupfer to-signal",
  },
};

/**
 * Page hero "Durch das Wort hinein" (used on /leistungen and every service page below it).
 * First view: text on top (breadcrumbs, eyebrow, H1, lead, action, phone), below it one huge word on stone with the page's
 * photo visible only through the letters, toned and outlined so the word reads on every photo. On large screens scrolling zooms through the word into the photo (WortZoom.tsx); past a quarter
 * it finishes on its own and the final scene builds up: statement, "1975", the next-step card and the pipe.
 * Still first view without JavaScript, with reduced motion or with "Reduziert".
 */
export function WortHero({
  id,
  word,
  eyebrow,
  heading,
  text,
  image,
  cta,
  cta2,
  points,
  crumbs,
  statement,
  flow = "alle",
  phone,
  phoneHref,
  hours,
}: {
  /** unique per page: used for the heading id and the SVG mask */
  id: string;
  word: string;
  eyebrow?: string;
  heading: string;
  text?: string;
  image?: ImageRef;
  cta?: LinkT;
  cta2?: LinkT;
  points?: string[];
  crumbs: { name: string; href: string }[];
  /** the final scene: a short bold line and an italic accent */
  statement: [string, string];
  flow?: Flow;
  phone: string;
  phoneHref: string;
  hours: OpeningHours[];
}) {
  const h1 = `${id}-h1`;
  const mask = `${id}-wort`;
  const grad = `${id}-leitung`;
  // short words get a larger font instead of being stretched; long words are set large and gently condensed to the width
  const chars = [...word].length;
  const fontSize = Math.min(360, 2300 / (chars * 0.7));
  const natural = chars * 0.7 * fontSize;
  const y = 330 + fontSize * 0.36;
  // the drawing is only as high as the word (umlaut dots included) and the pipe under it
  const top = y - fontSize * 0.95;
  const pipe = PIPE[flow];
  // one trade, one stone: Heizung sits on dark stone (glowing copper), Haustechnik on light stone with the word drawn
  // as a technical outline with dimension ticks, Bad and the hub keep the light limestone
  const dark = flow === "waerme";
  const tech = flow === "technik";
  const action = cta ?? { label: "Beratung anfragen", href: "/kontakt" };

  return (
    <section
      data-zoom=""
      className={cn(
        "relative",
        dark ? "bg-ink text-keramik" : "bg-kalk text-ink",
        dark && s.dunkel,
        s.zoom,
      )}
      aria-labelledby={h1}
    >
      <WortZoom />
      <div className={s.frame}>
        {/* 1 the photo, full-bleed */}
        {image && (
          <Img
            image={image}
            priority
            sizes="100vw"
            className={cn("absolute inset-0", s.photo)}
          />
        )}

        <span aria-hidden className={s.ton} />

        {/* 2 the final scene over the darkened photo (only shown in the moving version) */}
        <div
          className={cn(
            "absolute inset-0 flex-col justify-between bg-gradient-to-t from-ink/90 via-ink/45 to-ink/30 text-keramik",
            s.after,
          )}
        >
          <span
            aria-hidden
            className={cn(
              "figure pointer-events-none absolute -right-[0.06em] top-16 select-none text-[clamp(7rem,4rem+16vw,22rem)] font-bold leading-none text-transparent",
              s.year,
            )}
          >
            1975
          </span>

          <div className="container-x pt-28 lg:pt-32">
            <p
              className={cn(
                "flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-keramik/80",
                s.in1,
              )}
            >
              <span aria-hidden className="h-0.5 w-8 bg-signal" /> Axtner GmbH ·
              Bad Wörishofen
            </p>
          </div>

          <div className="container-x grid items-end gap-10 pb-16 md:pb-20 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            <p className="text-[clamp(2.4rem,1.5rem+3.8vw,5.6rem)] font-bold leading-[1.02] tracking-[-0.03em]">
              <span className={cn("block", s.in1)}>{statement[0]}</span>
              <span
                className={cn(
                  "mt-2 block font-serif text-[0.72em] font-normal italic tracking-normal text-keramik/90",
                  s.in2,
                )}
              >
                {statement[1]}
              </span>
            </p>

            <div
              className={cn(
                "rounded-float bg-keramik/95 p-6 text-ink shadow-3 backdrop-blur-md md:p-8",
                s.in3,
              )}
            >
              <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-schiefer">
                <span aria-hidden className="h-0.5 w-8 bg-signal" /> Ihr
                nächster Schritt
              </p>
              {text && <p className="mt-4 text-lg text-ink-700">{text}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <LinkButton href={action.href} arrow>
                  {action.label}
                </LinkButton>
                {cta2 && <SecondLink cta={cta2} />}
                <div className="flex flex-col">
                  <a
                    href={phoneHref}
                    className="figure inline-flex min-h-11 items-center gap-3 font-semibold underline decoration-transparent underline-offset-4 hover:decoration-ink"
                  >
                    <Icon name="phone" className="size-5 text-signal" /> {phone}
                  </a>
                  <OpenStatus hours={hours} className="text-sm font-semibold" />
                </div>
              </div>
            </div>
          </div>

          <span
            aria-hidden
            className={cn(
              "absolute inset-x-0 bottom-0 block h-1 bg-gradient-to-r",
              pipe.tw,
              s.pipe,
            )}
          />
          <span
            aria-hidden
            className={cn(
              "absolute bottom-0 right-0 block size-3 translate-y-1/3 rounded-full bg-signal",
              s.dot,
            )}
          />
        </div>

        {/* 3 stone with the word cut out: the photo shows only through the letters */}
        <svg
          aria-hidden
          viewBox={`0 ${top} 1600 ${y + 76 - top}`}
          overflow="visible"
          className={s.mask}
        >
          <defs>
            <mask
              id={mask}
              maskUnits="userSpaceOnUse"
              x="-6000"
              y="-6000"
              width="13600"
              height="12700"
            >
              <rect
                x="-6000"
                y="-6000"
                width="13600"
                height="12700"
                fill="white"
              />
              <text
                x="800"
                y={y}
                textAnchor="middle"
                textLength={Math.min(1500, natural)}
                lengthAdjust="spacingAndGlyphs"
                fontSize={fontSize}
                fontWeight="800"
                className="font-display uppercase"
                fill="black"
              >
                {word}
              </text>
            </mask>
            <linearGradient id={grad} x1="0" x2="1">
              <stop offset="0" stopColor={pipe.from} />
              <stop offset="0.6" stopColor={pipe.via} />
              <stop offset="1" stopColor={pipe.to} />
            </linearGradient>
          </defs>
          <rect
            x="-6000"
            y="-6000"
            width="13600"
            height="12700"
            className={dark ? "fill-ink" : "fill-kalk"}
            mask={`url(#${mask})`}
          />
          {/* the edge of the letters, so the word keeps its shape where the photo comes close to the ground;
              masked to its outer half, because the font's letters overlap inside (the bar of the A) */}
          <text
            x="800"
            y={y}
            textAnchor="middle"
            textLength={Math.min(1500, natural)}
            lengthAdjust="spacingAndGlyphs"
            fontSize={fontSize}
            fontWeight="800"
            className={cn("font-display uppercase", tech ? "stroke-[#8fa3b5]" : dark ? "stroke-keramik" : "stroke-ink")}
            strokeWidth={tech ? 5 : 4}
            fill="none"
            mask={`url(#${mask})`}
          >
            {word}
          </text>
          {tech && (
            <g stroke="#8fa3b5" fill="none">
              {[-1, 1].map((d) => (
                <line
                  key={d}
                  x1={800 + (d * Math.min(1500, natural)) / 2}
                  x2={800 + (d * Math.min(1500, natural)) / 2}
                  y1={y + 44}
                  y2={y + 82}
                  strokeWidth="3"
                />
              ))}
            </g>
          )}
          <rect
            x={800 - Math.min(1500, natural) / 2}
            y={y + 60}
            width={Math.min(1500, natural)}
            height="6"
            rx="3"
            fill={`url(#${grad})`}
          />
        </svg>

        {/* 4 the text of the first view, on top; the word fills the space below. z-1: `order` also moves it under the stone in paint order */}
        <div className={cn("relative z-1 max-lg:order-first", s.copy)}>
          <div className="container-x pt-6 lg:pt-8">
            <Breadcrumbs items={crumbs} light={dark} />
            {eyebrow && (
              <p
                className={cn(
                  "mt-4 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.12em]",
                  dark ? "text-keramik/75" : "text-schiefer",
                )}
              >
                <span aria-hidden className="h-0.5 w-8 bg-signal" /> {eyebrow}
              </p>
            )}
          </div>
          <div className="container-x mt-4 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
            <div>
              <h1
                id={h1}
                data-hero-settle
                className="max-w-3xl text-h2 font-bold"
              >
                {heading}
              </h1>
              {text && (
                <p
                  className={cn(
                    "measure mt-3 text-lg",
                    dark ? "text-keramik/80" : "text-ink-700",
                  )}
                >
                  {text}
                </p>
              )}
            </div>
            {/* the word is pinned to the bottom of a one-screen frame: the proof points sit under the actions, where the
                grid row has room, so the copy never grows into the word; phones leave them to the answer box below */}
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
                <LinkButton href={action.href} arrow>
                  {action.label}
                </LinkButton>
                {cta2 && <SecondLink cta={cta2} light={dark} />}
                <div className="flex flex-col">
                  <a
                    href={phoneHref}
                    className="figure inline-flex min-h-11 items-center gap-3 text-lg font-semibold underline decoration-transparent underline-offset-4 hover:decoration-current"
                  >
                    <Icon name="phone" className="size-5 text-signal" /> {phone}
                  </a>
                  <OpenStatus
                    hours={hours}
                    className={cn(
                      "text-sm font-semibold",
                      dark && "text-keramik/85",
                    )}
                  />
                </div>
              </div>
              <HeroPoints
                points={points}
                light={dark}
                className="mt-0 hidden max-w-[30rem] gap-x-5 text-[0.8125rem] lg:flex"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
