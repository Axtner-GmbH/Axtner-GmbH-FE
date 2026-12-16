"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * "Die Leitung" – the signature element (docs/design/DESIGN-PLAN.md §3, option A).
 * One continuous pipe that is both the reading progress and the table of contents:
 * every H2 is a joint you can jump to; the filled part shows how far you have read.
 * It carries water (Bad), heat (Heizung) or both (Haustechnik, Wärmepumpe).
 *
 * Desktop: vertical pipe in the left gutter (sticky). Mobile: 3 px line at the top edge plus an
 * "Inhalt" button that opens a bottom sheet with the joints.
 * Without JS it is a plain anchor list. Reduced motion: the fill still follows, the flow texture stops.
 */

export type Flow = "wasser" | "waerme" | "beide";

export const FLOW_FILL: Record<Flow, string> = {
  wasser: "bg-wasser",
  waerme: "bg-gradient-to-b from-kupfer to-signal",
  beide: "bg-gradient-to-b from-wasser via-kupfer to-signal",
};
const FLOW_BAR: Record<Flow, string> = {
  wasser: "bg-wasser",
  waerme: "bg-gradient-to-r from-kupfer to-signal",
  beide: "bg-gradient-to-r from-wasser via-kupfer to-signal",
};
const FLOW_JOINT: Record<Flow, string> = {
  wasser: "border-wasser bg-wasser",
  waerme: "border-kupfer bg-kupfer",
  beide: "border-kupfer bg-kupfer",
};
const FLOW_LABEL: Record<Flow, string> = { wasser: "Wasser", waerme: "Wärme", beide: "Wasser und Wärme" };

type Item = { id: string; text: string };

/** Reading position → progress along the joints (0…n-1 as a float, −1 before the first heading). */
function useReadingPosition(items: Item[], targetId: string) {
  const [state, setState] = useState({ pos: -1, total: 0 });

  useEffect(() => {
    const target = document.getElementById(targetId);
    const heads = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => el !== null);
    if (!target || heads.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const tops = heads.map((h) => h.getBoundingClientRect().top - line);
      const rect = target.getBoundingClientRect();
      const total = Math.min(1, Math.max(0, (line - rect.top) / Math.max(1, rect.height - window.innerHeight * 0.7)));
      let pos = -1;
      for (let i = 0; i < tops.length; i++) {
        if (tops[i] <= 0) {
          const next = i + 1 < tops.length ? tops[i + 1] : rect.bottom - line;
          const span = next - tops[i];
          pos = i + (span > 0 ? Math.min(1, -tops[i] / span) : 1);
        }
      }
      if (pos === -1 && tops[0] > 0) {
        const span = tops[0] - (rect.top - line);
        pos = span > 0 ? -1 + Math.min(1, Math.max(0, 1 - tops[0] / span)) : -1;
      }
      setState({ pos, total });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items, targetId]);

  return state;
}

