"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useSpring, useInView, animate } from "framer-motion";

/** Small mono label used at the top of every section: (01) — About */
export function SectionLabel({ index, children, dark = false }) {
  return (
    <div
      className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] ${
        dark ? "text-ink/60" : "text-muted"
      }`}
    >
      <span className="text-brand">({index})</span>
      <span className={`h-px w-10 ${dark ? "bg-ink/20" : "bg-line"}`} />
      <span>{children}</span>
    </div>
  );
}

/** Words slide up from behind a mask when scrolled into view. */
const wordVariants = {
  hidden: { y: "110%" },
  show: (d) => ({ y: "0%", transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: d } }),
};

export function RevealWords({ text, className = "", delay = 0 }) {
  const words = text.split(" ");
  // The observed element is the un-translated wrapper: observing the masked,
  // translated word itself would never intersect (clipped by overflow-hidden).
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-8% 0px" }}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span className="inline-block" variants={wordVariants} custom={delay + i * 0.05}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** Pulls its child toward the pointer. */
export function Magnetic({ children, strength = 0.35, className = "" }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 160, damping: 14, mass: 0.2 });
  const y = useSpring(0, { stiffness: 160, damping: 14, mass: 0.2 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/** Text that rolls up to a duplicate on hover. */
export function RollText({ children, className = "" }) {
  return (
    <span className={`group/roll relative inline-flex overflow-hidden ${className}`}>
      <span className="block transition-transform duration-500 ease-expo group-hover/roll:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute left-0 top-full block transition-transform duration-500 ease-expo group-hover/roll:-translate-y-full"
      >
        {children}
      </span>
    </span>
  );
}

/** Counts up from 0 once visible. */
export function Counter({ value, suffix = "", plain = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [display, setDisplay] = useState(plain ? value - 20 : 0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(plain ? value - 20 : 0, value, {
      duration: 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, plain]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function ArrowUpRight({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function useKolkataTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const update = () => setTime(fmt.format(new Date()).toUpperCase());
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}
