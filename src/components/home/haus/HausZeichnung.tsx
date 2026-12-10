"use client";

import { useId, type ReactNode } from "react";
import type { HausFlow, HausTeil, HausTeilId } from "@/content/home/haus";
import { box, cyl, line, planeY, planeZ, pt, type Box, type P3 } from "./iso";
import styles from "./haus.module.css";

/**
 * Isometric cutaway of a one-storey house: technical room, living room, bathroom, heat pump in the garden.
 * Own drawing in thin ink lines with flat material fills. Layers (data-layer) are assembled by HausTechnik;
 * the selection only changes colours and opacity here. The list next to the drawing is the control, this mirrors it.
 */

const INK = "var(--color-ink, #070604)";
const KERAMIK = "var(--color-keramik, #f8f7f4)";
const KALK = "var(--color-kalk, #eceae4)";
const FUGE = "var(--color-fuge, #d3d0c8)";
const WASSER = "var(--color-wasser, #2c6a6e)";
const KUPFER = "var(--color-kupfer, #9c5a32)";
const SIGNAL = "var(--color-signal, #cb241e)";
const EICHE = "var(--color-eiche, #b08a5e)";
const SCHATTEN = "#e0ddd5";
const ROHR = "#a9a59b";
const WEISS = "#ffffff";

const LINE: Record<HausFlow, string> = { waerme: KUPFER, wasser: WASSER };
const TINT: Record<HausFlow, string> = { waerme: "#ecd9cc", wasser: "#cfe0e1" };

/* ── Pipes: 3D polylines, written in flow direction ── */
type PipeId = "wp" | "vorlauf" | "heizkoerper" | "fussboden" | "pufferWw" | "haus" | "kaltWw" | "kaltBad" | "wwBad";
const PIPES: Record<PipeId, { kind: HausFlow; pts: P3[] }> = {
  wp: { kind: "waerme", pts: [[2.6, 8.6, 0], [2.6, 2.2, 0]] },
  vorlauf: { kind: "waerme", pts: [[3.05, 1.2, 0], [4.4, 1.2, 0]] },
  heizkoerper: { kind: "waerme", pts: [[4.4, 1.2, 0], [4.4, 0.45, 0], [5.5, 0.45, 0], [5.5, 0.45, 0.5]] },
  fussboden: {
    kind: "waerme",
    pts: [[4.4, 1.2, 0], [4.4, 2.2, 0], [7.9, 2.2, 0], [7.9, 3, 0], [4.4, 3, 0], [4.4, 3.8, 0], [7.9, 3.8, 0], [7.9, 4.6, 0], [4.4, 4.6, 0], [4.4, 5.4, 0], [7.9, 5.4, 0], [7.9, 6.2, 0], [4.4, 6.2, 0]],
  },
  pufferWw: { kind: "waerme", pts: [[2.1, 2.1, 0], [2.1, 2.8, 0], [1, 2.8, 0], [1, 1.45, 0]] },
  haus: { kind: "wasser", pts: [[0.55, 10, 0], [0.55, 5.1, 0]] },
  kaltWw: { kind: "wasser", pts: [[0.45, 4.3, 0], [0.45, 1.35, 0]] },
  kaltBad: { kind: "wasser", pts: [[0.05, 4.7, 1.1], [0.05, 4.7, 3], [0.05, 0.05, 3], [11.4, 0.05, 3], [11.4, 0.05, 2.35]] },
  wwBad: { kind: "wasser", pts: [[0.8, 1, 1.9], [0.8, 1, 2.75], [0.8, 0.05, 2.75], [10.35, 0.05, 2.75], [10.35, 0.05, 0.95]] },
};
const PIPE_IDS = Object.keys(PIPES) as PipeId[];
const PIPE_D = Object.fromEntries(PIPE_IDS.map((id) => [id, line(PIPES[id].pts)])) as Record<PipeId, string>;

/** Which pipes carry something when a part is selected. */
const LIT: Record<HausTeilId, PipeId[]> = {
  waermepumpe: ["wp"],
  pufferspeicher: ["wp", "vorlauf", "pufferWw"],
  heizflaechen: ["vorlauf", "heizkoerper", "fussboden"],
  warmwasser: ["pufferWw", "kaltWw", "wwBad"],
  bad: ["wwBad", "kaltBad"],
  enthaertung: ["haus", "kaltWw", "kaltBad"],
};