/** The fill element with a slow flow texture (transform only). */
function FlowFill({ flow, className, style, horizontal }: { flow: Flow; className?: string; style?: React.CSSProperties; horizontal?: boolean }) {
  return (
    <span aria-hidden className={cn("absolute overflow-hidden", horizontal ? FLOW_BAR[flow] : FLOW_FILL[flow], className)} style={style}>
      {!horizontal && (
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 4 100">
          <line x1="2" y1="0" x2="2" y2="100" stroke="white" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="3 9" className="leitung-flow" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </span>
  );
}

export function Leitung({ items, targetId, flow, label = "Inhalt" }: { items: Item[]; targetId: string; flow: Flow; label?: string }) {
  const { pos, total } = useReadingPosition(items, targetId);
  const listRef = useRef<HTMLOListElement>(null);
  const [joints, setJoints] = useState<number[]>([]);
  const [height, setHeight] = useState(0);
  const sheetRef = useRef<HTMLDialogElement>(null);

  // Joint centres, measured from the list (labels can wrap, so spacing is not even).
  useEffect(() => {
    const ol = listRef.current;
    if (!ol) return;
    const measure = () => {
      const lis = Array.from(ol.querySelectorAll<HTMLElement>("[data-joint]"));
      setJoints(lis.map((el) => el.offsetTop + el.offsetHeight / 2));
      setHeight(ol.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [items]);

  // Fill height in px along the list.
  let fill = 0;
  if (joints.length) {
    if (pos < 0) fill = joints[0] * (pos + 1);
    else {
      const i = Math.floor(pos);
      const t = pos - i;
      const a = joints[i] ?? joints[joints.length - 1];
      const b = joints[i + 1] ?? height;
      fill = a + (b - a) * t;
    }
  }
  const active = pos < 0 ? -1 : Math.min(items.length - 1, Math.floor(pos));

  const closeSheet = useCallback(() => sheetRef.current?.close(), []);

  const list = (sheet: boolean) => (
    <ol ref={sheet ? undefined : listRef} className="relative space-y-0 hyphens-manual">
      {items.map((it, i) => {
        const reached = i <= active;
        return (
          <li key={it.id} data-joint className="relative">
            <a
              href={`#${it.id}`}
              onClick={sheet ? closeSheet : undefined}
              aria-current={i === active ? "location" : undefined}
              className={cn(
                "group flex items-start gap-4 py-2 pr-2 text-[0.9rem] leading-snug transition-colors duration-(--duration-micro)",
                i === active ? "font-semibold text-ink" : reached ? "text-ink" : "text-schiefer hover:text-ink",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "relative z-10 mt-[0.2rem] grid size-3.5 shrink-0 place-items-center rounded-chip border-2 transition-[background-color,border-color,transform] duration-(--duration-short) ease-(--ease-snap)",
                  reached ? FLOW_JOINT[flow] : "border-schiefer bg-keramik group-hover:scale-125",
                  i === active && "scale-125",
                )}
              />
              <span>{it.text}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      {/* Desktop: the pipe in the left gutter */}
      <nav aria-label="Inhaltsverzeichnis" className="hidden lg:block">
        <p className="label flex items-center gap-2 text-schiefer">
          {label}
          <span className="sr-only">, Leitung führt {FLOW_LABEL[flow]}</span>
        </p>
        <div className="relative mt-4">
          {/* track */}
          <span aria-hidden className="absolute left-[0.4375rem] top-2 bottom-2 w-[3px] -translate-x-1/2 bg-fuge" />
          {/* filled part */}
          <FlowFill
            flow={flow}
            className="left-[0.4375rem] top-0 w-[3px] -translate-x-1/2 origin-top transition-transform duration-(--duration-micro) ease-linear"
            style={{ height: height || "100%", transform: `scaleY(${height ? Math.max(0, fill) / height : 0})` }}
          />
          {list(false)}
        </div>
      </nav>

      {/* Mobile: 3 px progress line at the top edge + bottom sheet */}
      <div className="lg:hidden">
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-fuge/60">
          <FlowFill flow={flow} horizontal className="inset-y-0 left-0 w-full origin-left" style={{ transform: `scaleX(${total})` }} />
        </div>
        <button
          type="button"
          onClick={() => sheetRef.current?.showModal()}
          className="fixed bottom-20 left-4 z-40 md:bottom-4 flex min-h-11 items-center gap-2 rounded-card border border-ink bg-keramik px-4 text-sm font-semibold text-ink shadow-2 active:scale-[0.96]"
        >
          <span aria-hidden className={cn("h-4 w-[3px]", FLOW_FILL[flow])} />
          {label}
        </button>
        <dialog
          ref={sheetRef}
          aria-label={label}
          onClick={(e) => e.target === e.currentTarget && closeSheet()}
          className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[75svh] w-full max-w-none rounded-t-float bg-keramik p-0 text-ink shadow-3 backdrop:bg-ink/40"
        >
          <div className="p-6">
            <div className="flex items-center justify-between">
              <p className="label text-schiefer">{label}</p>
              <button type="button" onClick={closeSheet} className="-mr-3 min-h-11 rounded-card px-3 text-sm font-semibold underline underline-offset-4">
                Schließen
              </button>
            </div>
            <div className="relative mt-4">
              <span aria-hidden className={cn("absolute left-[0.4375rem] top-2 bottom-2 w-[3px] -translate-x-1/2", FLOW_FILL[flow], "opacity-30")} />
              {list(true)}
            </div>
          </div>
        </dialog>
      </div>
    </>
  );
}
