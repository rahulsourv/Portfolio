"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { profile, projects } from "@/lib/data";
import { reducedMotion } from "@/lib/motion";
import { ArrowUpRight } from "./ui";
import { SceneStatus } from "./Scene";
import { scrollToTarget } from "./SmoothScroll";

gsap.registerPlugin(useGSAP);

/*
 * Intro: a short brief of who this is. Readable the moment the page arrives; the TVs warm up on
 * the right (3D) behind it. One entrance: the name rises through its mask, then the rest settles.
 * Start states live in globals.css (html.js #top …) so nothing flashes before hydration.
 */
export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "expo.out" }, delay: 0.15 })
        .to(".hero-line", { y: 0, yPercent: 0, duration: 1.1, stagger: 0.08 })
        .to("[data-enter]", { opacity: 1, y: 0, duration: 0.8, stagger: 0.06 }, 0.3);
    },
    { scope: root }
  );

  const facts = [
    [String(projects.length), "projects live on the web"],
    ["150+", "LeetCode problems solved"],
    ["2027", "B.Tech IT, RCCIIT"],
    ["Open", "to internships, jobs and freelance"],
  ];

  return (
    <section
      id="top"
      ref={root}
      data-scene="0,0"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-6 pt-28 md:justify-center md:px-10 md:pb-8 md:pr-24"
    >
      <div className="absolute right-5 top-24 md:right-24 md:top-28">
        <SceneStatus />
      </div>

      <div className="max-w-[min(640px,46vw)] max-md:max-w-none">
        <h1 className="wide font-display text-[14vw] font-extrabold uppercase leading-[0.86] tracking-[-0.04em] md:text-[clamp(3.6rem,6.6vw,7.2rem)]">
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block">{profile.firstName}</span>
          </span>
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block">
              {profile.lastName}
              <span aria-hidden className="cursor-block ml-[0.06em] inline-block h-[0.72em] w-[0.42em] translate-y-[0.02em] bg-brand" />
            </span>
          </span>
        </h1>

        <p data-enter className="mt-6 max-w-[32rem] text-[1.05rem] leading-relaxed text-bone/80 md:text-lg">
          Full-stack developer in Kolkata. I take web apps from first sketch to production: React and
          Next.js up front, Node, Express and MongoDB behind. My latest is live for a client&apos;s protein
          brand, with a QR check on every tub.
        </p>

        <div data-enter className="mt-8 flex flex-wrap items-center gap-3">
          <button onClick={() => scrollToTarget("#work")} className="btn max-sm:flex-1">
            See my work
          </button>
          <a href={profile.resume} target="_blank" rel="noreferrer" data-cursor="Open" className="btn-ghost max-sm:flex-1">
            Resume <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      {/* hard facts, pinned to the bottom edge of the first screen */}
      <dl data-enter className="mt-10 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 md:absolute md:inset-x-10 md:bottom-8 md:mr-14 md:mt-0 md:grid-cols-4">
        {facts.map(([v, l]) => (
          <div key={l} className="flex flex-col-reverse">
            <dt className="hud mt-1">{l}</dt>
            <dd className="font-display text-xl font-semibold tabular-nums tracking-tight md:text-2xl">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
