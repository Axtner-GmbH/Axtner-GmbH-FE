"use client";

import { useEffect, useRef, useState } from "react";
import { useIdle, useReducedMotion } from "@/lib/motion/hooks";

const frag = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
varying vec2 vUv;

// Water caustics (iterative domain warp) – original shader.
float caustic(vec2 p, float t) {
  vec2 i = p;
  float c = 1.0;
  float inten = 0.0055;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main() {
  vec2 uv = vUv;
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 m = (uMouse - 0.5) * 0.15;
  vec2 p = mod((uv * aspect + m) * 6.2831, 6.2831) - 250.0;
  float c = caustic(p, uTime * 0.35 + 23.0);
  vec3 water = mix(vec3(0.03, 0.025, 0.02), vec3(0.16, 0.26, 0.30), uv.y * 0.6);
  vec3 col = water + vec3(0.95, 0.93, 0.88) * clamp(c, 0.0, 1.0) * 0.55;
  // vignette + warm bottom fade into ink
  float v = smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0)));
  col *= v;
  gl_FragColor = vec4(col, 1.0);
}`;

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/**
 * Full-bleed caustics shader. Mounted after idle (never blocks LCP), paused when off-screen
 * or tab hidden, DPR capped at 1.5, off for reduced motion. Only uniforms animate.
 */
export function HeroCaustics() {
  const host = useRef<HTMLDivElement>(null);
  const idle = useIdle(1500);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!idle || reduced || !host.current) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import("three");
      if (disposed || !host.current) return;
      const el = host.current;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power" });
      } catch {
        return; // no WebGL → keep the poster image
      }
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
      el.appendChild(renderer.domElement);
      renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
      const scene = new THREE.Scene();
      const camera = new THREE.Camera();
      const uniforms = {
        uTime: { value: 0 },
        uRes: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      };
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms }));
      scene.add(mesh);

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = el;
        renderer.setSize(w, h, false);
        uniforms.uRes.value.set(w, h);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const target = new THREE.Vector2(0.5, 0.5);
      const onMove = (e: PointerEvent) => target.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      window.addEventListener("pointermove", onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);

      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (!visible || document.hidden) return;
        uniforms.uTime.value = clock.getElapsedTime();
        uniforms.uMouse.value.lerp(target, 0.03);
        renderer.render(scene, camera);
      });
      setReady(true);

      cleanup = () => {
        renderer.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        mesh.geometry.dispose();
        (mesh.material as InstanceType<typeof THREE.ShaderMaterial>).dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  }, [idle, reduced]);

  return (
    <div
      ref={host}
      aria-hidden
      className="absolute inset-0 transition-opacity duration-[1600ms] ease-[var(--ease-out)]"
      style={{ opacity: ready ? 0.85 : 0, mixBlendMode: "screen" }}
    />
  );
}
