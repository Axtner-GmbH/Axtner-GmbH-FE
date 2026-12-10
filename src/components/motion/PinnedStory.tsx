"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type Variant = "bad" | "heizung" | "haustechnik";

const copy: Record<Variant, { eyebrow: string; steps: { title: string; text: string }[] }> = {
  bad: {
    eyebrow: "So entsteht Ihr Bad",
    steps: [
      { title: "Planen", text: "Wir messen auf, hören zu und planen Ihr Bad bis ins Detail – auch in 3D." },
      { title: "Bauen", text: "Fliese für Fliese: Ein Team koordiniert alle Gewerke, sauber und termintreu." },
      { title: "Genießen", text: "Das Wasser läuft – Ihre Wohlfühloase ist bereit." },
    ],
  },
  heizung: {
    eyebrow: "So kommt die Wärme ins Haus",
    steps: [
      { title: "Analysieren", text: "Gebäude, Verbrauch und Heizkörper: Wir rechnen ehrlich nach." },
      { title: "Einbauen", text: "Die neue Wärmepumpe wird montiert, angeschlossen und eingestellt." },
      { title: "Wohlfühlen", text: "Sie läuft an – leise, effizient und gefördert." },
    ],
  },
  haustechnik: {
    eyebrow: "Haustechnik, die zusammenspielt",
    steps: [
      { title: "Wasser", text: "Saubere Leitungen, Filter und Enthärtung für Ihr Trinkwasser." },
      { title: "Strom", text: "Photovoltaik erzeugt Ihren eigenen Strom – mit Speicher auch abends." },
      { title: "Betreuung", text: "Wartung und Gebäudemanagement halten alles am Laufen." },
    ],
  },
};

const flow: Record<Variant, string> = { bad: "bg-wasser", heizung: "bg-kupfer", haustechnik: "bg-schiefer" };

