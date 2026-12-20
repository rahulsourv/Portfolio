"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToTarget } from "../SmoothScroll";
import Nav from "./Nav";
import Hero from "./Hero";
import Work from "./Work";
import Journey from "./Journey";
import Stack from "./Stack";
import About from "./About";
import Contact from "./Contact";

export default function Home() {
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
      <main id="main">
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
