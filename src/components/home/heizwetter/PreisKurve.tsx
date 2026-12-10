"use client";

import { useId, useState } from "react";
import { scaleLinear } from "d3-scale";
import { curveStepAfter, line } from "d3-shape";
import { useReducedMotion } from "@/lib/motion/hooks";
import { Odometer, Readout, ScrubLayer, useChartBox, type Scrub } from "./chart-kit";
import { fill, num1 } from "./format";

export type PreisLabels = {
  unit: string;
  axisHour: string;
  cheapMarker: string;
  scrubLabel: string;
  scrubHint: string;
  /** "{von} bis {bis} Uhr:" */
  scrubHour: string;
  /** "{von} bis {bis} Uhr: {v} ct/kWh" */
  scrubSentence: string;
  chartTitle: string;
};

const H = 132;
const M = { top: 18, right: 14, bottom: 30, left: 40 };

/**
 * Day-ahead price per hour as a stepped line (a price holds for its whole hour).
 * The line draws itself once when it comes into view; the cheapest run of hours is shaded and labelled.
 * Reduced motion: the finished line is shown at once.
 */
export function PreisKurve({
  now,
  nowCaption,
  hours,
  cheapest,
  nowIndex,
  labels,
}: {
  /** price of the current hour, already formatted in ct/kWh; null when the current hour is not in the data */
  now: string | null;
  nowCaption: string;
  /** one entry per hour of today: clock hour and price in ct/kWh */
  hours: { h: number; v: number }[];
  /** first and last index of the cheapest run, or null */
  cheapest: { start: number; end: number } | null;
  nowIndex: number;
  labels: PreisLabels;
}) {
  const reduced = useReducedMotion();
  const { ref, width, seen } = useChartBox();
  const id = useId();
  const [scrub, setScrub] = useState<Scrub>(null);

  const n = hours.length;
  const prices = hours.map((p) => p.v);
  const x = scaleLinear([0, n], [M.left, width - M.right]);
  const y = scaleLinear([Math.min(0, ...prices), Math.max(...prices)], [H - M.bottom, M.top]).nice(4);
  // one step per hour, closed by a last point at the end of the day
  const path = line<number>((_, i) => x(i), (v) => y(v)).curve(curveStepAfter)([...prices, prices[n - 1]]) ?? "";
  const every = width < 440 ? 6 : 3;
  const yTicks = y.ticks(4);
  const drawn = reduced || seen;

  const index = scrub?.i ?? (nowIndex >= 0 ? nowIndex : 0);
  const endHour = (i: number) => hours[i].h + 1;
  const range = { von: hours[index].h, bis: endHour(index) };
  const sentence = fill(labels.scrubSentence, { ...range, v: num1(hours[index].v) });

  return (
    <div>
      {now !== null && (
        <>
          <p className="figure text-h2 leading-none text-ink">
            <Odometer text={now} roll={!reduced} armed={seen} /> <span className="text-h3 font-semibold">{labels.unit}</span>
          </p>
          <p className="mt-2 text-sm text-schiefer">{nowCaption}</p>
        </>
      )}

      <div ref={ref} className="relative mt-6">
        <svg viewBox={`0 0 ${width} ${H}`} width="100%" height={H} role="img" aria-labelledby={`${id}-t`} className="block overflow-visible">
          <title id={`${id}-t`}>{labels.chartTitle}</title>
          {cheapest && (
            <g>
              <rect
                x={x(cheapest.start)}
                y={M.top}
                width={x(cheapest.end + 1) - x(cheapest.start)}
                height={H - M.bottom - M.top}
                className="fill-wasser/15 transition-opacity duration-(--duration-long) ease-(--ease-flow)"
                style={{ opacity: drawn ? 1 : 0, transitionDelay: drawn && !reduced ? "700ms" : undefined }}
              />
              <text
                x={cheapest.end + 1 > n - 3 ? x(cheapest.end + 1) : x(cheapest.start)}
                y={M.top - 6}
                textAnchor={cheapest.end + 1 > n - 3 ? "end" : "start"}
                className="fill-wasser text-[12px] font-semibold"
              >
                {labels.cheapMarker}
              </text>
            </g>
          )}
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} className={t === 0 ? "stroke-ink/45" : "stroke-ink/12"} strokeWidth={1} shapeRendering="crispEdges" />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="figure fill-schiefer text-[12px] font-medium">
                {num1(t).replace(",0", "")}
              </text>
            </g>
          ))}
          {hours.map((p, i) =>
            p.h % every === 0 ? (
              <g key={i}>
                <line x1={x(i)} x2={x(i)} y1={H - M.bottom} y2={H - M.bottom + 5} className="stroke-ink/45" strokeWidth={1} shapeRendering="crispEdges" />
                <text x={x(i)} y={H - 8} textAnchor="middle" className="figure fill-schiefer text-[12px] font-medium">
                  {p.h}
                </text>
              </g>
            ) : null,
          )}
          <text x={width - M.right} y={H - 8} textAnchor="end" className="fill-schiefer text-[12px]">
            {labels.axisHour}
          </text>
          <text x={M.left - 8} y={M.top - 6} textAnchor="end" className="fill-schiefer text-[12px]">
            {labels.unit}
          </text>

          {nowIndex >= 0 && (
            <g aria-hidden style={{ opacity: drawn ? 1 : 0 }}>
              <rect x={x(nowIndex)} y={H - M.bottom - 3} width={x(nowIndex + 1) - x(nowIndex)} height={3} className="fill-signal" />
              <circle cx={x(nowIndex + 0.5)} cy={y(prices[nowIndex])} r={4} className="fill-signal stroke-keramik" strokeWidth={2} />
            </g>
          )}

          <path
            d={path}
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            className="stroke-ink transition-[stroke-dashoffset] duration-(--duration-scene) ease-(--ease-flow)"
            strokeWidth={2}
            strokeLinejoin="round"
          />

          {scrub && (
            <g aria-hidden>
              <rect x={x(index)} y={M.top} width={x(index + 1) - x(index)} height={H - M.bottom - M.top} className="fill-ink/8" />
              <line x1={x(index)} x2={x(index + 1)} y1={y(prices[index])} y2={y(prices[index])} className="stroke-ink" strokeWidth={4} />
            </g>
          )}
        </svg>
        <ScrubLayer count={n} index={index} toIndex={(px) => Math.floor(x.invert(px))} onScrub={setScrub} label={labels.scrubLabel} valueText={sentence} />
      </div>

      <Readout
        scrub={scrub}
        hint={labels.scrubHint}
        label={fill(labels.scrubHour, range)}
        value={num1(hours[index].v)}
        unit={labels.unit}
        sentence={sentence}
        roll={!reduced}
        className="mt-1"
      />
    </div>
  );
}
