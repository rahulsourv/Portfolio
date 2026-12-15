"use client";

import { useRef, useEffect, useState } from "react";
import { useInView, animate } from "framer-motion";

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

/** Counts up once visible. Years and reduced motion show the final value straight away. */
export function Counter({ value, suffix = "", plain = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const still = plain;
  const [display, setDisplay] = useState(still ? value : 0);

  useEffect(() => {
    if (!inView || still) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setDisplay(value);
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, still]);

  return (
    <span ref={ref} className="inline-block tabular-nums" style={{ minWidth: `${String(value).length + suffix.length}ch` }}>
      {still ? value : display}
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
