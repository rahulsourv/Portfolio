"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { introPlayed, markIntroPlayed } from "@/lib/intro";
import Preloader from "./Preloader";
import Nav from "./Nav";
import Hero from "./Hero";
import Marquee from "./Marquee";
import About from "./About";
import Work from "./Work";
import Journey from "./Journey";
import Toolkit from "./Toolkit";
import Contact from "./Contact";
import { scrollToTarget } from "./SmoothScroll";

export default function Home() {
  // Preloader only on the first page view of a visit, not when returning from a project page.
  const [ready, setReady] = useState(() => introPlayed());
  // Decided once per mount; the preloader hides itself when done but stays mounted (see Preloader).
  const [showLoader] = useState(() => !introPlayed());

  useEffect(() => {
    if (!ready) return;
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 300);
    // Arriving via /#work etc. from another page. Read the hash inside the timeout:
    // on client-side navigation the URL is updated after this effect runs.
    const jump = setTimeout(() => {
      const hash = window.location.hash;
      if (hash.length > 1 && document.querySelector(hash)) scrollToTarget(hash, { immediate: true });
    }, 450);
    return () => {
      clearTimeout(refresh);
      clearTimeout(jump);
    };
  }, [ready]);

  return (
    <>
      {showLoader && (
        <Preloader
          onReveal={() => {
            markIntroPlayed();
            setReady(true);
          }}
        />
      )}
      <Nav ready={ready} />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <About />
        <Work />
        <Journey />
        <Toolkit />
        <Contact />
      </main>
    </>
  );
}
