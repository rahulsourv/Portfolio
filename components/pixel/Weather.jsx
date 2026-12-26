"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Color, DoubleSide, Object3D, PlaneGeometry } from "three";
import gsap from "gsap";

/*
 * Weather for the hero, in React Three Fiber. The camera is orthographic with one unit = one art pixel,
 * and the canvas renders at one real pixel per art pixel, so 3D things land on the same grid as the art.
 * Things fall past `ground` (the grass is the bottom 60 units), rest there a moment, then start again.
 */
const LEAVES = {
  spring: { per: 1500, colors: ["#f283ae", "#ffc3d8", "#d64d8a"], size: 2.6, fall: 13, sway: 9, rest: 3 },
  summer: { per: 4200, colors: ["#fb7432", "#ffa648", "#e14a22"], size: 2.6, fall: 15, sway: 7, rest: 4 },
  autumn: { per: 1300, colors: ["#cb7a22", "#eaa93a", "#f9d674", "#96501a"], size: 3.4, fall: 16, sway: 12, rest: 5 },
};
const FLYERS = {
  spring: { kind: "butterfly", count: 7, colors: ["#ffffff", "#ffc72e", "#8f6ad8"] },
  summer: { kind: "butterfly", count: 4, colors: ["#ffc72e", "#ffffff"] },
  winter: { kind: "bird", count: 9, colors: ["#66758a"] },
};
const rand = (a, b) => a + Math.random() * (b - a);
const GROUND = 58;

/* Shared wind. GSAP blows it up and down; everything in the air reads it. */
function useWind(rainy) {
  const wind = useRef({ v: 0 }).current;
  useEffect(() => {
    let call;
    const gust = () => {
      gsap.to(wind, { v: (rainy ? -1 : 1) * rand(0.4, 1), duration: rand(0.8, 1.6), ease: "power2.out", yoyo: true, repeat: 1, repeatDelay: rand(0.4, 1.4) });
      call = gsap.delayedCall(rand(4, 8), gust);
    };
    call = gsap.delayedCall(1.2, gust);
    return () => {
      call.kill();
      gsap.killTweensOf(wind);
    };
  }, [wind, rainy]);
  return wind;
}

function paint(mesh, colors) {
  const c = new Color();
  for (let i = 0; i < mesh.count; i++) mesh.setColorAt(i, c.set(colors[i % colors.length]));
  mesh.instanceColor.needsUpdate = true;
}

