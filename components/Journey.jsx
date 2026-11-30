"use client";

import { motion } from "framer-motion";
import { journey } from "@/lib/data";
import { SectionLabel, RevealWords } from "./ui";

export default function Journey() {
  return (
    <section id="journey" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <SectionLabel index="03">Journey</SectionLabel>
          <h2 className="mt-8 font-display text-6xl font-semibold leading-[0.92] tracking-[-0.04em] md:text-8xl">
            <RevealWords text="Experience &" className="block" />
            <span className="font-serif font-normal italic text-brand">
              <RevealWords text="education" delay={0.1} />
            </span>
          </h2>
        </div>
        <p className="max-w-xs text-bone/60">
          Leading builds end-to-end while studying Information Technology at RCCIIT, Kolkata.
        </p>
      </div>

      <ul className="mt-16 border-t border-line md:mt-24">
        {journey.map((j, i) => (
          <motion.li
            key={j.org}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.06 }}
            className="group relative overflow-hidden border-b border-line"
          >
            {/* Fill sweep */}
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-bone transition-transform duration-700 ease-expo group-hover:scale-y-100" />
            <div className="relative grid grid-cols-1 gap-2 py-8 transition-colors duration-500 group-hover:text-ink md:grid-cols-12 md:items-center md:gap-6 md:px-6 md:py-10">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors duration-500 group-hover:text-ink/60 md:col-span-2">
                {j.period}
              </span>
              <h3 className="font-display text-3xl font-semibold tracking-tight transition-transform duration-700 ease-expo md:col-span-4 md:text-4xl md:group-hover:translate-x-3">
                {j.role}
              </h3>
              <span className="font-serif text-xl italic text-brand md:col-span-3 md:text-2xl">{j.org}</span>
              <p className="text-sm leading-relaxed text-bone/55 transition-colors duration-500 group-hover:text-ink/70 md:col-span-3">
                {j.note}
              </p>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
