"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { useIdle, useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";

/**
 * Home hero interaction (DESIGN-PLAN §6): try a bathroom in three taps – tile, fitting, light –
 * turn it, open the tap, then continue in the 3D planner.
 * The SVG poster paints first (LCP-safe, also the no-WebGL fallback); the R3F scene mounts when the
 * browser is idle. The choices are generic material tones, not manufacturer products.
 */

/* Kept here (not in the scene file) so three.js stays out of the first bundle. */
const VIEW_LIMITS = { azMin: 0.12, azMax: 1.05, polMin: 1.12, polMax: 1.5 };

const Scene = dynamic(() => import("./MiniBadScene"), { ssr: false });

const FLIESE = [
  { id: "kalk", label: "Kalkstein", wall: "#e4ddd0" },
  { id: "schiefer", label: "Schiefer", wall: "#6b6f69" },
  { id: "salbei", label: "Salbei", wall: "#a9b5a0" },
  { id: "terrakotta", label: "Terrakotta", wall: "#c68f6f" },
] as const;
const ARMATUR = [
  { id: "chrom", label: "Chrom", color: "#d5d8dc", rough: 0.12 },
  { id: "schwarz", label: "Schwarz matt", color: "#1c1b19", rough: 0.55 },
  { id: "messing", label: "Messing gebürstet", color: "#b58d55", rough: 0.32 },
] as const;
const LICHT = [
  { id: "warm", label: "Warm", detail: "2700 K", color: "#ffc98a", warmth: 1 },
  { id: "neutral", label: "Neutral", detail: "4000 K", color: "#f4f7ff", warmth: 0 },
] as const;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Opt = { id: string; label: string; detail?: string };

