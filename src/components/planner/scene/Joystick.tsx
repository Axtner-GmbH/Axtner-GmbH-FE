"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { walkStick } from "./shared";

const R = 44;

/** Round pad for walking on touch screens: the thumb leaves the rest of the picture free for looking around. */
export function Joystick({ wake }: { wake: () => void }) {
  const knob = useRef<HTMLSpanElement>(null);
  const pointer = useRef(-1);
  const set = (x: number, y: number) => {
    const len = Math.hypot(x, y);
    const k = len > R ? R / len : 1;
    walkStick.x = len < 6 ? 0 : (x * k) / R;
    walkStick.y = len < 6 ? 0 : (-y * k) / R;
    if (knob.current) knob.current.style.transform = `translate(${x * k}px, ${y * k}px)`;
    wake();
  };
  useEffect(
    () => () => {
      walkStick.x = walkStick.y = 0;
    },
    [],
  );
  const at = (e: PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    set(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
  };
  const end = (e: PointerEvent) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = -1;
    set(0, 0);
  };
  return (
    <div
      role="img"
      aria-label="Gehen: Kreis in die gewünschte Richtung ziehen"
      data-joystick
      className="absolute bottom-4 left-4 z-10 grid size-32 touch-none select-none place-items-center rounded-full border-2 border-paper/80 bg-ink/25"
      onPointerDown={(e) => {
        if (pointer.current >= 0) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        at(e);
      }}
      onPointerMove={(e) => pointer.current === e.pointerId && at(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span ref={knob} className="pointer-events-none size-14 rounded-full bg-paper shadow-lg" />
    </div>
  );
}
