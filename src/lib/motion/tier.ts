"use client";

import { useSyncExternalStore } from "react";

/**
 * Device tier: decides between shader, CSS and static versions of an effect.
 *
 *   const tier = useTier();            // "high" | "medium" | "low" (server and first paint: "medium")
 *   if (tier === "low") return <StaticPicture />;
 *
 * "low"    reduced motion, the visitor chose "Reduziert", save-data, 2G, no WebGL, ≤ 2 GB or ≤ 2 cores
 * "high"   ≥ 8 cores and ≥ 8 GB (where the browser tells), no slow connection
 * "medium" everything else
 *
 * The visitor's choice ("auto" | "reduziert") is kept in localStorage and mirrored to
 * <html data-quality="…"> so CSS can react: html[data-quality="reduziert"] .my-effect { animation: none; }
 */
export type Tier = "high" | "medium" | "low";
export type QualityPreference = "auto" | "reduziert";

const KEY = "axtner:qualitaet";
const EVENT = "axtner:qualitaet";
const REDUCED = "(prefers-reduced-motion: reduce)";

type Connection = { saveData?: boolean; effectiveType?: string; addEventListener?: (t: string, cb: () => void) => void; removeEventListener?: (t: string, cb: () => void) => void };
type Nav = Navigator & { deviceMemory?: number; connection?: Connection };

let webgl: boolean | null = null;
/** One-time WebGL probe (the context is released again straight away). */
function hasWebGL() {
  if (webgl !== null) return webgl;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webgl = false;
  }
  return webgl;
}

export function getQualityPreference(): QualityPreference {
  try {
    return window.localStorage.getItem(KEY) === "reduziert" ? "reduziert" : "auto";
  } catch {
    return "auto";
  }
}

export function setQualityPreference(value: QualityPreference) {
  try {
    if (value === "auto") window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
  } catch {
    /* private mode: the choice then lasts for this page only */
  }
  document.documentElement.dataset.quality = value;
  window.dispatchEvent(new Event(EVENT));
}

/** Tier without React (event handlers, GSAP set-up code). Browser only. */
export function getTier(): Tier {
  const pref = document.documentElement.dataset.quality ?? getQualityPreference();
  if (pref === "reduziert") return "low";
  if (window.matchMedia(REDUCED).matches) return "low";
  const nav = navigator as Nav;
  const type = nav.connection?.effectiveType;
  if (nav.connection?.saveData || type === "slow-2g" || type === "2g") return "low";
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;
  if ((memory !== undefined && memory <= 2) || (cores !== undefined && cores <= 2)) return "low";
  if (!hasWebGL()) return "low";
  // Safari and Firefox do not report memory: the core count decides there.
  if ((cores ?? 4) >= 8 && (memory ?? 8) >= 8 && type !== "3g") return "high";
  return "medium";
}

function subscribe(cb: () => void) {
  // mirror a stored choice to <html> once a component listens (no flash: the server value is "auto")
  if (!document.documentElement.dataset.quality) document.documentElement.dataset.quality = getQualityPreference();
  const mql = window.matchMedia(REDUCED);
  const connection = (navigator as Nav).connection;
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    document.documentElement.dataset.quality = getQualityPreference();
    cb();
  };
  mql.addEventListener("change", cb);
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  connection?.addEventListener?.("change", cb);
  return () => {
    mql.removeEventListener("change", cb);
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
    connection?.removeEventListener?.("change", cb);
  };
}

const serverTier = (): Tier => "medium";
const serverPreference = (): QualityPreference => "auto";

/** const tier = useTier(); → "high" | "medium" | "low". Server render and hydration: "medium". */
export function useTier(): Tier {
  return useSyncExternalStore(subscribe, getTier, serverTier);
}

/** const [quality, setQuality] = useQualityPreference(); → the visitor's own choice ("auto" | "reduziert"). */
export function useQualityPreference(): [QualityPreference, (value: QualityPreference) => void] {
  return [useSyncExternalStore(subscribe, getQualityPreference, serverPreference), setQualityPreference];
}
