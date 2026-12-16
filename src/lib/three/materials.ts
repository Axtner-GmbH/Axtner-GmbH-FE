"use client";

import * as THREE from "three";

/**
 * Procedural surface textures for the 3D planner (drawn on a canvas, no downloads, no third-party assets).
 * Each texture is a light greyscale pattern multiplied by the product colour, so variants keep their colour.
 */
const cache = new Map<string, THREE.Texture>();

function canvasTexture(key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number] = [1, 1]) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

export function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Oak-like grain: long soft streaks with a few darker growth lines. */
export function woodGrain() {
  return canvasTexture("wood", 512, (g, s) => {
    const r = rng(7);
    g.fillStyle = "#f2f2f2";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) {
      const y = r() * s;
      const shade = 200 + Math.floor(r() * 50);
      g.strokeStyle = `rgba(${shade - 30},${shade - 34},${shade - 40},${0.08 + r() * 0.18})`;
      g.lineWidth = 0.6 + r() * 2.4;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= s; x += 32) g.lineTo(x, y + Math.sin(x / 90 + i) * 3 + (r() - 0.5) * 2);
      g.stroke();
    }
    // a few knots
    for (let i = 0; i < 3; i++) {
      const x = r() * s;
      const y = r() * s;
      for (let k = 6; k > 0; k--) {
        g.strokeStyle = `rgba(120,100,80,${0.05 + k * 0.01})`;
        g.beginPath();
        g.ellipse(x, y, k * 5, k * 1.6, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  });
}

/** Woven fabric: fine cross-hatch with soft noise. */
export function fabricWeave() {
  return canvasTexture(
    "fabric",
    256,
    (g, s) => {
      const r = rng(3);
      g.fillStyle = "#ededed";
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`;
        g.fillRect(0, y, s, 1);
      }
      for (let x = 0; x < s; x += 2) {
        g.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.05})`;
        g.fillRect(x, 0, 1, s);
      }
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
        g.fillRect(r() * s, r() * s, 1 + r() * 2, 1);
      }
    },
    [4, 4],
  );
}

/** Fine mineral speckle for stone worktops. */
export function stoneSpeckle() {
  return canvasTexture("stone", 256, (g, s) => {
    const r = rng(11);
    g.fillStyle = "#efefef";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 2600; i++) {
      const v = 150 + Math.floor(r() * 90);
      g.fillStyle = `rgba(${v},${v},${v},${0.15 + r() * 0.3})`;
      g.fillRect(r() * s, r() * s, 1 + r() * 1.5, 1 + r() * 1.5);
    }
  });
}

/** An original abstract print for the picture frame (calm colour fields in the brand's material tones). */
export function artPrint(seed: number) {
  return canvasTexture(`art-${seed}`, 512, (g, s) => {
    const r = rng(seed + 5);
    g.fillStyle = "#e9e3d8";
    g.fillRect(0, 0, s, s);
    const tones = ["#c9b49a", "#8f9a8a", "#b8734e", "#d8cfc1", "#5f6b6d", "#a89a86"];
    for (let i = 0; i < 5; i++) {
      g.fillStyle = tones[Math.floor(r() * tones.length)];
      g.globalAlpha = 0.55 + r() * 0.35;
      g.beginPath();
      const x = r() * s;
      const y = r() * s;
      g.ellipse(x, y, 60 + r() * 160, 40 + r() * 120, r() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 0.9;
    g.strokeStyle = "#2a2723";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(s * 0.15, s * (0.3 + r() * 0.4));
    g.bezierCurveTo(s * 0.4, s * r(), s * 0.6, s * r(), s * 0.85, s * (0.3 + r() * 0.4));
    g.stroke();
    g.globalAlpha = 1;
  });
}

/** True when a colour reads as timber (warm, mid-light, moderately saturated) – used to pick wood grain. */
export function isWoody(hex: string) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return hsl.h > 0.04 && hsl.h < 0.14 && hsl.s > 0.2 && hsl.l > 0.25 && hsl.l < 0.75;
}
