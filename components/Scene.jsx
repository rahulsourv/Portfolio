"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useProgress } from "@react-three/drei";
import { sceneState } from "@/lib/scene-state";

// three.js only ever runs in the browser
const Experience = dynamic(() => import("./three/Experience"), { ssr: false });

const MAX_WAIT = 12000; // ms: start the intro even if an asset is still trickling in

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Tell the page (and the 3D intro) the bench is ready. Safe to call twice. */
function markReady() {
  if (sceneState.ready) return;
  sceneState.ready = true;
  window.dispatchEvent(new Event("scene-ready"));
}

/**
 * Fixed, full-screen WebGL layer behind the page. The page never waits for it: the hero is
 * readable at once, and the scene fades up (the TVs warm up) once its assets are in.
 * Without WebGL the page simply has no 3D.
 */
export default function Scene() {
  const [ok, setOk] = useState(false);
  const [shown, setShown] = useState(() => sceneState.ready);
  const { progress, active, total } = useProgress();

  useEffect(() => {
    const supported = hasWebGL();
    setOk(supported);
    if (!supported) window.dispatchEvent(new Event("scene-unavailable"));
    const t = setTimeout(() => {
      markReady();
      setShown(true);
    }, MAX_WAIT);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (total > 0 && !active && progress >= 100) {
      markReady();
      setShown(true);
    }
  }, [progress, active, total]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-[1200ms] ease-out motion-reduce:transition-none ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      {ok && <Experience />}
    </div>
  );
}

/** "Warming up" readout for the hero while the 3D loads: real progress, hides when done. */
export function SceneStatus() {
  const { progress, active, total } = useProgress();
  const [done, setDone] = useState(() => sceneState.ready);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (sceneState.ready) return setDone(true);
    const on = () => setDone(true);
    const off = () => setGone(true);
    window.addEventListener("scene-ready", on);
    window.addEventListener("scene-unavailable", off);
    return () => {
      window.removeEventListener("scene-ready", on);
      window.removeEventListener("scene-unavailable", off);
    };
  }, []);

  if (gone) return null;
  const pct = total > 0 ? Math.round(progress) : 0;
  return (
    <p
      role="status"
      className={`data transition-opacity duration-700 ${done ? "opacity-0" : "opacity-100"}`}
    >
      {done ? "Bench ready" : `Warming up the bench ${String(pct).padStart(3, " ")}%`}
    </p>
  );
}
