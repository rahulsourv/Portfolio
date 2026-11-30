"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const words = ["Design", "Code", "Motion", "Ship"];

export default function Preloader({ onReveal, onDone }) {
  const root = useRef(null);
  const [count, setCount] = useState(0);

  useGSAP(
    () => {
      document.documentElement.classList.add("is-loading");
      window.scrollTo(0, 0);
      const counter = { v: 0 };
      const tl = gsap.timeline();

      tl.from(".pl-meta", { yPercent: 100, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.08 })
        .to(
          counter,
          {
            v: 100,
            duration: 2.2,
            ease: "power3.inOut",
            onUpdate: () => setCount(Math.round(counter.v)),
          },
          0.1
        )
        .to(".pl-bar", { scaleX: 1, duration: 2.2, ease: "power3.inOut" }, 0.1)
        .to(".pl-words", { yPercent: -75, duration: 2.0, ease: "power3.inOut" }, 0.2)
        .to(".pl-fade", { opacity: 0, y: -24, duration: 0.5, ease: "power2.in", stagger: 0.04 }, "+=0.1")
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, "-=0.15")
        .call(() => {
          document.documentElement.classList.remove("is-loading");
          window.__lenis?.start();
          onReveal?.();
        }, null, "-=0.75")
        .call(() => onDone?.());
    },
    { scope: root }
  );

  return (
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

      <div className="pl-fade flex items-center gap-4 font-display text-4xl font-semibold tracking-tight md:text-6xl">
        <span className="text-muted">We</span>
        <span className="relative h-[1.1em] overflow-hidden">
          <span className="pl-words flex flex-col">
            {words.map((w) => (
              <span key={w} className="block h-[1.1em] leading-[1.1em]">
                {w}
                <span className="text-brand">.</span>
              </span>
            ))}
          </span>
        </span>
      </div>

      <div className="pl-fade">
        <div className="mb-4 h-px w-full bg-line">
          <div className="pl-bar h-px w-full origin-left scale-x-0 bg-brand" />
        </div>
        <div className="flex items-end justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">Loading experience</span>
          <span className="font-display text-[22vw] font-bold leading-[0.78] tracking-[-0.05em] tabular-nums md:text-[14vw]">
            {count}
            <span className="text-brand">%</span>
          </span>
        </div>
      </div>
    </div>
  );
}