export function PinnedStory({ variant }: { variant: Variant }) {
  const root = useRef<HTMLElement>(null);
  const c = copy[variant];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        const q = gsap.utils.selector(root);
        root.current?.setAttribute("data-pinned", "");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=220%", scrub: 0.8, pin: true },
        });

        // Captions: crossfade with overlap (overlapping action)
        const steps = q("[data-step]");
        gsap.set(steps.slice(1), { autoAlpha: 0, y: 40 });
        gsap.set(q("[data-progress]"), { scaleY: 0, transformOrigin: "top" });
        tl.to(q("[data-progress]"), { scaleY: 1, duration: 3 }, 0);
        steps.forEach((s, i) => {
          if (i === 0) return;
          tl.to(steps[i - 1], { autoAlpha: 0, y: -40, duration: 0.3 }, i - 0.15).to(s, { autoAlpha: 1, y: 0, duration: 0.35 }, i);
        });

        if (variant === "bad") {
          // Tiles fly in on arcs (rotation + offset), settle with overshoot
          tl.from(q(".s-tile"), {
            x: () => gsap.utils.random(-400, 400),
            y: () => gsap.utils.random(-300, 300),
            rotation: () => gsap.utils.random(-90, 90),
            scale: 0.4,
            opacity: 0,
            ease: "back.out(1.6)",
            stagger: { each: 0.02, from: "random" },
            duration: 0.9,
          }, 0.2)
            .from(q(".s-tub"), { y: 120, opacity: 0, scaleY: 0.6, ease: "back.out(2)", duration: 0.6, transformOrigin: "bottom" }, 1.3)
            .from(q(".s-tap"), { y: -60, opacity: 0, ease: "back.out(2)", duration: 0.4 }, 1.6)
            .from(q(".s-water"), { scaleY: 0, transformOrigin: "bottom", duration: 0.9, ease: "power2.inOut" }, 2.1)
            .from(q(".s-stream"), { scaleY: 0, transformOrigin: "top", duration: 0.3 }, 2.0);
        }
        if (variant === "heizung") {
          tl.from(q(".s-house"), { y: 80, opacity: 0, duration: 0.6, ease: "back.out(1.8)" }, 0.1)
            .from(q(".s-pump"), { x: 220, rotation: 8, opacity: 0, duration: 0.7, ease: "back.out(1.7)", transformOrigin: "bottom" }, 1)
            // anticipation: fan winds back before spinning up
            .to(q(".s-fan"), { rotation: -40, duration: 0.2, ease: "power2.in", svgOrigin: "72 65" }, 1.8)
            .to(q(".s-fan"), { rotation: 1440, duration: 1.1, ease: "power2.in", svgOrigin: "72 65" }, 2.0)
            .from(q(".s-heat"), { opacity: 0, scale: 0.6, transformOrigin: "center", stagger: 0.1, duration: 0.5 }, 2.2)
            .from(q(".s-warm"), { opacity: 0, duration: 0.6 }, 2.3);
        }
        if (variant === "haustechnik") {
          tl.from(q(".s-house"), { y: 80, opacity: 0, duration: 0.6, ease: "back.out(1.8)" }, 0.1)
            .from(q(".s-pipe"), { scaleX: 0, transformOrigin: "left", stagger: 0.12, duration: 0.4 }, 0.4)
            .from(q(".s-pipe-v"), { scaleY: 0, transformOrigin: "top", stagger: 0.12, duration: 0.4 }, 0.6)
            .from(q(".s-drop"), { y: -40, opacity: 0, stagger: 0.08, ease: "back.out(2)", duration: 0.4 }, 0.9)
            .from(q(".s-panel"), { y: -80, rotation: -12, opacity: 0, stagger: 0.08, ease: "back.out(1.7)", duration: 0.5 }, 1.2)
            .from(q(".s-sun"), { scale: 0, transformOrigin: "center", ease: "back.out(2.4)", duration: 0.6 }, 1.5)
            .from(q(".s-gear"), { rotation: -180, opacity: 0, svgOrigin: "300 300", duration: 0.8 }, 2.2);
        }
        return () => root.current?.removeAttribute("data-pinned");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="group relative overflow-hidden bg-kalk text-ink" aria-label={c.eyebrow}>
      <div className="container-x grid min-h-svh items-center gap-12 py-24 md:grid-cols-[1fr_1.2fr]">
        <div className="relative">
          <p className="label text-schiefer">{c.eyebrow}</p>
          <div className="relative mt-8 flex gap-8">
            {/* The pipe: water (Bad), copper (Heizung), slate (Haustechnik) */}
            <div className="relative w-[3px] bg-fuge">
              <span data-progress className={cn("absolute inset-0", flow[variant])} />
            </div>
            <div className="grid flex-1 group-data-pinned:[grid-template-areas:'s']">
              {c.steps.map((s, i) => (
                <div key={s.title} data-step className={cn("mb-10 group-data-pinned:mb-0 group-data-pinned:[grid-area:s]")}>
                  <p className="figure text-sm text-schiefer">
                    0{i + 1} / 0{c.steps.length}
                  </p>
                  <h2 className="mt-3 text-display font-bold">{s.title}</h2>
                  <p className="mt-6 max-w-md text-lead text-schiefer">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="relative aspect-square w-full max-w-2xl justify-self-center">
          <Scene variant={variant} />
        </div>
      </div>
    </section>
  );
}

function Scene({ variant }: { variant: Variant }) {
  if (variant === "bad") {
    const tiles = [];
    for (let r = 0; r < 6; r++)
      for (let col = 0; col < 8; col++)
        tiles.push(<rect key={`${r}-${col}`} className="s-tile" x={60 + col * 60} y={40 + r * 60} width="56" height="56" rx="3" fill={(r + col) % 5 === 0 ? "#d5cabb" : "#e7e0d6"} />);
    return (
      <svg viewBox="0 0 600 600" className="size-full" aria-hidden>
        {tiles}
        <rect x="40" y="400" width="520" height="12" fill="#b3a593" />
        <g className="s-tap">
          <rect x="420" y="250" width="14" height="70" rx="4" fill="#c9ccd0" />
          <rect x="380" y="250" width="54" height="14" rx="7" fill="#c9ccd0" />
        </g>
        <rect className="s-stream" x="384" y="264" width="8" height="150" fill="var(--color-wasser)" opacity="0.8" />
        <g className="s-tub">
          <path d="M80 380 H540 V420 C540 500 480 540 420 540 H200 C140 540 80 500 80 420Z" fill="#faf8f5" stroke="#070604" strokeWidth="4" />
          <clipPath id="tubclip"><path d="M92 392 H528 V420 C528 492 474 528 420 528 H200 C146 528 92 492 92 420Z" /></clipPath>
          <rect className="s-water" x="92" y="410" width="440" height="130" fill="var(--color-wasser)" opacity="0.55" clipPath="url(#tubclip)" />
          <rect x="140" y="540" width="20" height="30" fill="#070604" />
          <rect x="460" y="540" width="20" height="30" fill="#070604" />
        </g>
      </svg>
    );
  }
  if (variant === "heizung") {
    return (
      <svg viewBox="0 0 600 600" className="size-full" aria-hidden>
        <g className="s-house">
          <path d="M60 300 L230 160 L400 300 V520 H60Z" fill="var(--color-keramik)" stroke="var(--color-ink)" strokeWidth="4" />
          <rect className="s-warm" x="64" y="300" width="332" height="216" fill="var(--color-signal)" opacity="0.35" />
          <rect x="120" y="360" width="70" height="70" fill="var(--color-eiche)" opacity="0.9" />
          <rect x="270" y="360" width="70" height="70" fill="var(--color-eiche)" opacity="0.9" />
          <rect x="200" y="440" width="60" height="80" fill="#070604" />
        </g>
        <g className="s-heat">
          <path d="M150 250 q10 -20 0 -40 q-10 -20 0 -40" stroke="var(--color-signal)" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
        <g className="s-heat">
          <path d="M230 230 q10 -20 0 -40 q-10 -20 0 -40" stroke="var(--color-signal)" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
        <g className="s-heat">
          <path d="M310 250 q10 -20 0 -40 q-10 -20 0 -40" stroke="var(--color-signal)" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
        <g className="s-pump" transform="translate(400 380)">
          <rect x="4" y="4" width="192" height="122" rx="10" fill="var(--color-keramik)" stroke="var(--color-ink)" strokeWidth="3" />
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={i} x1="140" x2="180" y1={22 + i * 12} y2={22 + i * 12} stroke="#b3a593" strokeWidth="3" strokeLinecap="round" />
          ))}
          <circle cx="72" cy="65" r="46" fill="#070604" />
          <g className="s-fan">
            {[0, 120, 240].map((a) => (
              <path key={a} d="M72 65 C64 40 70 28 82 26 C88 40 84 54 72 65Z" fill="#e7e0d6" transform={`rotate(${a} 72 65)`} />
            ))}
          </g>
          <circle cx="72" cy="65" r="7" fill="var(--color-signal)" />
        </g>
        <rect x="20" y="520" width="580" height="6" fill="var(--color-ink)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 600 600" className="size-full" aria-hidden>
      <g className="s-sun">
        <circle cx="500" cy="90" r="40" fill="var(--color-eiche)" />
      </g>
      <g className="s-house">
        <path d="M80 280 L300 120 L520 280 V540 H80Z" fill="var(--color-keramik)" stroke="var(--color-ink)" strokeWidth="4" />
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} className="s-panel" x={180 + i * 70} y={210 - i * 0} width="60" height="34" fill="#3a4f63" stroke="#c9ccd0" strokeWidth="2" transform={`rotate(-36 ${210 + i * 70} 227)`} />
      ))}
      <rect className="s-pipe" x="120" y="380" width="360" height="10" rx="5" fill="var(--color-wasser)" />
      <rect className="s-pipe" x="120" y="460" width="360" height="10" rx="5" fill="var(--color-signal)" />
      <rect className="s-pipe-v" x="160" y="380" width="10" height="90" rx="5" fill="var(--color-wasser)" />
      <rect className="s-pipe-v" x="300" y="380" width="10" height="90" rx="5" fill="var(--color-wasser)" />
      <rect className="s-pipe-v" x="440" y="380" width="10" height="90" rx="5" fill="var(--color-signal)" />
      {[200, 260, 340, 400].map((x) => (
        <path key={x} className="s-drop" d={`M${x} 330 c0 0 -10 14 -10 22 a10 10 0 0 0 20 0 c0 -8 -10 -22 -10 -22z`} fill="var(--color-wasser)" />
      ))}
      <g className="s-gear">
        <circle cx="300" cy="300" r="26" fill="none" stroke="var(--color-ink)" strokeWidth="8" strokeDasharray="10 8" />
        <circle cx="300" cy="300" r="8" fill="var(--color-kupfer)" />
      </g>
      <rect x="20" y="540" width="560" height="6" fill="var(--color-ink)" />
    </svg>
  );
}
