"use client";

import { useEffect, useId, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { curveMonotoneX, line } from "d3-shape";
import { useReducedMotion } from "@/lib/motion/hooks";
import { cn } from "@/lib/utils";
import { Odometer, Readout, ScrubLayer, useChartBox, type Scrub } from "./chart-kit";
import { fill, num1 } from "./format";

export type TemperaturLabels = {
  toggleLabel: string;
  today: string;
  tomorrow: string;
  nowMarker: string;
  axisHour: string;
  unit: string;
  scrubLabel: string;
  scrubHint: string;
  /** "{h} Uhr:" */
  scrubHour: string;
  /** "{tag}, {h} Uhr: {v} °C" */
  scrubSentence: string;
  chartTitle: string;
};

const H = 132;
const M = { top: 18, right: 14, bottom: 30, left: 40 };
const HOURS = Array.from({ length: 25 }, (_, h) => h);

/**
 * Temperature over the day as a line on the 0–24 hour axis. "Heute / Morgen" changes one line into the other
 * (the values are tweened, the path is rebuilt each frame); the line draws itself once when it comes into view.
 * Reduced motion: both happen at once.
 */
export function TemperaturKurve({
  now,
  nowCaption,
  today,
  tomorrow,
  nowPos,
  labels,
}: {
  /** current temperature, already formatted: "−2,6" */
  now: string;
  nowCaption: string;
  /** 25 values each, hours 0–24 */
  today: number[];
  tomorrow: number[];
  /** current time as a position on the hour axis, e.g. 11.25 */
  nowPos: number;
  labels: TemperaturLabels;
}) {
  const reduced = useReducedMotion();
  const { ref, width, seen } = useChartBox();
  const id = useId();
  const [day, setDay] = useState<0 | 1>(0);
  /** 0 = today's line, 1 = tomorrow's, in between while changing */
  const [mix, setMix] = useState(0);
  const [scrub, setScrub] = useState<Scrub>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const choose = (next: 0 | 1) => {
    setDay(next);
    cancelAnimationFrame(frame.current);
    if (reduced) {
      setMix(next);
      return;
    }
    const from = mix;
    let start: number | null = null;
    const tick = (time: number) => {
      start ??= time;
      const p = Math.min(1, (time - start) / 700);
      const eased = 1 - Math.pow(1 - p, 4);
      setMix(from + (next - from) * eased);
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const values = HOURS.map((h) => today[h] + (tomorrow[h] - today[h]) * mix);
  const all = [...today, ...tomorrow];
  const x = scaleLinear([0, 24], [M.left, width - M.right]);
  const y = scaleLinear([Math.min(...all) - 1, Math.max(...all) + 1], [H - M.bottom, M.top]).nice(4);
  const path = line<number>((_, h) => x(h), (v) => y(v)).curve(curveMonotoneX)(values) ?? "";
  const xTicks = HOURS.filter((h) => h % (width < 440 ? 6 : 3) === 0);
  const yTicks = y.ticks(4);

  const nowHour = Math.min(23, Math.floor(nowPos));
  const index = scrub?.i ?? (day === 0 ? Math.round(nowPos) : 12);
  const dayName = day === 0 ? labels.today : labels.tomorrow;
  const target = day === 0 ? today : tomorrow;
  const sentence = fill(labels.scrubSentence, { tag: dayName, h: index, v: num1(target[index]) });
  // value of the line at the current time, between the two neighbouring hours
  const nowY = y(values[nowHour] + (values[nowHour + 1] - values[nowHour]) * (nowPos - nowHour));
  const drawn = reduced || seen;

  return (
    <div>
      <p className="figure text-h2 leading-none text-ink">
        <Odometer text={now} roll={!reduced} armed={seen} /> <span className="text-h3 font-semibold">{labels.unit}</span>
      </p>
      <p className="mt-2 text-sm text-schiefer">{nowCaption}</p>

      <div role="group" aria-label={labels.toggleLabel} className="relative mt-3 inline-grid grid-cols-2 rounded-chip border border-ink/30 p-0.5">
        <span
          aria-hidden
          className="absolute inset-y-0.5 left-0.5 w-[calc(50%-0.125rem)] rounded-[1px] bg-ink transition-transform duration-(--duration-short) ease-(--ease-settle)"
          style={{ transform: `translateX(${day * 100}%)` }}
        />
        {[labels.today, labels.tomorrow].map((name, n) => (
          <button
            key={name}
            type="button"
            aria-pressed={day === n}
            onClick={() => choose(n as 0 | 1)}
            className={cn(
              "label relative min-h-11 min-w-24 px-4 transition-colors duration-(--duration-short)",
              day === n ? "text-keramik" : "text-ink",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      <div ref={ref} className="relative mt-4">
        <svg viewBox={`0 0 ${width} ${H}`} width="100%" height={H} role="img" aria-labelledby={`${id}-t`} className="block overflow-visible">
          <title id={`${id}-t`}>{fill(labels.chartTitle, { tag: dayName })}</title>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} className={t === 0 ? "stroke-ink/45" : "stroke-ink/12"} strokeWidth={1} shapeRendering="crispEdges" />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="figure fill-schiefer text-[12px] font-medium">
                {num1(t).replace(",0", "")}
              </text>
            </g>
          ))}
          {xTicks.map((h) => (
            <g key={h}>
              <line x1={x(h)} x2={x(h)} y1={H - M.bottom} y2={H - M.bottom + 5} className="stroke-ink/45" strokeWidth={1} shapeRendering="crispEdges" />
              <text x={h === 24 ? width - M.right + 6 : x(h)} y={H - 8} textAnchor={h === 24 ? "end" : "middle"} className="figure fill-schiefer text-[12px] font-medium">
                {h === 24 ? `24 ${labels.axisHour}` : h}
              </text>
            </g>
          ))}
          <text x={M.left - 8} y={M.top - 6} textAnchor="end" className="fill-schiefer text-[12px]">
            {labels.unit}
          </text>

          {/* current time: only meaningful on today's line, fades while the line changes */}
          <g style={{ opacity: 1 - mix }} aria-hidden>
            <line x1={x(nowPos)} x2={x(nowPos)} y1={M.top} y2={H - M.bottom} className="stroke-signal" strokeWidth={1} strokeDasharray="2 3" />
            <text x={x(nowPos)} y={M.top - 6} textAnchor={nowPos > 20 ? "end" : nowPos < 4 ? "start" : "middle"} className="fill-signal-700 text-[12px] font-semibold">
              {labels.nowMarker}
            </text>
          </g>

          <path
            d={path}
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            className="stroke-kupfer transition-[stroke-dashoffset] duration-(--duration-scene) ease-(--ease-flow)"
            strokeWidth={2.25}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={x(nowPos)} cy={nowY} r={4} className="fill-signal stroke-keramik" strokeWidth={2} style={{ opacity: drawn ? 1 - mix : 0 }} aria-hidden />

          {scrub && (
            <g aria-hidden>
              <line x1={x(index)} x2={x(index)} y1={M.top} y2={H - M.bottom} className="stroke-ink" strokeWidth={1} shapeRendering="crispEdges" />
              <circle cx={x(index)} cy={y(values[index])} r={5} className="fill-keramik stroke-ink" strokeWidth={2} />
            </g>
          )}
        </svg>
        <ScrubLayer count={25} index={index} toIndex={(px) => Math.round(x.invert(px))} onScrub={setScrub} label={fill(labels.scrubLabel, { tag: dayName })} valueText={sentence} />
      </div>

      <Readout
        scrub={scrub}
        hint={labels.scrubHint}
        label={fill(labels.scrubHour, { h: index })}
        value={num1(target[index])}
        unit={labels.unit}
        sentence={sentence}
        roll={!reduced}
        className="mt-1"
      />
    </div>
  );
}
