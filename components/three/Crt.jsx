"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { projects } from "@/lib/data";
import { sceneState } from "@/lib/scene-state";
import { createEditorTexture, createChannelTexture } from "./editorTexture";
import { createScreenMaterial, createTubeGeometry } from "./ScreenMaterial";
import { createTeletext } from "./teletext";
import { usePick } from "./pick";

// Poly Haven "Television 01" and "Television 02" (CC0). Real-world metres; the scene works at 3×.
export const TV_URL = "/3d/Television_01/Television_01.gltf";
export const TV_SMALL_URL = "/3d/television_02/television_02.gltf";
export const SCALE = 3;

// Project covers go through the Next image optimiser: ~1200px WebP instead of 2880px JPEGs.
export const screenshotUrl = (src) => `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;
export const SCREENSHOTS = projects.map((p) => screenshotUrl(p.image));

// Tube openings in each model's own space (measured from the bezel geometry).
const TUBE = { w: 0.372, h: 0.272, x: -0.055, y: 0.255, z: 0.165, bulge: 0.04 };
const TUBE_SMALL = { w: 0.27, h: 0.215, x: 0, y: 0.255, z: 0.107, bulge: 0.03 };

// Where each section starts on the Theatre timeline, and what the small TV calls it.
const CHANNELS = [
  [0, "Intro"],
  [2, "About"],
  [4, "Work"],
  [7, "Journey"],
  [8.3, "Stack"],
  [9.6, "Contact"],
];

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function useModel(url, tube) {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const model = scene.clone(true);
    model.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const material = createScreenMaterial(tube.w / tube.h);
    const screen = new THREE.Mesh(createTubeGeometry(tube.w, tube.h, tube.bulge), material);
    screen.position.set(tube.x, tube.y, tube.z);
    model.add(screen);
    return { model, material };
  }, [scene, tube]);
}

export default function Crt({ objects, sheet }) {
  const big = useModel(TV_URL, TUBE);
  const small = useModel(TV_SMALL_URL, TUBE_SMALL);
  const glowLight = useRef(null);

  const shots = useTexture(SCREENSHOTS, (list) =>
    (Array.isArray(list) ? list : [list]).forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
    })
  );
  const term = useMemo(() => createEditorTexture(), []);
  const osd = useMemo(() => createChannelTexture(), []);
  const text = useMemo(() => createTeletext(), []);
  const pickSmall = usePick("tvSmall", small.model);

  useMemo(() => {
    const u = big.material.uniforms;
    u.uA.value = u.uB.value = term.texture;
    u.uAspA.value = u.uAspB.value = term.aspect;
    const s = small.material.uniforms;
    s.uA.value = s.uB.value = osd.texture;
    s.uAspA.value = s.uAspB.value = osd.aspect;
  }, [big, small, term, osd]);

  const shown = useRef("term");
  const channel = useRef(-1);
  const typingStart = useRef(null);
  const smallMix = useRef(1);

  useFrame((state, dt) => {
    const now = state.clock.elapsedTime;
    const v = objects.tv.value;
    const intro = easeOut(sceneState.intro);

    // the terminal starts typing once the set has warmed up
    if (typingStart.current === null && sceneState.intro > 0.45) typingStart.current = now;
    term.update(typingStart.current, now);

    // big TV: a teletext page (journey, stack), a project screenshot (work) or the terminal
    const u = big.material.uniforms;
    const want = sceneState.screen ?? (sceneState.project >= 0 ? `p:${sceneState.project}` : "term");
    if (want !== shown.current && u.uMix.value >= 1) {
      let tex = term.texture;
      let aspect = term.aspect;
      if (want.startsWith("p:")) {
        tex = shots[Number(want.slice(2))];
        aspect = tex.image.width / tex.image.height;
      } else if (want !== "term") {
        tex = text.render(want);
        aspect = text.aspect;
      }
      u.uA.value = u.uB.value;
      u.uAspA.value = u.uAspB.value;
      u.uB.value = tex;
      u.uAspB.value = aspect;
      u.uMix.value = 0;
      shown.current = want;
    }
    u.uMix.value = Math.min(1, u.uMix.value + dt / 0.55);

    // small TV: follows the section ("channel") the timeline is in
    const t = sheet.sequence.position;
    let ch = 0;
    CHANNELS.forEach(([start], i) => {
      if (t >= start - 0.6) ch = i;
    });
    if (ch !== channel.current) {
      channel.current = ch;
      osd.draw(ch, CHANNELS[ch][1]);
      smallMix.current = 0.5; // a short burst of static
    }
    smallMix.current = Math.min(1, smallMix.current + dt / 0.45);
    const s = small.material.uniforms;
    s.uMix.value = smallMix.current;

    // power comes up with the intro; the timeline can switch the set off again
    const power = Math.min(v.power, 0.02 + 0.98 * intro);
    for (const [m, glow] of [[u, v.glow], [s, v.glow * 0.8]]) {
      m.uTime.value = now;
      m.uPower.value = power;
      m.uNoise.value = v.noise + (1 - intro) * 0.6;
      m.uGlow.value = glow;
    }
    glowLight.current.intensity = v.glow * 2.6 * THREE.MathUtils.smoothstep(power, 0.3, 1);
  });

  return (
    <>
      <group scale={SCALE}>
        <primitive object={big.model} />
        <group position={[-0.02, 0.457, 0.01]} rotation={[0, 0.12, 0]} {...pickSmall}>
          <primitive object={small.model} />
        </group>
      </group>
      {/* the tube lights whatever is in front of it */}
      <pointLight ref={glowLight} position={[-0.16, 0.8, 1.25]} color="#ffb46a" distance={5} decay={2} />
    </>
  );
}

useGLTF.preload(TV_URL);
useGLTF.preload(TV_SMALL_URL);
