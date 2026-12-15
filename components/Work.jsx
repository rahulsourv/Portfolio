"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "@/lib/data";
import { sceneState } from "@/lib/scene-state";
import { ArrowUpRight } from "./ui";
import { ChapterHead } from "./Chapter";
import { scrollToTarget } from "./SmoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ease = [0.16, 1, 0.3, 1];
// scroll distance each project holds while the section is pinned, in screen heights
const PER_PROJECT = 0.65;

/*
 * Selected work. The section pins for ~2/3 of a screen-height per project; the laptop in the 3D scene
 * zooms in and its screen becomes the gallery, wiping to each project's screenshot in turn.
 * The DOM only carries the words and links.
 */
export default function Work() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useGSAP(
    () => {
      const n = projects.length;
      ScrollTrigger.create({
        trigger: ".work-pin",
        start: "top top",
        end: () => `+=${window.innerHeight * n * PER_PROJECT}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.min(n - 1, Math.floor(self.progress * n));
          gsap.set(".work-progress", { scaleX: self.progress });
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
          // onUpdate can also fire on the way out (after onToggle), so only claim the screen inside
          if (self.isActive) sceneState.project = i;
        },
        onToggle: (self) => {
          // outside the section the laptop goes back to the code editor
          sceneState.project = self.isActive ? activeRef.current : -1;
        },
        // arriving by a jump (keyboard, channel list, reload mid-page) fires no update, so sync here too
        onRefresh: (self) => {
          if (self.isActive) sceneState.project = activeRef.current;
        },
      });
    },
    { scope: root }
  );

  // jump to a project: each one owns one screen-height of the pinned scroll
  const goTo = (i) => {
    const st = ScrollTrigger.getAll().find((s) => s.trigger === root.current.querySelector(".work-pin"));
    if (!st) return;
    const y = st.start + (st.end - st.start) * ((i + 0.5) / projects.length);
    scrollToTarget(y);
  };

  const p = projects[active];

  return (
    <section id="work" ref={root} data-scene="4,6" className="relative">
      <div className="work-pin relative h-[100svh] overflow-hidden">
        <div className="relative flex h-full flex-col justify-end px-5 pb-24 pt-24 md:justify-center md:px-10 md:pb-20">
          <div className="panel w-full max-w-[560px] p-6 md:p-8">
          <ChapterHead title="Four builds, from storefront to journal." />

          {/* fixed height: projects swap inside it without moving the buttons below */}
          <div className="relative mt-6 h-[13.5rem] overflow-hidden border-t border-line pt-6 md:h-[16.25rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={p.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.4, ease } }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }}
              >
                <p className="hud">
                  <span className="data !text-signal">{p.id}</span> of {String(projects.length).padStart(2, "0")}, {p.year}. {p.status}
                </p>
                <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-4xl">
                  <Link href={`/work/${p.slug}`} className="transition-colors hover:text-signal">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-2 text-bone/70">
                  {p.type}. <span className="text-signal">{p.role}</span>
                </p>
                <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-bone/70">{p.description}</p>
                <ul className="mt-4 hidden h-[1.75rem] flex-wrap gap-1.5 overflow-hidden md:flex" aria-label="Built with">
                  {p.tech.map((t) => (
                    <li key={t} className="rounded-full border border-line px-2.5 py-1 text-xs text-bone/70">
                      {t}
                    </li>
                  ))}
                </ul>
              </motion.article>
            </AnimatePresence>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <Link href={`/work/${p.slug}`} data-cursor="View" className="btn whitespace-nowrap max-sm:flex-1">
              Case study
            </Link>
            <a href={p.url} target="_blank" rel="noreferrer" className="btn-ghost whitespace-nowrap max-sm:flex-1">
              Live site <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          </div>
        </div>

        {/* the laptop screen itself opens the case study */}
        <Link
          href={`/work/${p.slug}`}
          data-cursor="View"
          aria-label={`${p.title} case study`}
          className="absolute right-[6%] top-[22%] hidden h-[52%] w-[46%] md:block"
        />

        {/* project index + progress */}
        <div className="absolute inset-x-5 bottom-6 md:inset-x-10 md:bottom-8 md:pr-14">
          <ol className="hud mb-1 flex gap-1 md:justify-end md:gap-4" aria-label="Projects">
            {projects.map((q, i) => (
              <li key={q.slug} className="max-sm:flex-1">
                <button
                  onClick={() => goTo(i)}
                  aria-label={q.title}
                  className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 transition-colors sm:justify-start ${i === active ? "text-bone" : "text-muted hover:text-bone/80"}`}
                  aria-current={i === active ? "true" : undefined}
                >
                  <span className="data !text-signal">{q.id}</span> <span className="hidden sm:inline">{q.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="h-px bg-line">
            <div className="work-progress h-px origin-left scale-x-0 bg-brand" />
          </div>
        </div>
      </div>
    </section>
  );
}
