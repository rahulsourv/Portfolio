"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, MeshReflectorMaterial, Sparkles, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useTheme } from "@/lib/theme";
import { initTheatre } from "./theatre";
import Director from "./Director";
import Crt from "./Crt";
import { Bench, Lights } from "./Props";

// Poly Haven "Studio Small 09" (CC0): image-based lighting and reflections only, never shown.
const HDRI = "/3d/hdri/studio_small_09_1k.hdr";

const PALETTE = {
  // the floor mirror is strong on dark (moody reflections) and faint on light (a bright floor
  // reflecting a bright room just blows out); bloom only runs on dark
  dark: { bg: "#0d0b09", floor: "#17130f", mirror: 3, metal: 0.25, bloom: 0.7, vignette: 0.7, fogNear: 8, fogFar: 20, dust: "#ffcf9a" },
  light: { bg: "#ece6da", floor: "#fbf6ec", mirror: 0.4, metal: 0.05, bloom: 0.15, vignette: 0.2, fogNear: 7, fogFar: 17, dust: "#8a6a44" },
};

function Floor({ colour, mirror, metal, small, lite }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.012} receiveShadow>
      <planeGeometry args={[60, 60]} />
      {lite ? (
        // the mirror renders the whole scene a second time; a plain floor is the biggest saving
        <meshStandardMaterial color={colour} roughness={0.85} metalness={metal} />
      ) : (
      <MeshReflectorMaterial
        color={colour}
        blur={[400, 120]}
        resolution={small ? 256 : 512}
        mixBlur={1}
        mixStrength={mirror}
        mixContrast={1}
        roughness={0.9}
        metalness={metal}
        depthScale={1.1}
        minDepthThreshold={0.35}
        maxDepthThreshold={1.3}
      />
      )}
    </mesh>
  );
}

export default function Experience() {
  const theme = useTheme();
  const p = PALETTE[theme === "light" ? "light" : "dark"];
  const [theatre, setTheatre] = useState(null);
  const [env, setEnv] = useState({ small: false, reduced: false });
  // "lite" drops the floor mirror and bloom; set up front for phones and weak devices, and
  // later by the frame-rate monitor if a device that looked capable cannot hold its frames
  const [lite, setLite] = useState(true);
  const [dpr, setDpr] = useState(1);

  useEffect(() => {
    initTheatre().then(setTheatre);
    const small = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 8;
    const saveData = navigator.connection?.saveData === true;
    const weak = small || cores <= 4 || memory <= 4 || saveData;
    setEnv({ small, reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    setLite(weak);
    setDpr(weak ? [1, 1.25] : [1, 1.75]);
  }, []);

  const degrade = () => {
    setLite(true);
    setDpr(1);
  };

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: [0, 3, 10], fov: 34, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
      // pointer events come from the whole page, so the bench can be clicked through the content layer
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <color attach="background" args={[p.bg]} />
      <fog attach="fog" args={[p.bg, p.fogNear, p.fogFar]} />
      {/* samples real frame rates; if they sag, step down once and stay there (no flip-flopping) */}
      <PerformanceMonitor onDecline={degrade} onFallback={degrade} flipflops={2} />

      <Suspense fallback={null}>
        <Environment files={HDRI} environmentIntensity={0.5} />
        {theatre && (
          <>
            <Director theatre={theatre} reduced={env.reduced} />
            <Crt objects={theatre.objects} sheet={theatre.sheet} />
            <Bench still={env.reduced} />
            <Lights objects={theatre.objects} />
          </>
        )}
        <Floor colour={p.floor} mirror={p.mirror} metal={p.metal} small={env.small} lite={lite} />
        <Sparkles count={lite ? 24 : 60} scale={[8, 3.5, 6]} position={[0, 1.6, 0.5]} size={1.6} speed={env.reduced ? 0 : 0.15} opacity={0.35} color={p.dust} />
      </Suspense>

      {!lite && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={p.bloom} luminanceThreshold={0.7} luminanceSmoothing={0.2} />
          <Vignette offset={0.25} darkness={p.vignette} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
