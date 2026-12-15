import * as THREE from "three";

/*
 * A CRT tube. Shows texture A; a channel change (uMix 0 → 1) bursts into static half way and comes
 * back on texture B. uPower 1 → 0 is the old "switch off": the picture squashes to a bright line,
 * then to a dot, then dark. Content is "cover" fitted and pinned to the top edge, so tall project
 * screenshots show their header. Not tone-mapped, so it glows and catches the bloom pass.
 */
export function createScreenMaterial(screenAspect) {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uA: { value: null },
      uB: { value: null },
      uAspA: { value: 1 },
      uAspB: { value: 1 },
      uScreen: { value: screenAspect },
      uMix: { value: 1 },
      uGlow: { value: 1 },
      uNoise: { value: 0 },
      uPower: { value: 1 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uA;
      uniform sampler2D uB;
      uniform float uAspA;
      uniform float uAspB;
      uniform float uScreen;
      uniform float uMix;
      uniform float uGlow;
      uniform float uNoise;
      uniform float uPower;
      uniform float uTime;
      varying vec2 vUv;

      vec2 cover(vec2 uv, float tex) {
        vec2 s = vec2(1.0);
        if (tex > uScreen) s.x = uScreen / tex; else s.y = tex / uScreen;
        return uv * s + vec2((1.0 - s.x) * 0.5, 1.0 - s.y);
      }

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

      void main() {
        // tube curvature
        vec2 c = vUv - 0.5;
        vec2 uv = 0.5 + c * (1.0 + 0.09 * dot(c, c));

        // switch-off: squash vertically to a line, then horizontally to a dot
        float squashY = clamp(uPower * 2.0, 0.004, 1.0);
        float squashX = clamp(uPower * 2.0 + 0.02, 0.02, 1.0);
        squashX = uPower > 0.5 ? 1.0 : squashX;
        vec2 p = (uv - 0.5) / vec2(squashX, squashY) + 0.5;
        float inside = step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0);

        // channel change: picture A, static, picture B
        float burst = sin(3.14159 * clamp(uMix, 0.0, 1.0));
        float n = max(uNoise, burst);
        float roll = (hash(vec2(floor(p.y * 120.0), floor(uTime * 30.0))) - 0.5) * 0.04 * n;
        vec2 q = vec2(p.x + roll, p.y);
        vec3 a = texture2D(uA, cover(q, uAspA)).rgb;
        vec3 b = texture2D(uB, cover(q, uAspB)).rgb;
        vec3 col = uMix < 0.5 ? a : b;
        float snow = hash(floor(p * vec2(320.0, 240.0)) + fract(uTime * 7.0) * 91.0);
        col = mix(col, vec3(snow * 0.9), clamp(n, 0.0, 1.0) * 0.9);

        // scanlines, shadow mask, darker corners
        col *= 0.82 + 0.18 * sin(p.y * 820.0);
        float m = mod(gl_FragCoord.x, 3.0);
        col *= vec3(m < 1.0 ? 1.08 : 0.94, m >= 1.0 && m < 2.0 ? 1.08 : 0.94, m >= 2.0 ? 1.08 : 0.94);
        col *= 1.0 - dot(c, c) * 1.1;

        // the dying line/dot glows white-hot
        float hot = smoothstep(0.5, 0.0, uPower) * step(0.001, uPower);
        col = mix(col, vec3(1.0, 0.95, 0.85) * 2.2, hot * 0.85);

        col *= inside * uGlow * step(0.001, uPower);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** A plane bulged like the front of a tube, so it sits in the bezel opening of the TV model. */
export function createTubeGeometry(w, h, bulge) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2);
    const y = pos.getY(i) / (h / 2);
    pos.setZ(i, bulge * (1 - 0.5 * x * x) * (1 - 0.5 * y * y) - bulge * 0.25);
  }
  geo.computeVertexNormals();
  return geo;
}
