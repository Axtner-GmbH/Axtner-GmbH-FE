"use client";

import dynamic from "next/dynamic";

/** Client wrapper: the WebGL washbasin loads after the page, only in the browser. */
const Lavabo3D = dynamic(() => import("@/components/three/Lavabo3D"), { ssr: false });

export function HeroLavabo() {
  return (
    <div className="aspect-square w-[calc(100%+6rem)] max-w-[34rem] shrink-0 cursor-grab active:cursor-grabbing" title="Zum Drehen ziehen">
      <Lavabo3D />
    </div>
  );
}