/* ── Geometry (computed once) ── */
const GROUND = line([[-0.8, -0.8, 0], [12.8, -0.8, 0], [12.8, 10.2, 0], [-0.8, 10.2, 0]], true);
const SLAB = box(0, 0, -0.2, 12, 7, 0);
const FLOOR_WOHNEN = line([[3.5, 0, 0], [8.5, 0, 0], [8.5, 7, 0], [3.5, 7, 0]], true);
const FLOOR_BAD = line([[8.5, 0, 0], [12, 0, 0], [12, 7, 0], [8.5, 7, 0]], true);
const WALL_X = {
  face: line([[0, 0, 0], [0, 7, 0], [0, 7, 3.2], [0, 3.5, 5], [0, 0, 3.2]], true),
  end: line([[-0.25, 7, 0], [0, 7, 0], [0, 7, 3.2], [-0.25, 7, 3.2]], true),
  top: line([[0, 7, 3.2], [0, 3.5, 5], [-0.25, 3.5, 5], [-0.25, 7, 3.2]], true),
};
const WALL_Y = {
  face: line([[0, 0, 0], [12, 0, 0], [12, 0, 3.2], [0, 0, 3.2]], true),
  end: line([[12, -0.25, 0], [12, 0, 0], [12, 0, 3.2], [12, -0.25, 3.2]], true),
  top: line([[0, -0.25, 3.2], [12, -0.25, 3.2], [12, 0, 3.2], [0, 0, 3.2]], true),
};
const STUB_1 = box(3.4, 1.9, 0, 3.6, 7, 0.45);
const STUB_2 = box(8.4, 0, 0, 8.6, 4.6, 0.45);

const WP = box(1.9, 8.6, 0, 3.5, 9.4, 1.3);
const PUFFER = cyl(2.4, 1.5, 0, 2.3, 0.7);
const TANK = cyl(0.8, 1, 0, 1.9, 0.5);
const SOFT = box(0.15, 4.3, 0, 0.95, 5.1, 1.1);
const RADIATOR = box(5.2, 0.1, 0.5, 7, 0.35, 1.25);
const VANITY = box(9, 0.05, 0.45, 10.2, 0.6, 0.9);
const TRAY = box(10.8, 0.05, 0, 11.95, 1.3, 0.1);
const GLASS_SIDE = line([[10.8, 0.05, 0.1], [10.8, 1.3, 0.1], [10.8, 1.3, 2.2], [10.8, 0.05, 2.2]], true);
const GLASS_FRONT = line([[10.8, 1.3, 0.1], [11.95, 1.3, 0.1], [11.95, 1.3, 2.2], [10.8, 1.3, 2.2]], true);
const SHOWER_ARM = line([[11.4, 0.05, 2.35], [11.4, 0.45, 2.35]]);
const TUB = box(9, 3.7, 0, 11.5, 4.9, 0.6);
const TUB_WATER = line([[9.15, 3.85, 0.6], [11.35, 3.85, 0.6], [11.35, 4.75, 0.6], [9.15, 4.75, 0.6]], true);

/** Number badges and click targets: anchor in the house plus an offset on screen. */
const MARKS: Record<HausTeilId, { at: [number, number]; hit: [number, number]; r: number }> = {
  waermepumpe: { at: off(pt(2.7, 9, 1.3), 0, -20), hit: pt(2.7, 9, 0.65), r: 40 },
  pufferspeicher: { at: off(pt(2.4, 1.5, 2.3), 0, -22), hit: pt(2.4, 1.5, 1.15), r: 38 },
  heizflaechen: { at: off(pt(7, 0.2, 0.9), 18, 2), hit: pt(6.1, 0.2, 0.9), r: 34 },
  warmwasser: { at: off(pt(0.8, 1, 1.9), -26, -6), hit: pt(0.8, 1, 0.95), r: 32 },
  bad: { at: off(pt(10.25, 4.3, 0.6), 0, -24), hit: pt(10.25, 4.3, 0.3), r: 44 },
  enthaertung: { at: off(pt(0.55, 4.7, 1.1), 14, -20), hit: pt(0.55, 4.7, 0.55), r: 32 },
};
function off(p: [number, number], dx: number, dy: number): [number, number] {
  return [p[0] + dx, p[1] + dy];
}

const stroke = { strokeWidth: 1.5, strokeLinejoin: "round" as const };
const flat = { vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1.5 };

