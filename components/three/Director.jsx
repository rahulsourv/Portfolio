"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useFrame, useThree } from "@react-three/fiber";
import { sceneState } from "@/lib/scene-state";
import { SEQUENCE_LENGTH } from "./theatre";

// the keyframes are framed for a 16:10 desktop viewport
const REF_ASPECT = 1.6;

/*
 * Maps page scroll onto the Theatre sequence, then moves the camera to what the sequence says.
 *
 * Every section with data-scene="a,b" contributes two anchors: its top reaching the top of the
 * viewport → time a, its bottom reaching the bottom of the viewport → time b. Between anchors the
 * time is interpolated linearly, so gaps between sections become smooth camera moves.
 */
function scrollTime() {
  const y = window.scrollY;
  const vh = window.innerHeight;
  const anchors = [];
  document.querySelectorAll("[data-scene]").forEach((el) => {
    const [a, b] = el.dataset.scene.split(",").map(Number);
    const r = el.getBoundingClientRect();
    const top = r.top + y;
    anchors.push([top, a], [top + Math.max(0, r.height - vh), b ?? a]);
  });
  if (!anchors.length) return 0;
  anchors.sort((p, q) => p[0] - q[0]);
  if (y <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [y1, t1] = anchors[i];
    const [y0, t0] = anchors[i - 1];
    if (y <= y1) return y1 === y0 ? t1 : t0 + ((y - y0) / (y1 - y0)) * (t1 - t0);
  }
  return anchors[anchors.length - 1][1];
}

export default function Director({ theatre, reduced }) {
  const { camera, scene, size } = useThree();
  const time = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const smoothPointer = useMemo(() => new THREE.Vector2(), []);

  // pointer parallax source
  useEffect(() => {
    const onMove = (e) => {
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // intro: plays once the preloader has lifted
  useEffect(() => {
    let tween;
    const start = () => {
      if (sceneState.intro >= 1) return;
      tween = gsap.to(sceneState, { intro: 1, duration: reduced ? 0.01 : 2.6, ease: "power2.inOut", delay: 0.15 });
    };
    if (sceneState.ready) start();
    window.addEventListener("scene-ready", start);
    return () => {
      window.removeEventListener("scene-ready", start);
      tween?.kill();
    };
  }, [reduced]);

  useFrame((state, dt) => {
    const { sheet, objects, studio } = theatre;

    // scroll → sequence (Studio owns the playhead while it is open)
    if (!studio) {
      const target = THREE.MathUtils.clamp(scrollTime(), 0, SEQUENCE_LENGTH);
      time.current = reduced ? target : THREE.MathUtils.damp(time.current, target, 4.5, dt);
      sheet.sequence.position = time.current;
    }

    const cam = objects.camera.value;
    const aspect = size.width / size.height;
    const narrow = aspect < REF_ASPECT;
    const intro = sceneState.intro;

    look.set(cam.target.x, cam.target.y, cam.target.z);
    pos.set(cam.position.x, cam.position.y, cam.position.z);
    let fov = cam.fov;
    let shift = 0; // portrait lens shift, as a fraction of the screen height
    if (narrow) {
      // Narrower than a laptop screen: keep the *horizontal* field of view the keyframes were
      // authored for, so the desk keeps the same width on screen instead of overflowing it.
      const zoom = aspect < 1 ? cam.portrait.zoom : 1;
      fov = THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * (REF_ASPECT / aspect)) / zoom));
      fov = Math.min(fov, 95);
      if (aspect < 1) {
        // portrait: centre the subject and lift it into the top half, above the copy. The lift is a
        // lens shift (the frame slides, the camera stays put): lowering the camera instead looked
        // up at the sets from near the floor.
        look.x *= 0.1;
        pos.x *= 0.6;
        shift = cam.portrait.lift / 2;
      }
    }
    // intro: start further out and higher, settle in
    const away = Math.pow(1 - intro, 3);
    pos.sub(look).multiplyScalar(1 + away * 0.9).add(look);
    pos.y += away * 1.4;

    // pointer parallax
    if (!reduced) {
      smoothPointer.x = THREE.MathUtils.damp(smoothPointer.x, sceneState.pointer.x, 2.5, dt);
      smoothPointer.y = THREE.MathUtils.damp(smoothPointer.y, sceneState.pointer.y, 2.5, dt);
      pos.x += smoothPointer.x * 0.35;
      pos.y -= smoothPointer.y * 0.2;
    }

    camera.position.copy(pos);
    camera.lookAt(look);
    const offsetY = Math.round(shift * size.height);
    const viewChanged = shift > 0 ? camera.view?.offsetY !== offsetY || camera.view?.fullHeight !== size.height || camera.view?.fullWidth !== size.width : camera.view?.enabled;
    if (viewChanged) {
      if (shift > 0) camera.setViewOffset(size.width, size.height, 0, offsetY, size.width, size.height);
      else camera.clearViewOffset();
    }
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }

    scene.environmentIntensity = objects.lights.value.env;
  });

  return null;
}
