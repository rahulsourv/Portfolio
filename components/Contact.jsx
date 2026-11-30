"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { profile } from "@/lib/data";
import { SectionLabel, Magnetic, ArrowUpRight, RollText, useKolkataTime } from "./ui";
import { scrollToTarget } from "./SmoothScroll";

const socials = [
  { label: "LinkedIn", href: profile.linkedin },
  { label: "GitHub", href: profile.github },
  { label: "Resume", href: profile.resume },
];

function OpenNote({ className = "" }) {
  return (
    <span className={`block max-w-[30ch] whitespace-normal font-sans text-base font-normal normal-case leading-relaxed tracking-normal text-ink/65 ${className}`}>
      <span className="mb-3 flex items-center gap-2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.12em] text-brand">
        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60" />
          <span className="relative h-2 w-2 rounded-full bg-brand" />
        </span>
        Open to internships · work · freelance
      </span>
      Got an internship, a full-time role or a freelance project? Say hi and I&apos;ll get back to you within a day.
    </span>
  );
}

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
      <div className="flex min-h-[100svh] flex-col px-5 pb-8 pt-20 md:px-10 md:pb-10 md:pt-32">
        <div>
          <SectionLabel index="05" dark>
            Contact
          </SectionLabel>

          <h2 className="mt-10 font-display font-bold uppercase leading-[0.86] tracking-[-0.05em] md:mt-14">
            {/* phone: "Let's / build" stacked big; desktop: one line */}
            <motion.span style={{ x: line1 }} className="block whitespace-nowrap text-[23vw] md:text-[10.5vw]">
              <span className="block md:inline">Let&apos;s</span> <span className="block md:inline">build</span>
            </motion.span>
            {/* row 2: a short note fills the left (desktop), button + "together" sit right */}
            <motion.span
              style={{ x: line2 }}
              className="mt-[3vw] flex items-end justify-end whitespace-nowrap md:mt-[1vw] md:justify-between"
            >
              <OpenNote className="mb-[1.6vw] hidden md:block" />
              <span className="flex items-center gap-[3vw] md:gap-[2.5vw]">
                <motion.span style={{ rotate: btnRotate }} className="inline-block">
                  <Magnetic strength={0.45}>
                    <a
                      href={`mailto:${profile.email}`}
                      data-cursor="Say hi"
                      aria-label="Email me"
                      className="flex h-[15vw] w-[15vw] items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 hover:scale-105 md:h-[9vw] md:w-[9vw]"
                    >
                      <ArrowUpRight className="h-[6vw] w-[6vw] md:h-[3.4vw] md:w-[3.4vw]" />
                    </a>
                  </Magnetic>
                </motion.span>
                <span className="font-serif text-[17vw] font-normal normal-case italic tracking-[-0.03em] md:text-[10.5vw]">
                  together
                </span>
              </span>
            </motion.span>
          </h2>

          <OpenNote className="mt-10 md:hidden" />
        </div>

        <div className="mt-auto pt-14 md:pt-28">
          <div className="grid gap-8 md:grid-cols-12 md:gap-8 md:border-t md:border-ink/15 md:pt-12">
            {/* Email + phone — a dark card on phone, plain on desktop */}
            <div className="rounded-[1.75rem] bg-ink p-6 text-bone md:col-span-6 md:rounded-none md:bg-transparent md:p-0 md:text-ink">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50 md:text-ink/50">Drop a line</p>
              <a
                href={`mailto:${profile.email}`}
                className="group mt-3 inline-flex items-center gap-3 whitespace-nowrap font-display text-[6.2vw] font-semibold tracking-tight sm:text-3xl md:text-[2.5vw]"
              >
                <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-700 ease-expo group-hover:bg-[length:100%_2px]">
                  {profile.email}
                </span>
                <ArrowUpRight className="h-6 w-6 shrink-0 text-brand transition-transform duration-500 group-hover:rotate-45 md:h-7 md:w-7 md:text-current" />
              </a>
              <a
                href={profile.phoneHref}
                className="group mt-4 flex w-fit items-center gap-3 font-display text-xl font-medium tracking-tight text-bone/80 transition-colors hover:text-bone md:mt-3 md:text-2xl md:text-ink/80 md:hover:text-ink"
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
            </div>

            {/* Elsewhere — pills on phone, a list on desktop */}
            <div className="md:col-span-3 md:col-start-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Elsewhere</p>
              <ul className="mt-4 flex flex-wrap gap-2 text-base md:block md:space-y-2 md:text-lg">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 transition-colors hover:border-ink md:rounded-none md:border-0 md:p-0"
                    >
                      <RollText>{s.label}</RollText>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-end justify-between border-t border-ink/15 pt-6 md:col-span-2 md:col-start-11 md:block md:border-0 md:pt-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/50">Local time</p>
              <p className="text-right text-lg leading-relaxed md:mt-4 md:text-left">
                {profile.location}
                <br />
                <span className="tabular-nums text-ink/60">{time} IST</span>
              </p>
            </div>
          </div>

          <footer className="mt-10 flex flex-col gap-3 border-t border-ink/15 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/55 md:mt-20 md:flex-row md:items-center md:justify-between md:gap-4">
            <div className="flex items-center justify-between md:contents">
              <span>© {new Date().getFullYear()} {profile.name}</span>
              <button onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 text-ink md:order-last">
                <RollText>Back to top ↑</RollText>
              </button>
            </div>
            <span>Built with Next.js · GSAP · Framer Motion · Tailwind</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
