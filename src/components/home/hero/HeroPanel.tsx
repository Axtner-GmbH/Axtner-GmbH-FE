import s from "./design.module.css";

/**
 * The dark curved panel of the homepage banner (design-for-homepage-banner.jpeg), shared so every hero that uses it
 * looks exactly the same: deep charcoal base, satin fold and diagonal smoke wave, the smoked-glass crescent over the
 * photo, and the tapered red line that is revealed from top to bottom. Large screens only; lies over the photo.
 * `id` keeps the SVG ids unique per page.
 */
/* Exact measured curve in 0..100 full-hero viewport space: top (57.7, 0) → bottom (39.7, 100) */
export const CURVE_EDGE = "C55.2 26 44.6 64 39.7 100";
const RED_CURVE_PATH = `M57.7 0${CURVE_EDGE}`;

export function HeroPanel({ id = "hero" }: { id?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <defs>
          {/* deep velvet charcoal base with gentle vertical atmospheric depth */}
          <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#181817" />
            <stop offset="0.45" stopColor="#131312" />
            <stop offset="1" stopColor="#0b0b0a" />
          </linearGradient>
          {/* luminous smoky-silver satin glow along the left of the fold crease */}
          <radialGradient id={`${id}-fold-glow`} cx="0.88" cy="0.16" r="0.72" fx="0.94" fy="0.10">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.24" />
            <stop offset="32%" stopColor="#e8e7e4" stopOpacity="0.13" />
            <stop offset="68%" stopColor="#c8c7c4" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#161615" stopOpacity="0" />
          </radialGradient>
          {/* silky smoky diagonal light wave sweeping down-left across "bauen." and "sich" */}
          <linearGradient id={`${id}-smoke-wave`} x1="0.88" y1="0.04" x2="0.12" y2="0.88">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="22%" stopColor="#f0efec" stopOpacity="0.11" />
            <stop offset="52%" stopColor="#dcdbd8" stopOpacity="0.06" />
            <stop offset="80%" stopColor="#b8b7b4" stopOpacity="0.015" />
            <stop offset="100%" stopColor="#0d0d0c" stopOpacity="0" />
          </linearGradient>
          {/* translucent smoked-glass crescent right outside the red line over the photo */}
          <linearGradient id={`${id}-outer`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d1c1b" stopOpacity="0.72" />
            <stop offset="0.5" stopColor="#171615" stopOpacity="0.62" />
            <stop offset="1" stopColor="#141312" stopOpacity="0.74" />
          </linearGradient>
          <filter id={`${id}-fold-blur`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <filter id={`${id}-smoke-blur`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
          <clipPath id={`${id}-panel-clip`}>
            <path d={`M0 0H57.7${CURVE_EDGE}H0Z`} />
          </clipPath>
          <clipPath id={`${id}-fold-clip`}>
            <path d="M0 0H44.8C41.8 13 37.5 26 31.8 39C26.5 51 20.0 62 12.0 74L0 74Z" />
          </clipPath>
        </defs>

        {/* translucent outer dark-smoke crescent over the bathroom wall */}
        <path
          className={s.outerRibbon}
          d="M57.7 0H59.2C56.0 26 45.2 68 43.8 100H39.7C44.6 64 55.2 26 57.7 0Z"
          fill={`url(#${id}-outer)`}
        />

        {/* main dark curved panel + smoky satin fold & silky diagonal wave */}
        <g className={s.panel}>
          <path d={`M0 0H57.7${CURVE_EDGE}H0Z`} fill={`url(#${id}-base)`} />
          <g clipPath={`url(#${id}-panel-clip)`}>
            {/* Layer 1: softly blurred luminous glow clipped cleanly to the curved fold crease */}
            <g clipPath={`url(#${id}-fold-clip)`}>
              <path
                d="M20 -4H46.5C43.2 12 38.5 26 32.5 40C26.5 34 21.5 22 20 -4Z"
                fill={`url(#${id}-fold-glow)`}
                filter={`url(#${id}-fold-blur)`}
              />
            </g>
            {/* Layer 2: silky smoky diagonal light beam sweeping across "bauen." and "sich" */}
            <g className={s.sheen}>
              <path
                d="M44.8 -2H55.2C49.5 14 41.8 29 33.0 44C25.2 57 17.5 68 8.5 78C14.8 65 22.0 52 29.2 39C36.6 26 41.8 13 44.8 -2Z"
                fill={`url(#${id}-smoke-wave)`}
                filter={`url(#${id}-smoke-blur)`}
              />
            </g>
          </g>
        </g>
      </svg>

      {/* single smooth continuous tapered & fading red accent line (revealed top-to-bottom via clip-path) */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`${s.redline} absolute inset-0 size-full overflow-visible`}>
        <defs>
          <linearGradient id={`${id}-redline-fade`} gradientUnits="userSpaceOnUse" x1="57.7" y1="0" x2="39.7" y2="90">
            <stop offset="0%" stopColor="#b81d18" stopOpacity="0.15" />
            <stop offset="10%" stopColor="#d6201a" stopOpacity="0.78" />
            <stop offset="28%" stopColor="#e51d17" stopOpacity="1" />
            <stop offset="52%" stopColor="#dc1f19" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#c9221c" stopOpacity="0.42" />
            <stop offset="80%" stopColor="#b81d18" stopOpacity="0.08" />
            <stop offset="88%" stopColor="#b81d18" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-redline-mid`} gradientUnits="userSpaceOnUse" x1="57.7" y1="0" x2="39.7" y2="90">
            <stop offset="0%" stopColor="#e51d17" stopOpacity="0" />
            <stop offset="16%" stopColor="#e51d17" stopOpacity="0.55" />
            <stop offset="30%" stopColor="#e51d17" stopOpacity="1" />
            <stop offset="52%" stopColor="#dc1f19" stopOpacity="0.9" />
            <stop offset="64%" stopColor="#c9221c" stopOpacity="0.2" />
            <stop offset="74%" stopColor="#b81d18" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d={RED_CURVE_PATH}
          fill="none"
          stroke={`url(#${id}-redline-fade)`}
          strokeWidth="1.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={RED_CURVE_PATH}
          fill="none"
          stroke={`url(#${id}-redline-mid)`}
          strokeWidth="3.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
