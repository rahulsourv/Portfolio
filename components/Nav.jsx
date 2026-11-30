"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { profile } from "@/lib/data";
import { RollText, useKolkataTime } from "./ui";
import { setTheme, useTheme } from "@/lib/theme";

// Sun/moon switch. Dark is the default theme.
function ThemeToggle() {
  const theme = useTheme();
  const light = theme === "light";
  return (
    <button
      onClick={() => setTheme(light ? "dark" : "light")}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      title={light ? "Dark mode" : "Light mode"}
      className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white/40 transition-colors hover:border-white"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={theme}
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={{ y: 14, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden
        >
          {light ? (
            // moon — click to go dark
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
          ) : (
            // sun — click to go light
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}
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
        {/* white + mix-blend-difference = always the inverse of what's behind, in either theme */}
        <nav className="flex items-center justify-between px-5 py-5 text-white md:px-10 md:py-6">
          <a href="/" onClick={(e) => go(e, 0)} className="font-display text-lg font-semibold tracking-tight">
            <RollText>
              Rahul Sourv<span className="align-super text-xs">©</span>
            </RollText>
          </a>

          <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            <span>Kolkata {time && `· ${time}`}</span>
          </div>

          <div className="flex items-center gap-4 md:gap-8">
            <ul className="hidden items-center gap-8 text-sm md:flex">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={(e) => go(e, l.href)}>
                    <RollText>{l.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 md:gap-3">
              <ThemeToggle />
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                data-cursor="Open"
                className="group hidden items-center gap-1.5 rounded-full border border-white/40 px-4 py-1.5 text-sm transition-colors hover:border-white hover:bg-white hover:text-black sm:inline-flex"
              >
                Résumé
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <button
                onClick={() => setOpen((o) => !o)}
                className="ml-1 font-mono text-xs uppercase tracking-[0.2em] md:hidden"
                aria-expanded={open}
                aria-label="Toggle menu"
              >
                {open ? "Close" : "Menu"}
              </button>
            </div>
          </div>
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
              <a href={profile.resume} target="_blank" rel="noreferrer">Résumé</a>
              <a href={profile.phoneHref}>Call</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
