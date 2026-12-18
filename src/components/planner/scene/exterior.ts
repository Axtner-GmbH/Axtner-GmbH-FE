import * as THREE from "three";

/**
 * The view out of the window: a garden panorama looked up by viewing direction, so it shifts correctly behind the
 * frame when the camera moves. Panorama: Poly Haven (CC0), see docs/ASSETS-CC0.md.
 */
let texture: THREE.Texture | null = null;
const cache = new Map<boolean, THREE.ShaderMaterial>();
let onLoad: (() => void) | null = null;
export const onExteriorReady = (fn: (() => void) | null) => void (onLoad = fn);

export function exteriorMaterial(evening: boolean) {
  const hit = cache.get(evening);
  if (hit) return hit;
  if (!texture) {
    texture = new THREE.TextureLoader().load("/textures/garten.webp", () => onLoad?.());
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: texture }, tint: { value: evening ? new THREE.Color(0.025, 0.04, 0.085) : new THREE.Color(1.75, 1.75, 1.8) } },
    vertexShader: `varying vec3 vWorld; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vWorld = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `
      uniform sampler2D map; uniform vec3 tint; varying vec3 vWorld;
      void main() {
        vec3 d = normalize(vWorld - cameraPosition);
        vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.42, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        vec3 c = texture2D(map, uv).rgb;
        gl_FragColor = vec4(mix(c, vec3(dot(c, vec3(0.3, 0.6, 0.1))), 0.25) * tint, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide,
  });
  cache.set(evening, m);
  return m;
}