function Picker<T extends Opt>({ legend, options, value, onChange, swatch }: { legend: string; options: readonly T[]; value: T; onChange: (o: T) => void; swatch: (o: T) => string }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm text-keramik/75">
        <span className="font-semibold text-keramik">{legend}</span> {value.label}
        {value.detail && <span className="tabular-nums"> {value.detail}</span>}
      </legend>
      <div className="mt-2 flex gap-2">
        {options.map((o) => {
          const on = value.id === o.id;
          return (
            <label
              key={o.id}
              title={o.label}
              className={cn(
                "relative grid size-11 cursor-pointer place-items-center rounded-full border-2 transition-[border-color,transform] duration-(--duration-short) ease-(--ease-snap) active:scale-90 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-keramik",
                on ? "border-keramik" : "border-transparent hover:border-keramik/50",
              )}
            >
              <input type="radio" name={name} checked={on} onChange={() => onChange(o)} aria-label={o.detail ? `${o.label} ${o.detail}` : o.label} className="sr-only" />
              <span aria-hidden className={cn("size-8 rounded-full border border-keramik/30 transition-transform duration-(--duration-short) ease-(--ease-snap)", on ? "scale-100" : "scale-90")} style={{ background: swatch(o) }} />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Static elevation: first paint and fallback without WebGL. */
function Poster({ wall, metal, warm }: { wall: string; metal: string; warm: boolean }) {
  const tiles = [];
  for (let row = 0; row < 9; row++)
    for (let col = -1; col < 7; col++) tiles.push(<rect key={`${row}-${col}`} x={col * 60 + (row % 2 ? 30 : 0)} y={row * 30} width="60" height="30" fill={wall} stroke="rgb(0 0 0 / 0.12)" strokeWidth="1.5" />);
  return (
    <svg viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      {tiles}
      <circle cx="150" cy="78" r="46" fill="#dfe6e6" stroke={metal} strokeWidth="3" />
      <rect x="100" y="18" width="100" height="5" rx="1" fill={warm ? "#ffd8a0" : "#f4f6f8"} />
      <rect x="80" y="172" width="150" height="54" rx="2" fill="#b08a5e" />
      <rect x="76" y="160" width="158" height="12" rx="2" fill="#f6f4ef" />
      <path d="M128 160 h44 l-6 -18 h-32 z" fill="#f6f4ef" />
      <g fill={metal}>
        <rect x="146" y="112" width="8" height="32" rx="2" />
        <rect x="146" y="112" width="26" height="6" rx="2" />
      </g>
      <rect x="0" y="232" width="360" height="38" fill="#bdb5a6" />
      <rect x="262" y="20" width="3" height="212" fill={metal} opacity="0.7" />
      <rect x="0" y="0" width="360" height="270" fill={warm ? "rgb(255 190 110 / 0.14)" : "rgb(255 255 255 / 0.03)"} />
    </svg>
  );
}

export function MiniBad() {
  const [fliese, setFliese] = useState<(typeof FLIESE)[number]>(FLIESE[0]);
  const [armatur, setArmatur] = useState<(typeof ARMATUR)[number]>(ARMATUR[0]);
  const [licht, setLicht] = useState<(typeof LICHT)[number]>(LICHT[0]);
  const idle = useIdle(1800);
  const reduced = useReducedMotion();
  // mount the scene only when the browser is idle and WebGL exists
  const webgl = useMemo(() => idle && hasWebGL(), [idle]);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const view = useRef({ az: 0.62, pol: 1.34 });
  const dragging = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const href = `/leistungen/planungshilfen/3d-planer?fliese=${fliese.id}&armatur=${armatur.id}&licht=${licht.id}`;

  const turn = (dAz: number, dPol: number) => {
    const v = view.current;
    v.az = Math.min(VIEW_LIMITS.azMax, Math.max(VIEW_LIMITS.azMin, v.az + dAz));
    v.pol = Math.min(VIEW_LIMITS.polMax, Math.max(VIEW_LIMITS.polMin, v.pol + dPol));
    setTouched(true);
  };

  return (
    <div className="overflow-hidden rounded-float border border-keramik/20 bg-ink/55 shadow-3 backdrop-blur-md">
      <div
        role="application"
        aria-label={`3D-Ansicht eines Bads: Fliese ${fliese.label}, Armatur ${armatur.label}, Licht ${licht.label}. Mit den Pfeiltasten drehen.`}
        tabIndex={0}
        className={cn("relative aspect-[4/3] w-full touch-pan-y lg:aspect-[16/11] select-none outline-offset-[-3px]", ready ? "cursor-grab active:cursor-grabbing" : "")}
        onPointerDown={(e) => {
          // window listeners instead of pointer capture, so clicks still reach the 3D tap
          dragging.current = true;
          last.current = { x: e.clientX, y: e.clientY };
          const move = (ev: PointerEvent) => {
            const dx = ev.clientX - last.current.x;
            const dy = ev.clientY - last.current.y;
            if (Math.abs(dx) + Math.abs(dy) < 2) return;
            turn(-dx * 0.006, -dy * 0.004);
            last.current = { x: ev.clientX, y: ev.clientY };
          };
          const up = () => {
            dragging.current = false;
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
          };
          window.addEventListener("pointermove", move);
          window.addEventListener("pointerup", up);
          window.addEventListener("pointercancel", up);
        }}
        onKeyDown={(e) => {
          const step = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, -0.06], ArrowDown: [0, 0.06] }[e.key];
          if (!step) return;
          e.preventDefault();
          turn(step[0], step[1]);
        }}
      >
        <Poster wall={fliese.wall} metal={armatur.color} warm={licht.id === "warm"} />
        {webgl && (
          <div className={cn("absolute inset-0 transition-opacity duration-(--duration-long)", ready ? "opacity-100" : "opacity-0")}>
            <Scene
              choice={{ wall: fliese.wall, metal: armatur.color, metalRough: armatur.rough, light: licht.color, lightWarmth: licht.warmth }}
              reduced={reduced}
              view={view}
              dragging={dragging}
              onReady={() => setReady(true)}
            />
          </div>
        )}
        {ready && (
          <p
            aria-hidden
            className={cn(
              "pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-chip bg-ink/70 px-3 py-1.5 text-xs font-semibold text-keramik transition-opacity duration-(--duration-long)",
              touched ? "opacity-0" : "opacity-100",
            )}
          >
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 10h14M6 7l-3 3 3 3M14 7l3 3-3 3" />
            </svg>
            Ziehen zum Drehen, Armatur antippen
          </p>
        )}
      </div>

      <div className="grid gap-5 p-5 md:p-6">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Picker legend="1. Fliese:" options={FLIESE} value={fliese} onChange={setFliese} swatch={(o) => o.wall} />
          <Picker legend="2. Armatur:" options={ARMATUR} value={armatur} onChange={setArmatur} swatch={(o) => o.color} />
          <Picker legend="3. Licht:" options={LICHT} value={licht} onChange={setLicht} swatch={(o) => o.color} />
        </div>
        <Link
          href={href}
          className="group/go inline-flex items-center gap-2 justify-self-start rounded-chip border border-keramik/70 px-4 py-2.5 text-sm font-semibold text-keramik transition-colors duration-(--duration-short) hover:bg-keramik hover:text-ink"
        >
          Im 3D-Planer weiterplanen
          <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-(--duration-short) ease-(--ease-flow) group-hover/go:translate-x-1" aria-hidden>
            <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" fill="none" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
