"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { STACK, glow } from "@/lib/stack";
import { profile } from "@/lib/data";
import { Magnetic, ArrowUpRight } from "./ui";
import { scrollToTarget } from "./SmoothScroll";
import GradientASCII from "./GradientASCII";
import Tagline from "./Tagline";
import { useTheme } from "@/lib/theme";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ease = [0.16, 1, 0.3, 1];
// The component's own palette — the site theme (globals.css) is derived from these.
const ASCII_COLORS = ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"];

// Desktop cluster positions (inside the box to the right of RAHUL)
const CLUSTER = [
  "md:left-[2%] md:top-[0%]",
  "md:left-[58%] md:top-[6%]",
  "md:left-[26%] md:top-[38%]",
  "md:left-[70%] md:top-[50%]",
  "md:left-[8%] md:top-[76%]",
];

function Orb({ orb, i, sx, sy }) {
  const x = useTransform(sx, (v) => v * 18);
  const y = useTransform(sy, (v) => v * 12);
  const { Icon } = orb;
  return (
    // outer: pointer parallax · inner: intro (GSAP) + idle bob (delay steps along the band → travelling wave)
    <motion.div style={{ x, y }}>
      <div className="hero-chip-inner">
        <div style={{ animation: `bob 4.5s ease-in-out ${i * 0.3}s infinite` }} role="img" aria-label={orb.label}>
          {/* hover: pops up, tilts and glows brighter */}
          <Icon
            aria-hidden
            className="pointer-events-auto h-8 w-8 transition-[transform,filter] duration-500 ease-expo hover:-translate-y-1.5 hover:-rotate-12 hover:scale-125 hover:brightness-125 md:h-14 md:w-14"
            style={{ color: orb.color, filter: glow(orb.color) }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function Split({ text, className }) {
  return (
    <span className={`inline-block whitespace-nowrap ${className ?? ""}`} aria-label={text}>
      {text.split("").map((c, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom" aria-hidden>
          <span className="hero-char inline-block will-change-transform">{c}</span>
        </span>
      ))}
    </span>
  );
}

export default function Hero({ ready }) {
  const root = useRef(null);
  const theme = useTheme();

  // Pointer-driven parallax (framer)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });

  const onMove = (e) => {
    const r = root.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  // Scroll parallax (gsap) + initial hidden state
  useGSAP(
    () => {
      gsap.set(".hero-char", { yPercent: 115 });
      gsap.set(".hero-fade", { opacity: 0, y: 30 });
      gsap.set(".hero-line", { scaleX: 0 });
      gsap.set(".hero-chip-inner", { scale: 0, opacity: 0 });
      // opacity only (no offset): the preloader measures this element's exact box to land on it
      gsap.set(".hero-tagline", { opacity: 0 });

      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(".hero-row-1", { xPercent: -10, ease: "none", scrollTrigger: st });
      gsap.to(".hero-row-2", { xPercent: 8, ease: "none", scrollTrigger: st });
      gsap.to(".hero-content", { yPercent: 18, ease: "none", scrollTrigger: st });
      gsap.to(".hero-ascii", { yPercent: 22, opacity: 0.35, ease: "none", scrollTrigger: st });
      gsap.utils.toArray(".hero-chip").forEach((el) => {
        gsap.to(el, { y: Number(el.dataset.speed), ease: "none", scrollTrigger: st });
      });
    },
    { scope: root }
  );

  // Intro once the preloader lifts
  useGSAP(
    (_ctx, contextSafe) => {
      if (!ready) return;
      // The preloader's flying logos dispatch "logos-landed"; reveal the real ones inside this
      // component's own GSAP context (a set made by the preloader would be reverted when it unmounts).
      const land = contextSafe(() => gsap.set(".hero-chip-inner", { scale: 1, opacity: 1 }));
      // the loader tagline crossfades into this one as it arrives
      // instant swap: the loader copy has shrunk exactly onto this one, so nothing visibly changes
      const landTagline = contextSafe(() => gsap.set(".hero-tagline", { opacity: 1 }));
      window.addEventListener("logos-landed", land);
      window.addEventListener("tagline-landed", landTagline);
      const tl = gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .to(".hero-char", { yPercent: 0, duration: 1.4, stagger: 0.045 })
        .to(".hero-line", { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0.2)
        .to(".hero-fade", { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.6);
      // When the preloader flies its logos into place, it reveals these itself on landing.
      if (!window.__logoFlight) {
        tl.to(".hero-chip-inner", { scale: 1, opacity: 1, duration: 1, stagger: 0.1, ease: "back.out(2)" }, 0.9);
        tl.to(".hero-tagline", { opacity: 1, duration: 1.1 }, 0.6);
      }
      return () => {
        window.removeEventListener("logos-landed", land);
        window.removeEventListener("tagline-landed", landTagline);
      };
    },
    { scope: root, dependencies: [ready] }
  );

  return (
    <section id="top" ref={root} onPointerMove={onMove} className="relative flex h-[100svh] min-h-[640px] flex-col overflow-hidden">
      {/* GradientASCII background (React Bits), mounted once the preloader lifts so its own intro is seen */}
      <div aria-hidden className="hero-ascii absolute inset-0">
        {ready && (
          <GradientASCII
            colors={ASCII_COLORS}
            shape="horizon"
            cellSize={15}
            density={0.85}
            glow={0.35}
            flicker={0.25}
            flow={0.6}
            gradientOpacity={0.85}
            scrambleRadius={0.12}
            clickEffect="wave"
            lightMode={theme === "light"}
          />
        )}
      </div>
      {/* Scrims keep the name and copy readable over the glyphs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% 55%, color-mix(in srgb, var(--color-ink) 70%, transparent), color-mix(in srgb, var(--color-ink) 25%, transparent) 60%, transparent 85%)",
        }}
      />
      {/* top fade is tall enough to sit behind the stack band, so blue logos (CSS, TS, MySQL) stay legible */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[38%] bg-linear-to-b from-ink from-35% via-ink/80 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] bg-linear-to-t from-ink via-ink/80 to-transparent" />

      {/* Stack logos. Phone: a centred row above the name. Desktop: a loose cluster in the empty
          space to the right of RAHUL, where they float and react on hover. */}
      <div className="pointer-events-none absolute inset-x-0 top-[31%] z-30 flex -translate-y-1/2 items-center justify-center gap-[8vw] px-5 md:inset-x-auto md:right-[3.5%] md:top-[24%] md:block md:h-[20vh] md:w-[14vw] md:translate-y-0 md:gap-0 md:px-0">
        {STACK.map((o, i) => (
          <div key={o.label} data-speed={-60 - i * 30} className={`hero-chip md:absolute ${CLUSTER[i]}`}>
            <Orb orb={o} i={i} sx={sx} sy={sy} />
          </div>
        ))}
      </div>

      <div className="hero-content relative z-20 flex flex-1 flex-col justify-between px-5 pb-6 pt-28 md:px-10 md:pb-8 md:pt-32">
        <div className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          <p className="hero-fade">
            ( {profile.role} )
            <br />
            <span className="text-bone/70">UI · APIs · Databases</span>
          </p>
          <p className="hero-fade text-right">
            Based in {profile.location}
            <br />
            <span className="text-brand">● Open to internships, work & freelance</span>
          </p>
        </div>

        {/* Syne 700 (800 is a much wider cut); sized so RAHUL and SOURV + tagline fit edge to edge */}
        <h1 className="relative select-none font-display font-bold uppercase leading-[0.84] tracking-[-0.045em]">
          <span className="sr-only">{profile.name}</span>
          <span className="hero-row-1 block text-[21vw] md:text-[19vw]">
            <Split text={profile.firstName} />
          </span>
          <span className="hero-row-2 flex items-end justify-end gap-[3vw] text-[21vw] md:text-[19vw]">
            <Tagline className="hero-tagline mb-[2.2vw] hidden text-[2.1vw] md:block" />
            <Split text={profile.lastName} />
          </span>
        </h1>

        <div>
          <div className="hero-line mb-5 h-px w-full origin-left bg-line" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="hero-fade max-w-md text-base leading-relaxed text-bone/70 md:text-lg">{profile.tagline}</p>

            <div className="hero-fade flex items-center gap-4">
              <Magnetic>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Open"
                  className="group flex items-center gap-2 rounded-full border border-line bg-ink/40 px-5 py-3 text-sm backdrop-blur transition-colors hover:border-bone"
                >
                  Resume
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                </a>
              </Magnetic>
              <Magnetic>
                <button
                  onClick={() => scrollToTarget("#work")}
                  className="group flex items-center gap-3 rounded-full bg-bone px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-brand"
                >
                  See my work
                  <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-ink text-bone">
                    <svg viewBox="0 0 24 24" className="h-3 w-3 transition-transform duration-500 group-hover:translate-y-full" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M12 5v14M5 12l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
