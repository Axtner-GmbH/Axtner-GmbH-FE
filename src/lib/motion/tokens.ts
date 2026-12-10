/** Motion tokens (mirror of the CSS variables in globals.css, see docs/PLAN.md §6). */
export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.76, 0, 0.24, 1] as const,
  overshoot: [0.34, 1.56, 0.64, 1] as const,
  anticipate: [0.36, 0, 0.66, -0.56] as const,
};

/** GSAP equivalents */
export const gsapEase = {
  out: "expo.out",
  inOut: "power4.inOut",
  overshoot: "back.out(1.7)",
  anticipate: "back.in(1.7)",
  elastic: "elastic.out(1, 0.45)",
};

export const duration = {
  micro: 0.12,
  short: 0.24,
  medium: 0.48,
  long: 0.8,
  cinematic: 1.4,
};

export const stagger = { chars: 0.04, lines: 0.08, cards: 0.08 };

export const spring = { type: "spring" as const, stiffness: 400, damping: 22, mass: 0.8 };
export const softSpring = { type: "spring" as const, stiffness: 180, damping: 24 };

/**
 * Words the context cursor knows (see components/motion/Cursor.tsx):
 *   <ul data-cursor-label={cursorLabel.drag}>…</ul>
 */
export const cursorLabel = { drag: "Ziehen", view: "Ansehen", play: "Abspielen" } as const;
export type CursorLabel = (typeof cursorLabel)[keyof typeof cursorLabel];
