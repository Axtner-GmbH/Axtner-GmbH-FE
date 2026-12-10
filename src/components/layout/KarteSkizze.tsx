import s from "./karte.module.css";

/** The location: the main roads meet here. */
const P = { x: 210, y: 128 };

/** Main roads. Each one starts beyond the edge and runs to the location, so they all draw in towards it. */
const ROADS = [
  `M-30 156C40 152 120 142 ${P.x} ${P.y}`,
  `M450 92C380 100 290 117 ${P.x} ${P.y}`,
  `M194 -30C197 30 205 84 ${P.x} ${P.y}`,
  `M246 300C232 240 216 184 ${P.x} ${P.y}`,
  `M450 236C380 218 300 192 256 168C238 158 222 146 ${P.x} ${P.y}`,
];
/** Bypass and collector roads: they pass by, they do not lead to the location. */
const COLLECTORS = [
  "M-30 58C50 66 118 72 168 58C214 44 270 26 318 -30",
  "M118 146C114 114 120 88 142 66",
  "M150 140C154 176 150 214 138 290",
  "M266 120C274 90 286 62 306 40",
  "M302 112C308 142 318 166 340 196",
  "M-30 224C40 214 96 206 144 200C190 194 220 196 228 196",
  "M318 172C340 140 372 126 450 132",
];

/**
 * Residential streets: a few neighbourhoods, each a slightly turned and uneven grid with gaps and dead ends, so the
 * town reads like a real map. Built once at import from a fixed seed, so the drawing is the same on every render.
 */
const STREETS = (() => {
  let seed = 1975;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const areas = [
    { x: 92, y: 106, a: -0.12, w: 92, h: 70, gap: 15 },
    { x: 290, y: 66, a: -0.32, w: 90, h: 56, gap: 14 },
    { x: 92, y: 182, a: 0.08, w: 96, h: 46, gap: 15 },
    { x: 300, y: 214, a: 0.3, w: 100, h: 60, gap: 16 },
    { x: 196, y: 226, a: -0.05, w: 70, h: 40, gap: 14 },
    { x: 236, y: 74, a: 0.1, w: 44, h: 52, gap: 13 },
    { x: 380, y: 160, a: -0.2, w: 60, h: 40, gap: 14 },
  ];
  const out: string[] = [];
  for (const g of areas) {
    const c = Math.cos(g.a), s = Math.sin(g.a);
    const pt = (u: number, v: number) => `${(g.x + u * c - v * s).toFixed(1)} ${(g.y + u * s + v * c).toFixed(1)}`;
    const line = (u1: number, v1: number, u2: number, v2: number) => {
      const bend = (rnd() - 0.5) * 6;
      const mu = (u1 + u2) / 2 + (v1 === v2 ? 0 : bend), mv = (v1 + v2) / 2 + (v1 === v2 ? bend : 0);
      out.push(`M${pt(u1, v1)}Q${pt(mu, mv)} ${pt(u2, v2)}`);
    };
    for (let v = -g.h / 2; v <= g.h / 2; v += g.gap) {
      const a = -g.w / 2 + rnd() * 14, b = g.w / 2 - rnd() * 14;
      if (rnd() > 0.15) line(a, v, b, v);
    }
    for (let u = -g.w / 2; u <= g.w / 2; u += g.gap * 1.6) {
      const a = -g.h / 2 + rnd() * 10, b = g.h / 2 - rnd() * 10;
      if (rnd() > 0.25) line(u, a, u, b);
    }
  }
  return out;
})();

/**
 * Map drawn entirely in SVG on the dark footer: no frame, no tiles, no request to a map service. The roads come out of
 * nowhere (they fade in from the edges) and the main roads lead to the location dot. It looks like a town map but is a
 * sketch, not real street geometry.
 * Clicking the drawing (or the location dot) opens the place in Google Maps; on phones that opens the Maps app.
 */
export function KarteSkizze({ query, label }: { query: string; place?: string; label: string; geo?: { lat: number; lng: number } }) {
  const google = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  return (
    <div>
      <a
        href={google}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label} in Google Maps öffnen (externer Link)`}
        title="In Google Maps öffnen"
        className="group block cursor-pointer rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-keramik"
      >
        <svg viewBox="0 0 420 260" aria-hidden className="block h-auto w-full overflow-visible" focusable="false">
          <defs>
            <radialGradient id="karte-fade" cx={P.x} cy={P.y} r="215" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.45" stopColor="#fff" />
              <stop offset="1" stopColor="#000" />
            </radialGradient>
            <mask id="karte-mask" maskUnits="userSpaceOnUse" x="-40" y="-40" width="500" height="340">
              <rect x="-40" y="-40" width="500" height="340" fill="url(#karte-fade)" />
            </mask>
          </defs>

          <g mask="url(#karte-mask)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {STREETS.map((d) => (
              <path key={d} d={d} stroke="var(--color-ink-700)" strokeWidth="2.5" />
            ))}
            {COLLECTORS.map((d) => (
              <path key={d} d={d} stroke="var(--color-ink-700)" strokeWidth="6" />
            ))}
            {COLLECTORS.map((d) => (
              <path key={`${d}-edge`} d={d} stroke="var(--color-schiefer)" strokeOpacity="0.5" strokeWidth="1" />
            ))}
            {/* main roads: asphalt, then a light centre line; both draw in towards the location */}
            {ROADS.map((d) => (
              <path key={d} d={d} pathLength={1} className={s.road} stroke="var(--color-schiefer)" strokeWidth="11" />
            ))}
            {ROADS.map((d) => (
              <path key={`${d}-edge`} d={d} pathLength={1} className={s.road} stroke="var(--color-keramik)" strokeOpacity="0.35" strokeWidth="1.5" />
            ))}
          </g>

          {/* location */}
          <circle cx={P.x} cy={P.y} r="9" fill="var(--color-signal)" className={s.pulse} />
          <circle cx={P.x} cy={P.y} r="16" fill="var(--color-signal)" fillOpacity="0.18" />
          <circle cx={P.x} cy={P.y} r="8" fill="var(--color-signal)" stroke="#fff" strokeWidth="3" className="transition-[r] duration-(--duration-short) group-hover:[r:10]" />
          <text
            x={P.x + 22}
            y={P.y - 14}
            fill="var(--color-keramik)"
            fontSize="15"
            fontWeight="700"
            stroke="var(--color-ink)"
            strokeWidth="5"
            paintOrder="stroke"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {label}
          </text>
        </svg>
      </a>
    </div>
  );
}
