"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useScroll, useTransform } from "framer-motion";
import { profile, stats } from "@/lib/data";
import { SectionLabel, Counter } from "./ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Words wrapped in *asterisks* render as italic brand serif.
const statement =
  "I'm a full-stack developer who turns ideas into *complete* products — polished interfaces, solid REST APIs and well-modelled databases, shipped end to end and built for people to *enjoy* using.";

export default function About() {
  const root = useRef(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start end", "end start"] });
  const starRotate = useTransform(scrollYProgress, [0, 1], [0, 270]);
  const starY = useTransform(scrollYProgress, [0, 1], [120, -160]);
  // Gentle drift only, so the whole "About me" word always stays on screen
  const bigX = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);

  useGSAP(
    () => {
      gsap.fromTo(
        ".about-word",
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".about-statement", start: "top 80%", end: "bottom 45%", scrub: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section id="about" ref={root} className="relative overflow-hidden px-5 pb-16 pt-28 md:px-10 md:pb-20 md:pt-40">
      <motion.svg
        aria-hidden
        style={{ rotate: starRotate, y: starY }}
        viewBox="0 0 100 100"
        className="pointer-events-none absolute right-[6%] top-24 h-24 w-24 text-brand md:h-40 md:w-40"
      >
        <path
          fill="currentColor"
          d="M50 0c2 22 6 34 13 41s19 11 37 9c-18 2-30 6-37 13s-11 19-13 37c-2-18-6-30-13-37S18 52 0 50c18 2 30-2 37-9S48 22 50 0Z"
        />
      </motion.svg>

      <div className="relative">
        <SectionLabel index="01">About</SectionLabel>

        <p className="about-statement mt-10 max-w-6xl font-display text-[8.5vw] font-medium leading-[1.04] tracking-[-0.035em] md:text-[4.6vw]">
          {statement.split(" ").map((w, i) => {
            const accent = w.startsWith("*");
            const clean = w.replace(/\*/g, "");
            return (
              <span
                key={i}
                className={`about-word inline-block ${accent ? "font-serif font-normal italic text-brand" : ""}`}
              >
                {clean}&nbsp;
              </span>
            );
          })}
        </p>

        {/* Summary + "right now" card */}
        <div className="mt-20 grid gap-10 md:mt-28 md:grid-cols-12 md:items-end">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7"
          >
            <p className="text-lg leading-relaxed text-bone/75 md:text-xl">{profile.summary}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {profile.languages.map((l) => (
                <span key={l} className="rounded-full border border-line px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                  Speaks {l}
                </span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
            className="rounded-2xl border border-line bg-ink-2/60 p-6 md:col-span-4 md:col-start-9"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">● Right now</p>
            <ul className="mt-5 space-y-3 text-[15px] text-bone/80">
              <li className="flex justify-between gap-4 border-b border-line pb-3">
                <span>Tech Lead</span>
                <span className="text-muted">iMeet 2026</span>
              </li>
              <li className="flex justify-between gap-4 border-b border-line pb-3">
                <span>Client work</span>
                <span className="text-muted">HV Nutrition</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>B.Tech IT</span>
                <span className="text-muted">RCCIIT · 2027</span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Stats band — four equal columns with hairline dividers */}
        <div className="mt-16 grid grid-cols-2 border-y border-line md:mt-20 md:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
              className={`group relative px-4 py-8 md:px-8 md:py-12 ${i % 2 === 1 ? "border-l border-line" : ""} ${
                i >= 2 ? "border-t border-line md:border-t-0" : ""
              } ${i === 2 ? "md:border-l" : ""}`}
            >
              <span className="font-mono text-[11px] text-brand">0{i + 1}</span>
              <div className="mt-4 font-display text-5xl font-bold tracking-tight md:text-[4.2vw] md:leading-none">
                <Counter value={s.value} suffix={s.suffix} plain={s.plain} />
              </div>
              <p className="mt-4 max-w-[16ch] font-mono text-[11px] uppercase leading-relaxed tracking-[0.16em] text-muted">
                {s.label}
              </p>
              <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand transition-transform duration-700 ease-expo group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Giant outline word — in flow and sized to fit, so it is always fully visible */}
      <motion.div
        aria-hidden
        style={{ x: bigX }}
        className="text-outline pointer-events-none relative mt-16 select-none whitespace-nowrap text-center font-display text-[14vw] font-bold uppercase leading-[0.9] tracking-[-0.04em] md:mt-24"
      >
        About me
      </motion.div>
    </section>
  );
}