/* Petals and leaves: little squares tumbling in three dimensions. */
function Leaves({ w, h, cfg, wind }) {
  const mesh = useRef(null);
  const count = Math.max(8, Math.round((w * h) / cfg.per));
  const items = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: rand(-w / 2, w / 2), y: rand(-h / 2, h / 2), floor: -h / 2 + rand(5, GROUND - 6), v: rand(0.7, 1.3),
        p: rand(0, 6.28), sx: rand(1.2, 3), sy: rand(0.8, 2.4), rest: 0,
      })),
    [count, w, h]
  );
  const o = useMemo(() => new Object3D(), []);
  useEffect(() => paint(mesh.current, cfg.colors), [cfg, count]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    items.forEach((f, i) => {
      if (f.rest > 0) {
        f.rest -= dt;
        if (wind.v > 0.7) f.x += wind.v * 14 * dt; // a gust drags them over the grass
        if (f.rest <= 0) Object.assign(f, { y: h / 2 + 4, x: rand(-w / 2 - 20, w / 2) });
      } else {
        f.y -= cfg.fall * f.v * dt;
        f.x += (Math.sin(t * f.v + f.p) * cfg.sway + 5 + wind.v * 46) * dt;
        if (f.y <= f.floor) f.rest = cfg.rest * f.v;
      }
      if (f.x > w / 2 + 6) f.x -= w + 12;
      o.position.set(f.x, f.y, 0);
      if (f.rest > 0) o.rotation.set(1, 0, f.p);
      else o.rotation.set(t * f.sx + f.p, t * f.sy, f.p + t * 0.6);
      o.updateMatrix();
      mesh.current.setMatrixAt(i, o.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh key={count} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[cfg.size, cfg.size]} />
      <meshBasicMaterial side={DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

/* Rain in three depths, each drop ending in a small splash. */
function Rain({ w, h, wind }) {
  const drops = useRef(null);
  const splashes = useRef(null);
  const count = Math.round((w * h) / 620);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const z = [0.55, 0.8, 1][i % 3];
        return { x: rand(-w / 2, w / 2), y: rand(-h / 2, h / 2), z, floor: -h / 2 + (1.1 - z) * rand(60, 150), v: rand(250, 310) * z, s: 0, sx: 0, sy: 0 };
      }),
    [count, w, h]
  );
  const o = useMemo(() => new Object3D(), []);
  useEffect(() => paint(drops.current, ["#a9c4d4", "#c8dde6", "#eef7fa"]), [count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const slant = -0.12 + wind.v * 0.22;
    items.forEach((d, i) => {
      d.y -= d.v * dt;
      d.x += d.v * slant * dt;
      if (d.y < d.floor) {
        Object.assign(d, { s: 0.16, sx: d.x, sy: d.floor });
        d.y = h / 2 + rand(4, 40);
        d.x = rand(-w / 2 - 20, w / 2 + 80);
      }
      o.position.set(d.x, d.y, 0);
      o.rotation.set(0, 0, Math.atan(slant));
      o.scale.set(1, 4 + d.z * 6, 1);
      o.updateMatrix();
      drops.current.setMatrixAt(i, o.matrix);
      d.s -= dt;
      o.position.set(Math.round(d.sx), Math.round(d.sy), 0);
      o.rotation.set(0, 0, 0);
      o.scale.set(d.s > 0 ? (d.s > 0.08 ? 2 : 4) : 0, 1, 1);
      o.updateMatrix();
      splashes.current.setMatrixAt(i, o.matrix);
    });
    drops.current.instanceMatrix.needsUpdate = true;
    splashes.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group key={count}>
      <instancedMesh ref={drops} args={[undefined, undefined, count]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial transparent opacity={0.62} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={splashes} args={[undefined, undefined, count]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#e6f3f7" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* Butterflies over the grass, or a V of migrating birds. Each is two hinged wings that really flap. */
function Flyers({ w, h, cfg, wind }) {
  const mesh = useRef(null);
  const bird = cfg.kind === "bird";
  const wing = useMemo(() => {
    const g = new PlaneGeometry(bird ? 6 : 3, bird ? 1.6 : 4);
    g.translate(bird ? 3 : 1.5, 0, 0); // hinge on the body
    return g;
  }, [bird]);
  useEffect(() => () => wing.dispose(), [wing]);
  const items = useMemo(
    () => Array.from({ length: cfg.count }, (_, i) => ({ i, p: rand(0, 6.28), v: rand(0.7, 1.2), x: rand(-w / 2, w / 2), y: rand(14, 74) })),
    [cfg, w]
  );
  const o = useMemo(() => new Object3D(), []);
  useEffect(() => {
    const c = new Color();
    for (let i = 0; i < cfg.count * 2; i++) mesh.current.setColorAt(i, c.set(cfg.colors[(i >> 1) % cfg.colors.length]));
    mesh.current.instanceColor.needsUpdate = true;
  }, [cfg]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    items.forEach((f) => {
      let x, y, flap;
      if (bird) {
        const row = Math.ceil(f.i / 2);
        const span = w + 160;
        x = ((t * 17 + 60) % span) - span / 2 - row * 11;
        y = h * 0.355 + (f.i % 2 ? row : -row) * 2.4 + Math.sin(t * 0.7) * 2; // between the nav and the headline
        flap = Math.sin(t * 7 - row * 0.8) * 0.9;
      } else {
        f.x += (Math.sin(t * 0.6 * f.v + f.p) * 16 + wind.v * 18) * Math.min(delta, 0.05);
        if (Math.abs(f.x) > w / 2 + 8) f.x = -Math.sign(f.x) * (w / 2 + 6);
        x = f.x;
        y = -h / 2 + f.y + Math.sin(t * 2.2 * f.v + f.p) * 7;
        flap = Math.abs(Math.sin(t * 9 * f.v + f.p)) * 1.35;
      }
      for (const side of [0, 1]) {
        o.position.set(x, y, 0);
        // birds beat up and down (seen from the side), butterflies fold towards us
        o.rotation.set(0, bird ? 0 : side ? Math.PI + flap : -flap, bird ? (side ? Math.PI - flap : flap) : 0);
        o.updateMatrix();
        mesh.current.setMatrixAt(f.i * 2 + side, o.matrix);
      }
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[wing, undefined, cfg.count * 2]} frustumCulled={false}>
      <meshBasicMaterial side={DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

const mistVertex = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
// drifting noise, cut into four levels with the same ordered dither the artwork uses
const mistFragment = `
  uniform float time; uniform vec2 size; uniform vec3 tint; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
  void main(){
    vec2 p = floor(vUv * size);
    float n = noise(vec2(p.x / 70.0 - time * 0.09, p.y / 13.0)) * 0.65 + noise(vec2(p.x / 28.0 - time * 0.16, p.y / 6.0 + 9.0)) * 0.35;
    float band = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float d = bayer2(p * 0.5) * 0.25 + bayer2(p);
    float a = floor(n * band * 1.5 * 4.0 + d) / 4.0;
    gl_FragColor = vec4(tint, min(a, 1.0) * 0.5);
    #include <colorspace_fragment>
  }`;

function Mist({ w, h, night }) {
  const mat = useRef(null);
  const uniforms = useMemo(() => ({ time: { value: 0 }, size: { value: [w, 80] }, tint: { value: new Color(night ? "#7f8fb8" : "#fbf8ef") } }), [w, night]);
  useFrame((_, dt) => {
    mat.current.uniforms.time.value += Math.min(dt, 0.05);
  });
  return (
    <mesh position={[0, -h / 2 + 88, 0]}>
      <planeGeometry args={[w, 80]} />
      <shaderMaterial key={`${w}-${night}`} ref={mat} transparent depthWrite={false} uniforms={uniforms} vertexShader={mistVertex} fragmentShader={mistFragment} />
    </mesh>
  );
}

/* Fireflies on warm nights. */
function Fireflies({ w, h }) {
  const mesh = useRef(null);
  const count = Math.round(w / 16);
  const items = useMemo(() => Array.from({ length: count }, () => ({ x: rand(-w / 2, w / 2), y: rand(6, 70), p: rand(0, 6.28), v: rand(0.5, 1.2) })), [count, w]);
  const o = useMemo(() => new Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.forEach((f, i) => {
      o.position.set(Math.round(f.x + Math.sin(t * 0.5 * f.v + f.p) * 14), Math.round(-h / 2 + f.y + Math.sin(t * 0.8 * f.v + f.p * 2) * 7), 0);
      const glow = Math.sin(t * 1.7 * f.v + f.p * 3);
      o.scale.setScalar(glow > 0.45 ? 2 : glow > 0 ? 1 : 0);
      o.updateMatrix();
      mesh.current.setMatrixAt(i, o.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh key={count} ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial color="#e9ff8f" toneMapped={false} />
    </instancedMesh>
  );
}

function Sky({ season, night }) {
  const size = useThree((s) => s.size);
  const zoom = useThree((s) => s.camera.zoom);
  const w = Math.ceil(size.width / zoom);
  const h = Math.ceil(size.height / zoom);
  const wind = useWind(season === "monsoon");
  const leaves = LEAVES[season];
  const flyers = FLYERS[season];
  const warmNight = night && (season === "summer" || season === "spring");
  return (
    <>
      {season === "winter" && <Mist w={w} h={h} night={night} />}
      {season === "monsoon" && <Rain w={w} h={h} wind={wind} />}
      {leaves && <Leaves key={`leaves-${season}`} w={w} h={h} cfg={leaves} wind={wind} />}
      {flyers && !night && <Flyers key={`flyers-${season}`} w={w} h={h} cfg={flyers} wind={wind} />}
      {warmNight && <Fireflies w={w} h={h} />}
    </>
  );
}

/* A soft flash far behind the city now and then. One slow pulse, never a strobe. */
function Lightning() {
  const ref = useRef(null);
  useEffect(() => {
    let call;
    const flash = () => {
      gsap.timeline().to(ref.current, { opacity: 0.32, duration: 0.12 }).to(ref.current, { opacity: 0, duration: 0.9, ease: "power2.out" });
      call = gsap.delayedCall(rand(9, 18), flash);
    };
    call = gsap.delayedCall(rand(4, 7), flash);
    return () => {
      call.kill();
      gsap.killTweensOf(ref.current);
    };
  }, []);
  return <div ref={ref} className="absolute inset-0 bg-gradient-to-b from-white to-transparent to-70% opacity-0" />;
}

export default function Weather({ season, night }) {
  const root = useRef(null);
  const [px, setPx] = useState(0);
  const [awake, setAwake] = useState(true);

  useEffect(() => {
    const probe = root.current.firstChild; // 100 art pixels wide
    const measure = () => setPx(probe.offsetWidth / 100);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(probe);
    const io = new IntersectionObserver(([e]) => setAwake(e.isIntersecting));
    io.observe(root.current);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      <i className="invisible absolute" style={{ width: "calc(var(--px) * 100)" }} />
      {season === "monsoon" && awake && <Lightning />}
      {px > 0 && (
        <Canvas
          key={px}
          flat
          orthographic
          dpr={1 / px}
          camera={{ zoom: px, position: [0, 0, 50] }}
          gl={{ antialias: false, powerPreference: "low-power" }}
          frameloop={awake ? "always" : "never"}
          className="[&_canvas]:[image-rendering:pixelated]"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <Sky season={season} night={night} />
        </Canvas>
      )}
    </div>
  );
}
