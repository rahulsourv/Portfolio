"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneState } from "@/lib/scene-state";
import Scene from "./Scene";
import Nav from "./Nav";
import Hero from "./Hero";
import ChapterRail from "./ChapterRail";
import About from "./About";
import Work from "./Work";
import Journey from "./Journey";
import Toolkit from "./Toolkit";
import Contact from "./Contact";
import { scrollToTarget } from "./SmoothScroll";

export default function Home() {
  // No loading gate: the page is readable at once and the 3D fades up behind it (see Scene).
  // `ready` only flips after hydration so the entrance animations run on the client.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 300);
    // Arriving via /#work etc. from another page. Read the hash inside the timeout:
    // on client-side navigation the URL is updated after this effect runs.
    const jump = setTimeout(() => {
      const hash = window.location.hash;
      if (hash.length > 1 && document.querySelector(hash)) scrollToTarget(hash, { immediate: true });
    }, 450);
    // fonts change line breaks, and so the pinned sections' start positions
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      clearTimeout(refresh);
      clearTimeout(jump);
    };
  }, []);

  // leaving the page: the editor goes back on screen for next time
  useEffect(() => () => void (sceneState.project = -1), []);

  return (
    <>
      <Scene />
      <Nav ready={ready} />
      <ChapterRail ready={ready} />
      <main id="main" className="relative z-10">
        <Hero ready={ready} />
        <About />
        <Work />
        <Journey />
        <Toolkit />
        <Contact />
      </main>
    </>
  );
}
