/**
 * 3D preview for the Frappe Desk product form. It renders the website's own ProductViewer (same procedural models,
 * same GLB handling), so editors see exactly what the catalogue and the planner show.
 * Built by backend/tools/build-viewer3d.mjs into axtner_web/public/js/axtner_viewer3d.js:
 *   window.axtner3d.mount(element, { shape, width, depth, height, color, glb }) → { update(props), unmount() }
 */
import { createRoot } from "react-dom/client";
import ProductViewer from "@/components/products/ProductViewer";
import type { PrimitiveShape } from "@/lib/data/types";

type Props = { shape: PrimitiveShape; width: number; depth: number; height: number; color: string; glb?: string };

function mount(el: HTMLElement, props: Props) {
  const root = createRoot(el);
  const render = (p: Props) => root.render(<ProductViewer key={p.glb ?? p.shape} {...p} />);
  render(props);
  return { update: render, unmount: () => root.unmount() };
}

(window as unknown as { axtner3d: unknown }).axtner3d = { mount };
