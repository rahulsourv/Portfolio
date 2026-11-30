"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { marqueeA, marqueeB } from "@/lib/data";

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Row({ items, baseVelocity, className, starClass }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    if (factor.get() < 0) dir.current = -1;
    else if (factor.get() > 0) dir.current = 1;
    move += dir.current * move * factor.get();
    baseX.set(baseX.get() + move);
  });

  return (
    <div className={`flex overflow-hidden whitespace-nowrap ${className}`}>
      <motion.div className="flex shrink-0 whitespace-nowrap" style={{ x }}>
        {[0, 1, 2, 3].map((n) => (
          <span key={n} className="flex shrink-0 items-center" aria-hidden={n > 0}>
            {items.map((item) => (
              <span key={item} className="flex items-center">
                <span className="px-6 md:px-10">{item}</span>
                <span className={starClass}>✦</span>
              </span>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function Marquee() {
  return (
    <section aria-label="Skills" className="relative z-10 overflow-hidden py-20 md:py-28">
      <div className="-rotate-2 scale-105 bg-brand py-4 text-ink md:py-5">
        <Row
          items={marqueeA}
          baseVelocity={-2}
          className="font-display text-4xl font-bold uppercase tracking-tight md:text-6xl"
          starClass="text-2xl md:text-3xl"
        />
      </div>
      <div className="-mt-2 rotate-[1.5deg] scale-105 border-y border-line bg-ink-2 py-4 md:py-5">
        <Row
          items={marqueeB}
          baseVelocity={2}
          className="font-serif text-4xl italic text-bone/80 md:text-6xl"
          starClass="text-xl text-brand md:text-2xl"
        />
      </div>
    </section>
  );
}
