"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/* ── isometric helpers: room coordinates (x along the back wall, y along the left wall, z up) to screen ── */
const iso = (x: number, y: number, z = 0) => `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
const poly = (...p: [number, number, number][]) => p.map(([x, y, z]) => iso(x, y, z)).join(" ");
const W = 320; // room width (x)
const D = 240; // room depth (y)
const H = 140; // wall height

type Box = { x: [number, number]; y: [number, number]; z: [number, number] };
/** the three visible faces of a box: top, front (y = max), right (x = max) */
function BoxFaces({ b, top, front, side, stroke = "rgb(7 6 4 / 0.35)", sw = 0.8 }: { b: Box; top: string; front: string; side: string; stroke?: string; sw?: number }) {
  const [x0, x1] = b.x, [y0, y1] = b.y, [z0, z1] = b.z;
  return (
    <g stroke={stroke} strokeWidth={sw} strokeLinejoin="round">
      <polygon points={poly([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])} fill={front} />
      <polygon points={poly([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1])} fill={side} />
      <polygon points={poly([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])} fill={top} />
    </g>
  );
}

const OAK = { top: "#d2ab7c", front: "#b08a5e", side: "#94704a" };
const WHITE = { top: "#ffffff", front: "#e9e4db", side: "#d3ccc0" };

function Iso() {
  const tiles = [];
  for (let x = 40; x < W; x += 40) tiles.push(<polyline key={`fx${x}`} points={poly([x, 0, 0], [x, D, 0])} />);
  for (let y = 40; y < D; y += 40) tiles.push(<polyline key={`fy${y}`} points={poly([0, y, 0], [W, y, 0])} />);
  const wall = [];
  for (let z = 28; z < H; z += 28) {
    wall.push(<polyline key={`wb${z}`} points={poly([0, 0, z], [W, 0, z])} />);
    wall.push(<polyline key={`wl${z}`} points={poly([0, 0, z], [0, D, z])} />);
  }
  for (let x = 28; x < W; x += 28) wall.push(<polyline key={`wx${x}`} points={poly([x, 0, 0], [x, 0, H])} />);
  for (let y = 28; y < D; y += 28) wall.push(<polyline key={`wy${y}`} points={poly([0, y, 0], [0, y, H])} />);

  return (
    <g>
      {/* walls and floor */}
      <polygon points={poly([0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H])} fill="#efe9df" />
      <polygon points={poly([0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H])} fill="#e2dacd" />
      <polygon points={poly([0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0])} fill="#cbbfae" />
      <g fill="none" stroke="rgb(120 100 75 / 0.25)" strokeWidth="0.8">
        {wall}
        {tiles}
      </g>
      {/* window light on the back wall */}
      <polygon points={poly([110, 0, 70], [170, 0, 70], [170, 0, 125], [110, 0, 125])} fill="#cfe2e3" stroke="#fff" strokeWidth="3" />

      {/* towel radiator */}
      <g>
        <BoxFaces b={{ x: [196, 222], y: [0, 5], z: [28, 112] }} top="#3a3631" front="#2a2724" side="#1d1b18" sw={0.4} />
        {[40, 54, 68, 82, 96].map((z) => (
          <polyline key={z} points={poly([196, 5, z], [222, 5, z])} stroke="var(--color-kupfer)" strokeWidth="2" />
        ))}
      </g>

      {/* bath tub in the back corner */}
      <BoxFaces b={{ x: [0, 172], y: [0, 78], z: [0, 52] }} {...WHITE} />
      <polygon points={poly([12, 12, 52], [160, 12, 52], [160, 66, 52], [12, 66, 52])} fill="#cfe2e3" stroke="#b9cfd0" strokeWidth="1" />
      <BoxFaces b={{ x: [150, 158], y: [34, 44], z: [52, 64] }} top="#2a2724" front="#2a2724" side="#1d1b18" sw={0.3} />

      {/* walk-in shower: tray, glass pane, head */}
      <BoxFaces b={{ x: [236, W], y: [0, 92], z: [0, 5] }} top="#ddd5c8" front="#c9bfb0" side="#b9ae9d" />
      <polygon points={poly([236, 92, 5], [W, 92, 5], [W, 92, 132], [236, 92, 132])} fill="rgb(160 200 205 / 0.28)" stroke="#e6f0f1" strokeWidth="1.5" />
      <polyline points={poly([290, 0, 118], [290, 22, 118])} stroke="#2a2724" strokeWidth="3" />

      {/* mirror and floating vanity on the left wall: the selected object */}
      <polygon points={poly([0, 128, 104], [0, 204, 104], [0, 204, 132], [0, 128, 132])} fill="#dfe9ea" stroke="#2a2724" strokeWidth="2.5" />
      <BoxFaces b={{ x: [0, 56], y: [122, 210], z: [62, 84] }} {...OAK} />
      <ellipse cx={iso(24, 166, 84).split(",")[0]} cy={iso(24, 166, 84).split(",")[1]} rx="24" ry="11" fill="#fff" stroke="rgb(7 6 4 / 0.3)" strokeWidth="0.8" />
      <polygon points={poly([0, 122, 62], [56, 122, 62], [56, 210, 62], [0, 210, 62], [0, 122, 62])} fill="none" />
      <g fill="none" stroke="var(--color-signal)" strokeWidth="2" strokeDasharray="5 4">
        <polygon points={poly([0, 210, 58], [60, 210, 58], [60, 210, 88], [0, 210, 88])} />
        <polygon points={poly([60, 118, 58], [60, 210, 58], [60, 210, 88], [60, 118, 88])} />
      </g>
    </g>
  );
}

function Plan() {
  const s = 1.15;
  const r = (x: number, y: number, w: number, h: number) => ({ x: x * s, y: y * s, width: w * s, height: h * s });
  return (
    <g transform="translate(-184 -42)">
      <rect {...r(0, 0, W, D)} fill="rgb(248 247 244 / 0.05)" />
      <g stroke="rgb(248 247 244 / 0.07)">
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * 40 * s} y1="0" x2={(i + 1) * 40 * s} y2={D * s} />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={(i + 1) * 40 * s} x2={W * s} y2={(i + 1) * 40 * s} />
        ))}
      </g>
      <rect {...r(0, 0, W, D)} fill="none" stroke="var(--color-keramik)" strokeWidth="7" />
      {/* window, door */}
      <line x1={110 * s} y1="0" x2={170 * s} y2="0" stroke="var(--color-wasser)" strokeWidth="7" />
      <line x1={W * s} y1={160 * s} x2={W * s} y2={220 * s} stroke="var(--color-ink-800)" strokeWidth="9" />
      <path d={`M${W * s} ${160 * s}A${60 * s} ${60 * s} 0 0 0 ${(W - 60) * s} ${220 * s}`} fill="none" stroke="rgb(248 247 244 / 0.45)" strokeDasharray="4 4" />
      <g fill="rgb(248 247 244 / 0.1)" stroke="var(--color-keramik)" strokeWidth="1.8">
        <rect {...r(4, 4, 168, 74)} rx="8" />
        <rect {...r(14, 14, 148, 54)} rx="20" strokeWidth="1" />
        <rect {...r(236, 4, 80, 88)} />
        <path d={`M${236 * s} ${92 * s}H${W * s - 4}`} stroke="var(--color-wasser)" strokeWidth="3" />
        <rect {...r(196, 4, 26, 6)} fill="var(--color-kupfer)" stroke="none" />
      </g>
      {/* selected vanity */}
      <rect {...r(4, 122, 52, 88)} fill="rgb(203 36 30 / 0.18)" stroke="var(--color-signal)" strokeWidth="2" />
      <ellipse cx={26 * s} cy={166 * s} rx={14 * s} ry={22 * s} fill="none" stroke="var(--color-keramik)" strokeWidth="1.5" />
      {/* dimensions */}
      <g fill="rgb(248 247 244 / 0.7)" fontSize="13" fontWeight="700" style={{ fontFamily: "var(--font-display)" }}>
        <line x1="0" y1={D * s + 22} x2={W * s} y2={D * s + 22} stroke="rgb(248 247 244 / 0.4)" />
        <text x={(W * s) / 2} y={D * s + 40} textAnchor="middle">3,20 m</text>
        <line x1={W * s + 22} y1="0" x2={W * s + 22} y2={D * s} stroke="rgb(248 247 244 / 0.4)" />
        <text x={W * s + 30} y={(D * s) / 2} dominantBaseline="middle">2,40 m</text>
      </g>
    </g>
  );
}

const noop = () => () => {};
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Planner teaser: an app window showing the same bathroom as a 2D plan and in isometric 3D. It switches between the two
 * views by itself every few seconds; a click on 2D or 3D, or the pause button, stops that. Still with reduced motion.
 */
export function PlanerVorschau() {
  const [view, setView] = useState<"2d" | "3d">("3d");
  const [auto, setAuto] = useState(true);
  const still = useSyncExternalStore(noop, reducedMotion, () => true);
  const running = auto && !still;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setView((v) => (v === "3d" ? "2d" : "3d")), 4200);
    return () => clearInterval(t);
  }, [running]);

  const pick = (v: "2d" | "3d") => {
    setAuto(false);
    setView(v);
  };

  return (
    <div className="overflow-hidden rounded-float bg-ink-800 shadow-3 ring-1 ring-keramik/10">
      {/* title bar */}
      <div className="flex items-center gap-3 border-b border-keramik/10 px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-keramik/25" />
          <span className="size-2.5 rounded-full bg-keramik/25" />
          <span className="size-2.5 rounded-full bg-keramik/25" />
        </span>
        <p className="text-sm font-semibold text-keramik/80">
          Mein Bad <span className="text-keramik/50">· 3,20 × 2,40 m</span>
        </p>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-chip bg-ink p-0.5" role="group" aria-label="Ansicht">
            {(["2d", "3d"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => pick(v)}
                className={`min-h-9 min-w-11 rounded-chip px-3 text-xs font-bold uppercase transition-colors duration-(--duration-short) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-keramik ${
                  view === v ? "bg-keramik text-ink" : "text-keramik/70 hover:text-keramik"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          {!still && (
            <button
              type="button"
              onClick={() => setAuto((a) => !a)}
              aria-label={auto ? "Automatischen Wechsel anhalten" : "Automatischen Wechsel fortsetzen"}
              className="grid size-9 place-items-center rounded-chip text-keramik/70 hover:text-keramik focus-visible:outline-2 focus-visible:outline-keramik"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
                {auto ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5l11 7-11 7z" />}
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[3rem_1fr]">
        {/* toolbar */}
        <div aria-hidden className="flex flex-col items-center gap-2 border-r border-keramik/10 py-4">
          {["M4 18h16M6 18V9h12v9", "M5 6h14v12H5zM5 12h14", "M12 3a6 6 0 0 1 6 6c0 5-6 12-6 12S6 14 6 9a6 6 0 0 1 6-6z", "M4 4h16v16H4zM4 12h16M12 4v16"].map((d, i) => (
            <span key={d} className={`grid size-9 place-items-center rounded-chip ${i === 1 ? "bg-signal text-white" : "text-keramik/60"}`}>
              <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d={d} />
              </svg>
            </span>
          ))}
        </div>

        {/* canvas */}
        <div className="relative">
          <svg viewBox="-232 -168 540 460" role="img" aria-label={view === "3d" ? "3D-Ansicht eines Bads mit Wanne, Dusche, Waschtisch und Handtuchheizkörper" : "Grundriss eines Bads, 3,20 mal 2,40 Meter"} className="block h-auto w-full">
            <g className={`transition-[opacity,transform] duration-(--duration-scene) ease-(--ease-settle) motion-reduce:transition-none ${view === "3d" ? "opacity-100" : "translate-y-3 opacity-0"}`}>
              <Iso />
            </g>
            <g className={`transition-[opacity,transform] duration-(--duration-scene) ease-(--ease-settle) motion-reduce:transition-none ${view === "2d" ? "opacity-100" : "-translate-y-3 opacity-0"}`}>
              <Plan />
            </g>
          </svg>
          {/* selection label */}
          <p aria-hidden className="absolute bottom-4 left-4 flex items-center gap-2 rounded-chip bg-ink/85 px-3 py-1.5 text-xs font-semibold text-keramik ring-1 ring-signal/60">
            <span className="size-2 rounded-full bg-signal" />
            Waschtisch Eiche · 90 cm
          </p>
        </div>
      </div>
    </div>
  );
}
