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
  const bigX = useTransform(scrollYProgress, [0, 1], ["8%", "-22%"]);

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
    <section id="about" ref={root} className="relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      {/* Parallax giant outline word */}
      <motion.div
        aria-hidden
        style={{ x: bigX }}
        className="text-outline pointer-events-none absolute -bottom-[4vw] left-0 whitespace-nowrap font-display text-[26vw] font-bold uppercase leading-none tracking-tighter"
      >
        About me
      </motion.div>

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

        <div className="mt-20 grid gap-12 md:mt-28 md:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5"
          >
            <p className="text-lg leading-relaxed text-bone/70">{profile.summary}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {profile.languages.map((l) => (
                <span key={l} className="rounded-full border border-line px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                  Speaks {l}
                </span>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:col-span-6 md:col-start-7">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
                className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-ink-2 md:p-8"
              >
                <div className="font-display text-5xl font-semibold tracking-tight md:text-6xl">
                  <Counter value={s.value} suffix={s.suffix} plain={s.plain} />
                </div>
                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{s.label}</p>
                <span className="absolute right-5 top-5 h-1.5 w-1.5 rounded-full bg-brand opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
