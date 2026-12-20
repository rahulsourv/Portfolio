"use client";

import { profile } from "@/lib/data";
import { scrollToTarget } from "../SmoothScroll";
import { Glyph, Out } from "./bits";
import Walker from "./Walker";

export default function Hero() {
  const toWork = (e) => {
    e.preventDefault();
    scrollToTarget("#work");
  };
  return (
    <section id="top" aria-label="Introduction" className="scene scene-hero min-h-[max(100svh,600px)]">
      <div aria-hidden className="layer back" />
      <div aria-hidden className="sprite cloud" style={{ top: "13%", animationDelay: "-20s" }} />
      <div aria-hidden className="sprite cloud" style={{ top: "22%", animationDelay: "-85s", animationDuration: "160s" }} />
      <div aria-hidden className="sprite boat" />
      <div aria-hidden className="sprite taxi" />
      <div aria-hidden className="layer front" />

      <div className="wrap pointer-events-none relative flex flex-col items-center pt-[max(6.4rem,14svh)] text-center [&_a]:pointer-events-auto">
        <h1 className="h-pixel text-[length:clamp(4.4rem,min(27vw,14.5svh),9rem)] !leading-[0.75] md:text-[length:min(15vw,25svh,14rem)]">
          Hi, I&apos;m <br className="md:hidden" />
          {profile.firstName}.
        </h1>
        <p className="mt-5 max-w-[34rem] text-balance text-lg font-medium leading-snug md:mt-[2.4svh] md:text-[1.45rem]">
          Full-stack developer in Kolkata. I take web apps from first sketch to production.
        </p>
        <div className="mt-[max(1rem,2.4svh)] flex flex-wrap justify-center gap-3">
          <a href="#work" onClick={toWork} className="key key-taxi">
            See my work <Glyph name="down" />
          </a>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="key">
            Resume <Glyph name="out" />
            <Out />
          </a>
        </div>
      </div>
      <Walker />
    </section>
  );
}
