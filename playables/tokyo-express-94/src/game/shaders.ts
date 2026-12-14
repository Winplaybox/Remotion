import * as THREE from 'three';

/**
 * Generates a subtle 3-band gradient texture (kept for optional stylized accents).
 */
export function createAnimeToonGradient(): THREE.DataTexture {
  const colors = new Uint8Array([
    80, 84, 104, 255,
    175, 180, 200, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function addInkOutline(
  mesh: THREE.Mesh,
  thickness = 1.03,
  color = 0x090b12
): THREE.Mesh {
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  mesh.add(outline);
  return outline;
}

/**
 * Clean Cinematic Post-Processing Shader:
 * - Natural film contrast & subtle vignette (no heavy blueprint CRT lines!)
 * - Dynamic radial speedlines + subtle lens dispersion ONLY during Nitro Boost
 */
export const Anime90sShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uTurbo: { value: 0 },
    uSlowMo: { value: 0 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uTurbo;
    uniform float uSlowMo;
    varying vec2 vUv;

    void main() {
      vec2 center = vUv - 0.5;
      float dist = length(center);

      // Subtle lens dispersion only during high-speed Nitro
      float shift = uTurbo * 0.0038 * dist;
      vec2 dir = dist > 0.0001 ? normalize(center) : vec2(0.0);

      float r = texture2D(tDiffuse, vUv + dir * shift).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - dir * shift).b;
      vec3 col = vec3(r, g, b);

      // Near-miss slow-mo cool cinema tint
      col = mix(col, col * vec3(0.9, 1.04, 1.15), uSlowMo * 0.35);

      // Speedlines only when Turbo is active
      if (uTurbo > 0.04) {
        float angle = atan(center.y, center.x);
        float streak = sin(angle * 44.0 + uTime * 20.0) * 0.5 + 0.5;
        float sharpStreak = smoothstep(0.86, 0.99, streak);
        float edgeMask = smoothstep(0.28, 0.7, dist);
        col += vec3(0.22, 0.78, 1.0) * sharpStreak * edgeMask * uTurbo * 0.4;
      }

      // Soft photographic vignette
      float vig = smoothstep(0.95, 0.32, dist);
      col *= mix(0.76, 1.0, vig);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `
};
