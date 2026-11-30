"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { STACK, glow } from "@/lib/stack";
import Tagline from "./Tagline";

gsap.registerPlugin(useGSAP);


/*
 * Loading screen. The five stack logos appear here first; when loading finishes and the curtain
 * lifts, each logo flies from its spot on this screen to its exact spot in the hero (measured live,
 * so it works on any screen size), then hands over to the real hero logo.
 */
export default function Preloader({ onReveal, onDone }) {
  const root = useRef(null);
  const flyRef = useRef(null);
  const textRef = useRef(null);
  const [count, setCount] = useState(0);
  // Once finished we render nothing but stay mounted: unmounting would revert this GSAP context,
  // which also resets the hero intro that was kicked off from this timeline's callbacks.
  const [finished, setFinished] = useState(false);

  useGSAP(
    () => {
      document.documentElement.classList.add("is-loading");
      window.scrollTo(0, 0);
      window.__logoFlight = true; // tells the hero not to run its own logo intro

      const flyers = gsap.utils.toArray(flyRef.current.querySelectorAll(".pl-logo"));
      const heroChip = (i) => document.querySelectorAll("#top .hero-chip")[i];

      // Offset + scale that moves a flyer's centre onto its hero logo's centre
      const delta = (el, i) => {
        const target = heroChip(i)?.getBoundingClientRect();
        const from = el.getBoundingClientRect();
        if (!target || !from.width) return { x: 0, y: 0, s: 1 };
        return {
          x: target.left + target.width / 2 - (from.left + from.width / 2),
          y: target.top + target.height / 2 - (from.top + from.height / 2),
          s: target.width / from.width,
        };
      };

      // Hero tagline is desktop-only; where it's hidden (zero size) the loader text just fades in place.
      // Both copies share markup and wrap identically, so mapping top-left onto top-left and scaling
      // by the exact font-size ratio lands every word precisely on its hero counterpart.
      const taglineDelta = () => {
        const heroEl = document.querySelector("#top .hero-tagline");
        const loaderEl = textRef.current.querySelector(".pl-tagline");
        const target = heroEl?.getBoundingClientRect();
        const from = loaderEl.getBoundingClientRect();
        if (!target || !target.width) return null;
        return {
          x: target.left - from.left,
          y: target.top - from.top,
          s: parseFloat(getComputedStyle(heroEl).fontSize) / parseFloat(getComputedStyle(loaderEl).fontSize),
        };
      };

      const counter = { v: 0 };
      const tl = gsap.timeline();

      tl.from(".pl-meta", { yPercent: 100, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 })
        .to(
          counter,
          {
            v: 100,
            duration: 2.4,
            ease: "power3.inOut",
            onUpdate: () => setCount(Math.round(counter.v)),
          },
          0.1
        )
        .to(".pl-bar", { scaleX: 1, duration: 2.4, ease: "power3.inOut" }, 0.1)
        // tagline rises in word by word while loading
        .fromTo(
          textRef.current.querySelectorAll(".pl-w"),
          { yPercent: 115, y: 0 },
          { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.07 },
          0.3
        )
        // logos pop in one by one while loading
        .fromTo(
          flyers,
          { scale: 0, opacity: 0, y: 24 },
          { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: "back.out(2)", stagger: 0.3 },
          0.35
        )
        .to(".pl-fade", { opacity: 0, y: -24, duration: 0.5, ease: "power2.in", stagger: 0.04 }, "+=0.15")
        .addLabel("lift", "-=0.15")
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, "lift")
        // the flight: function values are measured when the tween starts, after layout has settled
        .to(
          flyers,
          {
            x: (i, el) => delta(el, i).x,
            y: (i, el) => delta(el, i).y,
            scale: (i, el) => delta(el, i).s,
            duration: 1.35,
            ease: "expo.inOut",
            stagger: 0.07,
          },
          "lift"
        )
        // tagline shrinks straight onto the hero tagline (same style, smaller size). Where the hero
        // has no tagline (phones) it simply fades out in place.
        .to(
          textRef.current,
          {
            x: () => taglineDelta()?.x ?? 0,
            y: () => taglineDelta()?.y ?? 0,
            scale: () => taglineDelta()?.s ?? 1,
            opacity: () => (taglineDelta() ? 1 : 0),
            duration: 1.35,
            ease: "expo.inOut",
          },
          "lift"
        )
        // the instant it lands, swap to the real hero copy (pixel-identical, so the swap is invisible)
        .call(() => window.dispatchEvent(new Event("tagline-landed")), null, "lift+=1.35")
        .set(textRef.current, { opacity: 0 }, "lift+=1.36")
        .call(
          () => {
            document.documentElement.classList.remove("is-loading");
            window.__lenis?.start();
            onReveal?.();
          },
          null,
          "lift+=0.35"
        )
        // landing: show the real hero logos and fade the flyers out on top of them
        .call(() => window.dispatchEvent(new Event("logos-landed")))
        .to(flyRef.current, { opacity: 0, duration: 0.25 })
        .call(() => {
          window.__logoFlight = false;
          setFinished(true);
          onDone?.();
        });
    },
    { scope: root }
  );

  if (finished) return null;

  return (
    <>
      <div
        ref={root}
        className="fixed inset-0 z-[110] flex flex-col justify-between bg-ink-2 px-5 py-6 md:px-10 md:py-8"
        style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      >
        <div className="pl-fade flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          <span className="overflow-hidden">
            <span className="pl-meta block">Rahul Sourv ©2026</span>
          </span>
          <span className="overflow-hidden">
            <span className="pl-meta block">Portfolio — Kolkata, IN</span>
          </span>
        </div>

        <div className="pl-fade">
          <div className="mb-4 h-px w-full bg-line">
            <div className="pl-bar h-px w-full origin-left scale-x-0 bg-brand" />
          </div>
          <div className="flex items-end justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">Loading experience</span>
            <span className="font-display text-[min(22vw,16vh)] font-bold leading-[0.78] tracking-[-0.05em] tabular-nums md:text-[min(14vw,24vh)]">
              {count}
              <span className="text-brand">%</span>
            </span>
          </div>
        </div>
      </div>

      {/* Flying tagline — the same component as the hero's, just bigger. Outside the clipped curtain
          so it stays visible while the curtain lifts. */}
      {/* Sized by width AND height (min of vw/vh) so its 4 lines always fit between the top labels
          and the loading bar, on wide-but-short laptops too. */}
      <div ref={textRef} className="pointer-events-none fixed left-5 top-[38%] z-[111] md:left-10 lg:top-[14vh]" style={{ transformOrigin: "0 0" }}>
        <Tagline className="pl-tagline block text-[min(9vw,5.5vh)] lg:text-[min(5.2vw,7vh)]" wordClass="pl-w" />
      </div>

      {/* Flying logos — outside the clipped curtain so they stay visible while it lifts */}
      <div
        ref={flyRef}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-[24%] z-[111] flex justify-center gap-6 md:gap-10 lg:inset-x-auto lg:right-10 lg:top-[29vh] lg:-translate-y-1/2"
      >
        {STACK.map(({ Icon, color, label }) => (
          <Icon key={label} className="pl-logo h-[min(12vw,7vh)] w-[min(12vw,7vh)] lg:h-[min(5.5vw,11vh)] lg:w-[min(5.5vw,11vh)]" style={{ color, filter: glow(color) }} />
        ))}
      </div>
    </>
  );
}
