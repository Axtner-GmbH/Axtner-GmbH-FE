"use client";

import type { ReactNode } from "react";
import type { PrimitiveShape } from "@/lib/data/types";

/**
 * Neutral 3D stand-ins built from primitives (no copied manufacturer models – brief hard rule).
 * Dimensions in metres; the origin is the centre of the footprint at floor/bottom level.
 * Real GLB files from /data/models replace these per product once imported.
 */
export type ModelProps = { shape: PrimitiveShape; w: number; d: number; h: number; color: string; selected?: boolean };

const WHITE = "#f4f2ee";
const CHROME = "#c9c9c9";
const DARK = "#2a2723";

function Mat({ color, rough = 0.45, metal = 0, emissive, opacity }: { color: string; rough?: number; metal?: number; emissive?: string; opacity?: number }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={rough}
      metalness={metal}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissive ? 1.6 : 0}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  );
}

function Box({ size, pos, color, rough, metal, opacity }: { size: [number, number, number]; pos: [number, number, number]; color: string; rough?: number; metal?: number; opacity?: number }) {
  return (
    <mesh position={pos} castShadow receiveShadow>
      <boxGeometry args={size} />
      <Mat color={color} rough={rough} metal={metal} opacity={opacity} />
    </mesh>
  );
}

function Cyl({ r, h, pos, color, rough, metal, rot }: { r: number; h: number; pos: [number, number, number]; color: string; rough?: number; metal?: number; rot?: [number, number, number] }) {
  return (
    <mesh position={pos} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 32]} />
      <Mat color={color} rough={rough} metal={metal} />
    </mesh>
  );
}

