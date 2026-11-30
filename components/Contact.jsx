"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { profile } from "@/lib/data";
import { SectionLabel, Magnetic, ArrowUpRight, RollText, useKolkataTime } from "./ui";
import { scrollToTarget } from "./SmoothScroll";

const socials = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Résumé", href: profile.resume },
];

export default function Contact() {
  const root = useRef(null);
  const time = useKolkataTime();
  const { scrollYProgress } = useScroll({ target: root, offset: ["start end", "end end"] });
  const line1 = useTransform(scrollYProgress, [0, 1], ["-10%", "0%"]);
  const line2 = useTransform(scrollYProgress, [0, 1], ["10%", "0%"]);
  const y = useTransform(scrollYProgress, [0, 1], [-120, 0]);
  const btnRotate = useTransform(scrollYProgress, [0, 1], [-90, 0]);

  return (
    <section
      id="contact"
      ref={root}
      className="relative overflow-hidden rounded-t-[2.5rem] bg-bone text-ink md:rounded-t-[4rem]"
    >
      <motion.div style={{ y }} className="flex min-h-[100svh] flex-col justify-between px-5 pb-8 pt-24 md:px-10 md:pt-32">
        <div>
          <SectionLabel index="05" dark>
            Contact
          </SectionLabel>

          <h2 className="mt-10 font-display font-bold uppercase leading-[0.85] tracking-[-0.055em]">
            <motion.span style={{ x: line1 }} className="block whitespace-nowrap text-[10vw] md:text-[12vw]">
              Let&apos;s build
            </motion.span>
            <motion.span
              style={{ x: line2 }}
              className="flex items-center justify-end gap-[3vw] whitespace-nowrap text-[10vw] md:text-[12vw]"
            >
              <motion.span style={{ rotate: btnRotate }} className="hidden md:inline-block">
                <Magnetic strength={0.45}>
                  <a
                    href={`mailto:${profile.email}`}
                    data-cursor="Say hi"
                    className="flex h-[11vw] w-[11vw] items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 hover:scale-105"
                  >
                    <ArrowUpRight className="h-[4vw] w-[4vw]" />
                  </a>
                </Magnetic>
              </motion.span>
              <span className="font-serif font-normal normal-case italic tracking-[-0.03em]">together</span>
            </motion.span>
          </h2>
        </div>

        <div className="mt-16">
          <div className="grid gap-10 border-t border-ink/15 pt-10 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Drop a line</p>
              <a
                href={`mailto:${profile.email}`}
                className="group mt-3 inline-flex items-center gap-3 whitespace-nowrap font-display text-[5.6vw] font-semibold tracking-tight sm:text-3xl md:text-[2.5vw]"
              >
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-700 ease-expo group-hover:bg-[length:100%_2px]">
                  {profile.email}
                </span>
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:rotate-45" />
              </a>
              <a
                href={profile.phoneHref}
                className="group mt-3 flex w-fit items-center gap-3 font-display text-xl font-medium tracking-tight text-ink/80 transition-colors hover:text-ink md:text-2xl"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path
                    d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 tabular-nums transition-[background-size] duration-700 ease-expo group-hover:bg-[length:100%_1.5px]">
                  {profile.phone}
                </span>
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm text-bone md:hidden"
              >
                Get in touch <ArrowUpRight />
              </a>
            </div>

            <div className="md:col-span-3 md:col-start-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Elsewhere</p>
              <ul className="mt-3 space-y-1.5 text-lg">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2">
                      <RollText>{s.label}</RollText>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 md:col-start-11">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Local time</p>
              <p className="mt-3 text-lg">
                {profile.location}
                <br />
                <span className="tabular-nums text-ink/60">{time} IST</span>
              </p>
            </div>
          </div>

          <footer className="mt-16 flex flex-col gap-4 border-t border-ink/15 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/55 md:flex-row md:items-center md:justify-between">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <span>Built with Next.js · GSAP · Framer Motion · Tailwind</span>
            <button onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 self-start text-ink md:self-auto">
              <RollText>Back to top ↑</RollText>
            </button>
          </footer>
        </div>
      </motion.div>
    </section>
  );
}
