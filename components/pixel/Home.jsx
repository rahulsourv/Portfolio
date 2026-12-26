"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToTarget } from "../SmoothScroll";
import { useSectionMotion } from "./useSectionMotion";
import Nav from "./Nav";
import Hero from "./Hero";
import Work from "./Work";
import Journey from "./Journey";
import Stack from "./Stack";
import About from "./About";
import Contact from "./Contact";

export default function Home() {
  const main = useRef(null);
  useSectionMotion(main);

  useEffect(() => {
    // Arriving via /#work from another page. On client-side navigation the URL is updated after
    // this effect runs, so read the hash a moment later.
    const jump = setTimeout(() => {
      const { hash } = window.location;
      if (hash.length > 1 && document.querySelector(hash)) scrollToTarget(hash, { immediate: true });
    }, 250);
    // the pixel font changes line breaks, and so where the tram line starts
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => clearTimeout(jump);
  }, []);

  return (
    <>
      <Nav />
      <main id="main" ref={main} className="overflow-x-clip">
        <Hero />
        <Work />
        <Journey />
        <Stack />
        <About />
        <Contact />
      </main>
    </>
  );
}
