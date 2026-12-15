"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { journey } from "@/lib/data";
import { sceneState } from "@/lib/scene-state";
import { ChapterHead } from "./Chapter";
import { scrollToTarget } from "./SmoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// scroll distance each entry holds while pinned, in screen heights
const PER_ENTRY = 0.7;

/*
 * Journey. The section pins for ~0.7 screen-height per entry and the big TV shows each one as a
 * teletext page (components/three/teletext.js). The panel on the right is the channel list:
 * where you are, and a way to jump.
 */
export default function Journey() {
  const root = useRef(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const n = journey.length;

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: ".journey-pin",
        start: "top top",
        end: () => `+=${window.innerHeight * n * PER_ENTRY}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const i = Math.min(n - 1, Math.floor(self.progress * n));
          gsap.set(".journey-progress", { scaleY: self.progress });
          if (i !== activeRef.current) {
            activeRef.current = i;
            setActive(i);
          }
          if (self.isActive) sceneState.screen = `j:${i}`;
        },
        onToggle: (self) => {
          sceneState.screen = self.isActive ? `j:${activeRef.current}` : null;
        },
        onRefresh: (self) => {
          if (self.isActive) sceneState.screen = `j:${activeRef.current}`;
        },
      });
    },
    { scope: root }
  );

  const goTo = (i) => {
    const st = ScrollTrigger.getAll().find((s) => s.trigger === root.current.querySelector(".journey-pin"));
    if (!st) return;
    scrollToTarget(st.start + (st.end - st.start) * ((i + 0.5) / n));
  };

  const j = journey[active];

  return (
    <section id="journey" ref={root} data-scene="7,7.4" className="relative">
      <div className="journey-pin relative h-[100svh] overflow-hidden">
        <div className="flex h-full items-end justify-end px-5 pb-8 pt-24 md:items-center md:px-10 md:pb-16 md:pr-24">
          <div className="panel w-full max-w-[400px] p-6 md:p-7">
            <ChapterHead title="Experience and education." />
            <p className="hud mt-3 hidden md:block">Each entry plays on the big screen. Scroll, or pick one.</p>

            <ol className="relative mt-5 border-l border-line max-md:hidden">
              <span aria-hidden className="journey-progress absolute -left-px top-0 h-full w-px origin-top scale-y-0 bg-brand" />
              {journey.map((q, i) => {
                const on = i === active;
                return (
                  <li key={q.org}>
                    <button
                      onClick={() => goTo(i)}
                      aria-current={on ? "step" : undefined}
                      className={`group flex w-full items-baseline gap-3 py-2 pl-4 text-left transition-colors ${on ? "text-bone" : "text-muted hover:text-bone"}`}
                    >
                      <span className={`data w-6 shrink-0 ${on ? "!text-signal" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0">
                        <span className={`block font-display text-[15px] font-semibold leading-snug transition-transform duration-300 md:text-base ${on ? "translate-x-1" : "group-hover:translate-x-1"}`}>
                          {q.role}
                        </span>
                        <span className="data block">{q.period}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* phones: channel keys plus the active entry (the TV is small there) */}
            <div className="md:hidden">
              <div className="mt-4 flex gap-2" role="group" aria-label="Entries">
                {journey.map((q, i) => (
                  <button
                    key={q.org}
                    onClick={() => goTo(i)}
                    aria-label={q.role}
                    aria-current={i === active ? "step" : undefined}
                    className={`data h-11 flex-1 rounded-[4px] border ${i === active ? "border-brand bg-brand !text-on-brand" : "border-line"}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </button>
                ))}
              </div>
              {/* fixed height: entries of different length swap without moving the keys above */}
              <div className="h-[9.5rem] overflow-hidden">
                <p className="data mt-4">{j.period}</p>
                <h3 className="mt-1 font-display text-lg font-semibold leading-snug">{j.role}</h3>
                <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-bone/70">
                  <span className="text-bone">{j.org}.</span> {j.note}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
