"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { profile } from "@/lib/data";
import { RollText, useKolkataTime } from "./ui";
import { scrollToTarget } from "./SmoothScroll";

const links = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
];

export default function Nav({ ready }) {
  const time = useKolkataTime();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(v > prev && v > 200 && !open);
  });

  useEffect(() => {
    const lenis = window.__lenis;
    if (open) lenis?.stop();
    else if (!document.documentElement.classList.contains("is-loading")) lenis?.start();
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    if (pathname !== "/") {
      router.push(href === 0 ? "/" : `/${href}`);
      return;
    }
    setTimeout(() => scrollToTarget(href), open ? 450 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={ready ? { y: hidden ? -100 : 0, opacity: 1 } : { y: -100, opacity: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: ready && !hidden ? 0.2 : 0 }}
        className="fixed inset-x-0 top-0 z-[80] mix-blend-difference"
      >
        <nav className="flex items-center justify-between px-5 py-5 text-bone md:px-10 md:py-6">
          <a href="/" onClick={(e) => go(e, 0)} className="font-display text-lg font-semibold tracking-tight">
            <RollText>
              Rahul Sourv<span className="align-super text-xs">©</span>
            </RollText>
          </a>

          <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bone opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-bone" />
            </span>
            <span>Kolkata {time && `· ${time}`}</span>
          </div>

          <ul className="hidden items-center gap-8 text-sm md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)}>
                  <RollText>{l.label}</RollText>
                </a>
              </li>
            ))}
          </ul>

          <button
            onClick={() => setOpen((o) => !o)}
            className="font-mono text-xs uppercase tracking-[0.2em] md:hidden"
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-brand px-5 pb-8 pt-28 text-ink md:hidden"
          >
            <ul className="space-y-2">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.a
                    href={l.href}
                    onClick={(e) => go(e, l.href)}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 + i * 0.06 }}
                    className="block font-display text-6xl font-bold tracking-tight"
                  >
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="flex justify-between font-mono text-xs uppercase tracking-[0.2em]">
              <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={profile.phoneHref}>Call</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