export function ProductModel({ shape, w, d, h, color, selected }: ModelProps) {
  let body: ReactNode;
  switch (shape) {
    case "bathtub":
      body = (
        <>
          <Box size={[w, h, d]} pos={[0, h / 2, 0]} color={color} rough={0.2} />
          <Box size={[w - 0.12, 0.02, d - 0.12]} pos={[0, h - 0.005, 0]} color="#dfe8ea" rough={0.05} />
          <Cyl r={0.015} h={0.12} pos={[w / 2 - 0.12, h + 0.06, 0]} color={CHROME} metal={1} rough={0.15} />
        </>
      );
      break;
    case "shower":
      body = (
        <>
          <Box size={[w, 0.03, d]} pos={[0, 0.015, 0]} color={color} rough={0.3} />
          <Box size={[0.01, h, d]} pos={[-w / 2 + 0.005, h / 2, 0]} color="#bcd4da" rough={0.02} opacity={0.25} />
          <Box size={[w, h, 0.01]} pos={[0, h / 2, d / 2 - 0.005]} color="#bcd4da" rough={0.02} opacity={0.25} />
          <Cyl r={0.012} h={1.1} pos={[w / 2 - 0.1, 1.45, -d / 2 + 0.06]} color={CHROME} metal={1} rough={0.15} />
          <Cyl r={0.12} h={0.015} pos={[w / 2 - 0.25, 2.0, -d / 2 + 0.25]} color={CHROME} metal={1} rough={0.15} />
        </>
      );
      break;
    case "basin":
    case "vanity":
      body = (
        <>
          {shape === "vanity" && <Box size={[w, h - 0.06, d - 0.02]} pos={[0, (h - 0.06) / 2, 0]} color={color} rough={0.55} />}
          <Box size={[w, 0.06, d]} pos={[0, h - 0.03, 0]} color={WHITE} rough={0.15} />
          <Cyl r={0.014} h={0.16} pos={[0, h + 0.08, -d / 2 + 0.06]} color={shape === "vanity" ? DARK : CHROME} metal={1} rough={0.2} />
        </>
      );
      break;
    case "mirror":
    case "picture":
      body = (
        <>
          <Box size={[w, h, 0.02]} pos={[0, h / 2, 0]} color={shape === "mirror" ? "#e4ecef" : color} rough={shape === "mirror" ? 0.08 : 0.8} metal={shape === "mirror" ? 0.35 : 0} />
          {shape === "picture" && <Box size={[w + 0.03, h + 0.03, 0.015]} pos={[0, h / 2, -0.005]} color={DARK} />}
        </>
      );
      break;
    case "toilet":
    case "bidet":
      body = (
        <>
          <Box size={[w * 0.8, h * 0.9, d * 0.75]} pos={[0, h * 0.45, d * 0.1]} color={color} rough={0.15} />
          <Box size={[w, 0.04, d * 0.85]} pos={[0, h * 0.92, d * 0.07]} color={WHITE} rough={0.2} />
          {shape === "toilet" && <Box size={[w * 1.05, 0.006, 0.18]} pos={[0, 1.05, -d / 2 + 0.01]} color={CHROME} metal={1} rough={0.2} />}
        </>
      );
      break;
    case "radiator":
      body = (
        <>
          {Array.from({ length: Math.max(4, Math.round(h / 0.08)) }).map((_, i, a) => (
            <Box key={i} size={[w, 0.03, d]} pos={[0, (i + 0.5) * (h / a.length), 0]} color={color} rough={0.4} metal={0.3} />
          ))}
          <Box size={[0.02, h, 0.02]} pos={[-w / 2, h / 2, 0]} color={color} />
          <Box size={[0.02, h, 0.02]} pos={[w / 2, h / 2, 0]} color={color} />
        </>
      );
      break;
    case "bed":
      body = (
        <>
          <Box size={[w, 0.3, d]} pos={[0, 0.15, 0]} color={color} rough={0.7} />
          <Box size={[w - 0.04, 0.2, d - 0.08]} pos={[0, 0.4, 0.02]} color={WHITE} rough={0.95} />
          <Box size={[w, h, 0.08]} pos={[0, h / 2, -d / 2 + 0.04]} color={color} rough={0.7} />
        </>
      );
      break;
    case "sofa":
      body = (
        <>
          <Box size={[w, 0.42, d]} pos={[0, 0.21, 0]} color={color} rough={0.95} />
          <Box size={[w, h - 0.42, 0.2]} pos={[0, 0.42 + (h - 0.42) / 2, -d / 2 + 0.1]} color={color} rough={0.95} />
          <Box size={[0.18, 0.2, d]} pos={[-w / 2 + 0.09, 0.52, 0]} color={color} rough={0.95} />
          <Box size={[0.18, 0.2, d]} pos={[w / 2 - 0.09, 0.52, 0]} color={color} rough={0.95} />
        </>
      );
      break;
    case "table":
    case "chair":
      body = (
        <>
          <Box size={[w, 0.04, d]} pos={[0, shape === "chair" ? 0.46 : h - 0.02, 0]} color={color} rough={0.5} />
          {[-1, 1].flatMap((x) =>
            [-1, 1].map((z) => <Box key={`${x}${z}`} size={[0.04, shape === "chair" ? 0.46 : h - 0.04, 0.04]} pos={[(x * (w - 0.08)) / 2, (shape === "chair" ? 0.46 : h - 0.04) / 2, (z * (d - 0.08)) / 2]} color={DARK} />),
          )}
          {shape === "chair" && <Box size={[w, h - 0.48, 0.03]} pos={[0, 0.48 + (h - 0.48) / 2, -d / 2 + 0.015]} color={color} />}
        </>
      );
      break;
    case "plant":
      body = (
        <>
          <Cyl r={Math.min(w, d) * 0.3} h={h * 0.3} pos={[0, h * 0.15, 0]} color={color} rough={0.8} />
          <mesh position={[0, h * 0.65, 0]} castShadow>
            <sphereGeometry args={[Math.min(w, d) * 0.5, 16, 12]} />
            <Mat color="#4d6b45" rough={0.9} />
          </mesh>
        </>
      );
      break;
    case "rug":
      body = <Box size={[w, 0.01, d]} pos={[0, 0.005, 0]} color={color} rough={1} />;
      break;
    case "lamp-ceiling":
    case "spot":
      body = (
        <mesh position={[0, h / 2, 0]}>
          <cylinderGeometry args={[w / 2, w / 2, h, 32]} />
          <Mat color={WHITE} emissive="#ffe2b8" />
        </mesh>
      );
      break;
    case "lamp-pendant":
      body = (
        <>
          <Cyl r={0.004} h={0.6} pos={[0, h + 0.3, 0]} color={DARK} />
          <mesh position={[0, h / 2, 0]}>
            <sphereGeometry args={[w / 2, 24, 16]} />
            <Mat color={color} emissive="#ffd9a3" />
          </mesh>
        </>
      );
      break;
    case "lamp-wall":
      body = <Box size={[w, h, d]} pos={[0, h / 2, 0]} color={color} rough={0.3} />;
      break;
    case "shelf":
    case "cabinet":
    case "kitchen-base":
    case "kitchen-wall":
    case "box":
    default:
      body = (
        <>
          <Box size={[w, h, d]} pos={[0, h / 2, 0]} color={color} rough={0.55} />
          {shape === "kitchen-base" && <Box size={[w, 0.03, d + 0.02]} pos={[0, h + 0.015, 0.01]} color="#d8d2c8" rough={0.3} />}
          {(shape === "cabinet" || shape === "kitchen-base" || shape === "kitchen-wall") && (
            <Box size={[w * 0.9, 0.012, 0.012]} pos={[0, h * 0.85, d / 2 + 0.006]} color={DARK} metal={0.8} />
          )}
        </>
      );
  }
  return (
    <group>
      {body}
      {selected && (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[w + 0.08, d + 0.08]} />
          <meshBasicMaterial color="#cb241e" transparent opacity={0.25} />
        </mesh>
      )}
    </group>
  );
}
