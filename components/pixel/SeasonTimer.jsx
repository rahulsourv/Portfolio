"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reducedMotion } from "@/lib/motion";
import { SEASONS, byId, calendar, preloadSeason, setSeason, useSeason } from "@/lib/season";
import { Glyph } from "./bits";

const two = (n) => String(n).padStart(2, "0");
const COLUMNS = 12;

/* Which season Kolkata is in, a countdown to the next one, and a way to look at the other four. */
export default function SeasonTimer() {
  const { id, picked } = useSeason();
  const [now, setNow] = useState(null);
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const panel = useRef(null);
  const marker = useRef(null);
  const wipe = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const cal = now ? calendar(now) : null;
  const today = cal?.season.id;
  // the clock ran out with the page open: turn the season over
  const last = useRef(null);
  useEffect(() => {
    if (last.current && today && last.current !== today && !picked) setSeason(null);
    last.current = today;
  }, [today, picked]);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !root.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    if (!reducedMotion()) {
      gsap.fromTo(panel.current, { y: -10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, ease: "steps(4)" });
      gsap.from(panel.current.querySelectorAll("[data-stop]"), { y: 10, duration: 0.3, stagger: 0.04, ease: "back.out(2.5)" });
      gsap.fromTo(marker.current, { left: "0%" }, { left: `${calendar().progress * 100}%`, duration: 0.9, ease: "power3.out" });
    }
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  // the season's colour sweeps over the scene in blocks; the drawing is swapped underneath
  const show = async (target) => {
    const to = target ?? today;
    if (busy.current || to === id) return;
    busy.current = true;
    setOpen(false); // get out of the way of the view
    root.current.querySelector("button").focus({ preventScroll: true });
    await preloadSeason(to);
    if (!wipe.current) return;
    if (reducedMotion()) {
      setSeason(target);
      busy.current = false;
      return;
    }
    const cols = wipe.current.children;
    gsap
      .timeline({ onComplete: () => (busy.current = false) })
      .set(wipe.current, { autoAlpha: 1, color: byId(to).color })
      .fromTo(cols, { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.36, ease: "steps(8)", stagger: 0.025 })
      .add(() => setSeason(target))
      .set(cols, { transformOrigin: "50% 100%" }, "+=0.08")
      .to(cols, { scaleY: 0, duration: 0.36, ease: "steps(8)", stagger: 0.025 })
      .set(wipe.current, { autoAlpha: 0 });
  };

  const shown = byId(id);
  const left = cal ? Math.max(0, Math.floor((cal.nextAt - now) / 1000)) : 0;
  const days = Math.floor(left / 86400);
  const clock = `${two(Math.floor(left / 3600) % 24)}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
  const ready = shown && cal;

  return (
    <>
      <div ref={root} className={`relative z-[130] mt-[max(1rem,2.2svh)] ${ready ? "" : "invisible"}`}>
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="seasons"
          className="season-chip box pointer-events-auto flex min-h-[44px] items-center gap-3 px-3 py-1 font-pixel text-[1.35rem] leading-none md:text-2xl"
        >
          {ready && (
            <>
              <span className="flex h-7 w-7 items-center justify-center text-ink" style={{ background: shown.color }}>
                <Glyph name={shown.icon} size={18} />
              </span>
              <span>{shown.name}</span>
              <span className="border-l-[3px] border-edge pl-3 text-left tabular-nums">
                {picked ? (
                  "Preview"
                ) : (
                  <>
                    {cal.next.name} in {days}d <span className="inline-block w-[4.1em]">{clock}</span>
                  </>
                )}
              </span>
            </>
          )}
        </button>

        {ready && (
          <div
            ref={panel}
            id="seasons"
            hidden={!open}
            className="box pointer-events-auto absolute left-1/2 top-[calc(100%+0.8rem)] -ml-[min(12.5rem,calc(50vw-1.2rem))] w-[min(25rem,calc(100vw-2.4rem))] p-4 text-left"
          >
            <p className="leading-snug">
              Kolkata is in <b>{cal.season.name.toLowerCase()}</b>. {cal.next.name} starts in {days} {days === 1 ? "day" : "days"}.
            </p>
            {/* the year from February to January, one block per month */}
            <div aria-hidden className="relative mt-5 flex h-3">
              {SEASONS.map((s) => (
                <i key={s.id} style={{ flexGrow: s.length, flexBasis: 0, background: s.color }} />
              ))}
              <i
                ref={marker}
                className="absolute -top-2 h-7 w-[6px] -translate-x-1/2 border-2 border-card bg-text"
                style={{ left: `${cal.progress * 100}%` }}
              />
            </div>
            <ul className="mt-4 grid grid-cols-5 gap-1">
              {SEASONS.map((s) => (
                <li key={s.id} data-stop>
                  <button
                    onClick={() => show(s.id)}
                    aria-pressed={s.id === id}
                    className={`flex w-full flex-col items-center gap-1.5 py-2 ${s.id === id ? "bg-taxi text-ink" : "hover:bg-paper"}`}
                  >
                    <Glyph name={s.icon} size={22} />
                    <span className="font-pixel text-xl leading-none">{s.name}</span>
                    <span className="text-xs leading-none">{s.months}</span>
                  </button>
                </li>
              ))}
            </ul>
            {picked && (
              <button onClick={() => show(null)} className="link mt-2 min-h-[44px]">
                Back to today&apos;s season
              </button>
            )}
          </div>
        )}
      </div>
      <div ref={wipe} aria-hidden className="pointer-events-none fixed inset-0 z-[125] flex opacity-0" style={{ visibility: "hidden" }}>
        {Array.from({ length: COLUMNS }, (_, i) => (
          <i key={i} className="-mr-px h-full flex-1 bg-current" />
        ))}
      </div>
    </>
  );
}