function Kasten({ b, top, left, right, color = INK }: { b: Box; top: string; left: string; right: string; color?: string }) {
  return (
    <g stroke={color} {...stroke}>
      <path d={b.left} fill={left} />
      <path d={b.right} fill={right} />
      <path d={b.top} fill={top} />
    </g>
  );
}

function Zylinder({ c, color, fill }: { c: ReturnType<typeof cyl>; color: string; fill: string }) {
  return (
    <g stroke={color} {...stroke}>
      <path d={c.body} fill={fill} />
      <path d={c.band(0.3)} fill="none" strokeOpacity="0.45" />
      <path d={c.band(0.66)} fill="none" strokeOpacity="0.45" />
      <ellipse cx={c.cx} cy={c.top} rx={c.rx} ry={c.ry} fill={WEISS} />
    </g>
  );
}

type Props = {
  items: Pick<HausTeil, "id" | "label" | "flow">[];
  active: HausTeilId | null;
  onSelect: (id: HausTeilId) => void;
  label: string;
  className?: string;
};

export function HausZeichnung({ items, active, onSelect, label, className }: Props) {
  const gradient = useId();
  const flowOf = (id: HausTeilId) => items.find((i) => i.id === id)?.flow ?? "waerme";
  const lit = new Set<PipeId>(active ? LIT[active] : []);

  /** One device: the outer group is moved by the assembly, the inner one dims with the selection. */
  const part = (id: HausTeilId, draw: (color: string, fill: string) => ReactNode) => {
    const on = active === id;
    return (
      <g data-device key={id}>
        <g className={styles.part} data-dim={active !== null && !on}>
          {draw(on ? LINE[flowOf(id)] : INK, on ? TINT[flowOf(id)] : WEISS)}
        </g>
      </g>
    );
  };

  return (
    <svg viewBox="-332 -124 746 524" role="img" aria-label={label} className={className}>
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="-120" y1="0" x2="260" y2="0">
          <stop offset="0" stopColor={KUPFER} />
          <stop offset="1" stopColor={SIGNAL} />
        </linearGradient>
      </defs>

      {/* 1 Foundation: garden plate, floor slab with the three room floors */}
      <g data-layer="fundament">
        <path d={GROUND} fill={KALK} stroke={FUGE} strokeWidth="1.5" strokeLinejoin="round" />
        <g>
          <Kasten b={SLAB} top={KERAMIK} left={FUGE} right={SCHATTEN} />
          <path d={FLOOR_WOHNEN} fill={EICHE} fillOpacity="0.26" />
          <path d={FLOOR_BAD} fill={WASSER} fillOpacity="0.12" />
        </g>
      </g>

      {/* 2 Walls: two back walls (one with gable), two cut partition walls */}
      <g data-layer="waende">
        <g data-wall stroke={INK} {...stroke}>
          <path d={WALL_X.face} fill={SCHATTEN} />
          <path d={WALL_X.top} fill={FUGE} />
          <path d={WALL_X.end} fill={KERAMIK} />
        </g>
        <g data-wall stroke={INK} {...stroke}>
          <path d={WALL_Y.face} fill={KERAMIK} />
          <path d={WALL_Y.top} fill={FUGE} />
          <path d={WALL_Y.end} fill={SCHATTEN} />
          <g transform={planeY(0)} stroke={INK}>
            <rect x="4.9" y="1.45" width="2.4" height="1.1" fill={WASSER} fillOpacity="0.12" {...flat} />
            <path d="M6.1 1.45V2.55" fill="none" {...flat} />
          </g>
        </g>
        <g data-wall>
          <Kasten b={STUB_1} top={FUGE} left={KERAMIK} right={SCHATTEN} />
        </g>
        <g data-wall>
          <Kasten b={STUB_2} top={FUGE} left={KERAMIK} right={SCHATTEN} />
        </g>
      </g>

      {/* 3 Pipes: grey when idle; heat (copper to red) or water runs through the lit ones */}
      <g data-layer="leitungen" fill="none" strokeLinejoin="round">
        {PIPE_IDS.map((id) => {
          const on = lit.has(id);
          return (
            <g key={id} className={styles.part} data-dim={active !== null && !on}>
              <path data-pipe d={PIPE_D[id]} pathLength={1} strokeDasharray="1.02 2" stroke={ROHR} strokeWidth="5" />
              {on && (
                <g className={styles.flow}>
                  <path d={PIPE_D[id]} stroke={PIPES[id].kind === "waerme" ? `url(#${gradient})` : WASSER} strokeWidth="5" strokeLinecap="round" />
                  <path d={PIPE_D[id]} stroke={WEISS} strokeOpacity="0.8" strokeWidth="1.75" strokeLinecap="round" className={styles.dash} />
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* 4 Devices, back to front */}
      <g data-layer="geraete">
        {part("heizflaechen", (color, fill) => (
          <>
            <Kasten b={RADIATOR} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <g transform={planeY(0.35)} stroke={color} strokeOpacity="0.55">
              <path d="M5.5 0.58V1.17M5.8 0.58V1.17M6.1 0.58V1.17M6.4 0.58V1.17M6.7 0.58V1.17" fill="none" {...flat} />
            </g>
          </>
        ))}
        {part("warmwasser", (color, fill) => (
          <Zylinder c={TANK} color={color} fill={fill} />
        ))}
        {part("pufferspeicher", (color, fill) => (
          <Zylinder c={PUFFER} color={color} fill={fill} />
        ))}
        {part("enthaertung", (color, fill) => (
          <>
            <Kasten b={SOFT} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <g transform={planeZ(1.1)} stroke={color}>
              <circle cx="0.55" cy="4.7" r="0.24" fill={KALK} {...flat} />
            </g>
          </>
        ))}
        {part("bad", (color, fill) => (
          <>
            {/* washbasin with mirror */}
            <g transform={planeY(0)} stroke={color}>
              <rect x="9.15" y="1.35" width="0.9" height="1" fill={WASSER} fillOpacity="0.14" {...flat} />
            </g>
            <Kasten b={VANITY} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <g transform={planeZ(0.9)} stroke={color}>
              <ellipse cx="9.6" cy="0.33" rx="0.36" ry="0.17" fill={KALK} {...flat} />
            </g>
            {/* shower */}
            <path d={GLASS_SIDE} fill={WASSER} fillOpacity="0.1" stroke={color} strokeOpacity="0.5" strokeWidth="1" />
            <Kasten b={TRAY} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <path d={SHOWER_ARM} stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <g transform={planeZ(2.3)} stroke={color}>
              <circle cx="11.4" cy="0.5" r="0.17" fill={WEISS} {...flat} />
            </g>
            <path d={GLASS_FRONT} fill={WASSER} fillOpacity="0.1" stroke={color} strokeOpacity="0.5" strokeWidth="1" />
            {/* bathtub */}
            <Kasten b={TUB} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <path d={TUB_WATER} fill={WASSER} fillOpacity="0.2" stroke={color} strokeWidth="1" strokeLinejoin="round" />
          </>
        ))}
        {part("waermepumpe", (color, fill) => (
          <>
            <Kasten b={WP} top={WEISS} left={fill} right={SCHATTEN} color={color} />
            <g transform={planeY(9.4)} stroke={color} fill="none">
              <circle cx="2.5" cy="0.65" r="0.44" fill={KERAMIK} {...flat} />
              <circle cx="2.5" cy="0.65" r="0.1" {...flat} />
              <path d="M2.5 0.21V1.09M2.06 0.65H2.94M3.1 0.3V1M3.25 0.3V1" {...flat} />
            </g>
          </>
        ))}
      </g>

      {/* Number badges (match the list) and generous click targets */}
      <g>
        {items.map((it, i) => {
          const mark = MARKS[it.id];
          const on = active === it.id;
          return (
            <g key={it.id} data-marker>
              <g className={styles.part} data-dim={active !== null && !on}>
                <circle cx={mark.at[0]} cy={mark.at[1]} r="11" fill={on ? LINE[it.flow] : WEISS} stroke={on ? LINE[it.flow] : INK} strokeWidth="1.5" />
                <text x={mark.at[0]} y={mark.at[1] + 4.2} textAnchor="middle" fontSize="12" fontWeight="700" fill={on ? WEISS : INK} style={{ fontFamily: "var(--font-display)" }}>
                  {i + 1}
                </text>
              </g>
            </g>
          );
        })}
        <path d={FLOOR_WOHNEN} fill="transparent" className={styles.hit} onClick={() => onSelect("heizflaechen")} />
        <path d={FLOOR_BAD} fill="transparent" className={styles.hit} onClick={() => onSelect("bad")} />
        {items.map((it) => {
          const mark = MARKS[it.id];
          return (
            <circle key={it.id} cx={mark.hit[0]} cy={mark.hit[1]} r={mark.r} fill="transparent" className={styles.hit} onClick={() => onSelect(it.id)}>
              <title>{it.label}</title>
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
