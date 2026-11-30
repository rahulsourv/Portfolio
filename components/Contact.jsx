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
  // Small horizontal drift only (a vertical shift used to clip the heading at the top)
  const line1 = useTransform(scrollYProgress, [0, 1], ["-6%", "0%"]);
  const line2 = useTransform(scrollYProgress, [0, 1], ["6%", "0%"]);
  const btnRotate = useTransform(scrollYProgress, [0, 1], [-90, 0]);

  return (
    <section
      id="contact"
      ref={root}
      className="relative overflow-hidden rounded-t-[2.5rem] bg-bone text-ink md:rounded-t-[4rem]"
    >
      <div className="flex min-h-[100svh] flex-col px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-32">
        <div>
          <SectionLabel index="05" dark>
            Contact
          </SectionLabel>

          <h2 className="mt-10 font-display font-bold uppercase leading-[0.86] tracking-[-0.05em] md:mt-14">
            <motion.span style={{ x: line1 }} className="block whitespace-nowrap text-[10vw] md:text-[10.5vw]">
              Let&apos;s build
            </motion.span>
            {/* row 2: a short note fills the left, button + "together" sit right */}
            <motion.span
              style={{ x: line2 }}
              className="mt-[1vw] flex items-end justify-end gap-[3vw] whitespace-nowrap text-[10vw] md:justify-between md:text-[10.5vw]"
            >
              <span className="mb-[1.6vw] hidden max-w-[30ch] whitespace-normal font-sans text-base font-normal normal-case leading-relaxed tracking-normal text-ink/65 md:block">
                <span className="mb-3 block font-mono text-[11px] uppercase tracking-[0.2em] text-brand">● Open to work</span>
                Got a project, an internship or just an idea? Say hi and I&apos;ll get back to you within a day.
              </span>
              <span className="flex items-center gap-[2.5vw]">
                <motion.span style={{ rotate: btnRotate }} className="hidden md:inline-block">
                  <Magnetic strength={0.45}>
                    <a
                      href={`mailto:${profile.email}`}
                      data-cursor="Say hi"
                      className="flex h-[9vw] w-[9vw] items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 hover:scale-105"
                    >
                      <ArrowUpRight className="h-[3.4vw] w-[3.4vw]" />
                    </a>
                  </Magnetic>
                </motion.span>
                <span className="font-serif font-normal normal-case italic tracking-[-0.03em]">together</span>
              </span>
            </motion.span>
          </h2>
        </div>

        <div className="mt-auto pt-20 md:pt-28">
          <div className="grid gap-10 border-t border-ink/15 pt-10 md:grid-cols-12 md:gap-8 md:pt-12">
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
              <ul className="mt-4 space-y-2 text-lg">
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
              <p className="mt-4 text-lg leading-relaxed">
                {profile.location}
                <br />
                <span className="tabular-nums text-ink/60">{time} IST</span>
              </p>
            </div>
          </div>

          <footer className="mt-14 flex flex-col gap-4 border-t border-ink/15 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/55 md:mt-20 md:flex-row md:items-center md:justify-between">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <span>Built with Next.js · GSAP · Framer Motion · Tailwind</span>
            <button onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 self-start text-ink md:self-auto">
              <RollText>Back to top ↑</RollText>
            </button>
          </footer>
        </div>
      </div>
    </section>
  );
}
