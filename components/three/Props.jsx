"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { SCALE } from "./Crt";
import { usePick } from "./pick";

// Poly Haven models (CC0), all at the same real-world scale as the TVs.
const PROPS = {
  console: "/3d/gaming_console/gaming_console.gltf",
  cassette: "/3d/cassette_player/cassette_player.gltf",
  board: "/3d/circuit_board/circuit_board.gltf",
  meter: "/3d/retro_multimeter/retro_multimeter.gltf",
  boombox: "/3d/boombox/boombox.gltf",
};

// where each one sits on the floor around the TVs: [x, z, rotation y]
const LAYOUT = {
  boombox: [2.45, -0.55, -0.5],
  meter: [-1.45, 0.25, 0.45],
  cassette: [-0.95, 1.45, 0.7],
  board: [0.15, 1.55, -0.18],
  console: [1.35, 1.15, -0.32],
};

function Prop({ name, url, place, onModel }) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => {
    const m = scene.clone(true);
    m.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    onModel?.(m);
    return m;
  }, [scene, onModel]);
  const pick = usePick(name, model);
  const [x, z, ry] = place;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]} scale={SCALE} {...pick}>
      <primitive object={model} />
    </group>
  );
}

/** Everything on the floor around the TVs; the multimeter's needle twitches with the music. */
export function Bench({ still = false }) {
  const needle = useRef(null);
  const findNeedle = useMemo(
    () => (m) => {
      needle.current = m.getObjectByName("retro_multimeter_needle_LOD0") ?? null;
    },
    []
  );

  useFrame((state) => {
    if (!needle.current || still) return;
    const t = state.clock.elapsedTime;
    needle.current.rotation.z = Math.sin(t * 2.1) * 0.25 + Math.sin(t * 7.3) * 0.06;
  });

  return (
    <>
      {Object.entries(PROPS).map(([k, url]) => (
        <Prop key={k} name={k} url={url} place={LAYOUT[k]} onModel={k === "meter" ? findNeedle : undefined} />
      ))}
    </>
  );
}

/** A warm key light from the front left, plus a cool rim from behind to cut the shapes out. */
export function Lights({ objects }) {
  const key = useRef(null);
  const rim = useRef(null);
  const target = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    key.current.target = target;
    rim.current.target = target;
  }, [target]);

  useFrame(() => {
    const l = objects.lights.value;
    key.current.intensity = l.key;
    rim.current.intensity = l.rim;
  });

  return (
    <>
      <primitive object={target} position={[0, 0.7, 0.4]} />
      <spotLight
        ref={key}
        position={[-3.4, 5.6, 4.2]}
        angle={0.55}
        penumbra={0.85}
        distance={16}
        decay={2}
        color="#ffd6a8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <spotLight ref={rim} position={[2.8, 3.6, -4.5]} angle={0.7} penumbra={1} distance={14} decay={2} color="#8fc4d8" />
    </>
  );
}

Object.values(PROPS).forEach((u) => useGLTF.preload(u));
