"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scrollToTarget } from "./SmoothScroll";

// One channel per chapter, each in its teletext colour (the same set the big TV uses).
export const CHAPTERS = [
  { id: "top", label: "Intro", color: "var(--color-bone)" },
  { id: "about", label: "About", color: "var(--color-ch-cyan)" },
  { id: "work", label: "Work", color: "var(--color-ch-yellow)" },
  { id: "journey", label: "Journey", color: "var(--color-ch-green)" },
  { id: "stack", label: "Stack", color: "var(--color-ch-magenta)" },
  { id: "contact", label: "Contact", color: "var(--color-brand)" },
];

const num = (i) => String(i + 1).padStart(2, "0");

const typing = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * The page is a TV and the chapters are its channels. This is the set's on-screen display:
 * top right, it shows the channel you're on and lights up when it changes (on phones it then
 * fades away). Click it for the
 * channel list; press 1-6 anywhere to change channel.
 */
export default function ChannelDisplay({ ready }) {
  const [active, setActive] = useState(0);
  const [lit, setLit] = useState(true);
  const [open, setOpen] = useState(false);
  const root = useRef(null);

  // which chapter holds the middle of the screen
  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(c.id));
    const pick = () => {
      const mid = window.innerHeight / 2;
      let current = 0;
      els.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= mid) current = i;
      });
      setActive(current);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, []);

  // light up on every channel change, then settle back to a quiet readout
  useEffect(() => {
    setLit(true);
    const t = setTimeout(() => setLit(false), 1800);
    return () => clearTimeout(t);
  }, [active]);

  // number keys change channel; a keyboard action, so it jumps without animating
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement)) return;
      if (e.key === "Escape") return setOpen(false);
      const i = Number(e.key) - 1;
      if (i >= 0 && i < CHAPTERS.length) {
        setOpen(false);
        scrollToTarget(`#${CHAPTERS[i].id}`, { immediate: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // close the list on an outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const c = CHAPTERS[active];

  return (
    <nav
      ref={root}
      aria-label="Channels"
      className={`fixed right-5 top-[calc(4.75rem+env(safe-area-inset-top))] z-[60] transition-opacity duration-700 md:right-10 md:top-24 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="channel-list"
        aria-label={`Channel ${num(active)}, ${c.label}. Open channel list`}
        className={`osd flex min-h-[44px] items-center gap-2.5 transition-opacity duration-500 ${
          lit || open
            ? "opacity-100"
            : // phones: like a real set's on-screen display, it shows on a channel change and then
              // goes away, so it never sits on top of the section's content (the Menu has the list)
              "opacity-70 hover:opacity-100 max-md:pointer-events-none max-md:opacity-0 max-md:focus-visible:opacity-100"
        }`}
      >
        <span
          className="data rounded-[3px] px-1.5 py-0.5 font-semibold !text-[#0b0906] transition-colors duration-300"
          style={{ background: c.color }}
        >
          CH {num(active)}
        </span>
        <span className="font-display text-sm font-semibold tracking-tight text-bone">{c.label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ol
            id="channel-list"
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.18, ease: [0.23, 1, 0.32, 1] } }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
            style={{ transformOrigin: "top right" }}
            className="panel absolute right-0 top-full mt-2 w-52 p-1.5"
          >
            {CHAPTERS.map((ch, i) => (
              <li key={ch.id}>
                <button
                  onClick={() => {
                    setOpen(false);
                    scrollToTarget(`#${ch.id}`);
                  }}
                  aria-current={i === active ? "true" : undefined}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-[4px] px-2.5 text-left transition-colors hover:bg-bone/[0.06] ${
                    i === active ? "text-bone" : "text-bone/70"
                  }`}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: ch.color }} />
                  <span className="data w-5">{num(i)}</span>
                  <span className="text-sm font-medium">{ch.label}</span>
                </button>
              </li>
            ))}
            <li className="hud px-2.5 pb-1 pt-2">Tip: press 1 to 6 to change channel</li>
          </motion.ol>
        )}
      </AnimatePresence>
    </nav>
  );
}
