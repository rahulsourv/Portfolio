"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { profile } from "@/lib/data";
import { RollText } from "./ui";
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
      className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition-colors before:absolute before:inset-[6px] before:rounded-full before:border before:border-white/40 hover:before:border-white"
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

// same order as the page (and the channel list)
const links = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Journey", href: "#journey" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

const ease = [0.32, 0.72, 0, 1];

export default function Nav({ ready }) {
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
    else lenis?.start();
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    if (pathname !== "/") {
      router.push(href === 0 ? "/" : `/${href}`);
      return;
    }
    setTimeout(() => scrollToTarget(href), open ? 300 : 0);
  };

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={ready ? { y: hidden ? -100 : 0, opacity: 1 } : { y: -100, opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        // white + mix-blend-difference = always the inverse of what's behind, in either theme.
        // Off while the menu is open: over the amber sheet the inverse turns the text blue.
        className={`fixed inset-x-0 top-0 z-[80] pt-[env(safe-area-inset-top)] ${open ? "" : "mix-blend-difference"}`}
      >
        <nav className={`flex items-center justify-between px-5 py-3 md:px-10 md:py-4 ${open ? "text-on-brand" : "text-white"}`}>
          <a href="/" onClick={(e) => go(e, 0)} className="flex min-h-[44px] items-center font-display text-lg font-semibold tracking-tight">
            <RollText>Rahul Sourv</RollText>
          </a>

          <div className="flex items-center gap-4 md:gap-8">
            <ul className="hidden items-center gap-7 text-sm md:flex">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={(e) => go(e, l.href)} className="flex min-h-[44px] items-center">
                    <RollText>{l.label}</RollText>
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1 md:gap-2">
              <ThemeToggle />
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                data-cursor="Open"
                className="group inline-flex min-h-[44px] items-center gap-1.5 px-1 text-sm md:px-0"
              >
                <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-current/40 px-3.5 py-1.5 transition-colors group-hover:border-current">
                  Resume
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                    <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
              <button
                onClick={() => setOpen((o) => !o)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-sm font-medium md:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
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
            id="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)", transition: { duration: 0.45, ease } }}
            exit={{ clipPath: "circle(0% at 92% 4%)", transition: { duration: 0.3, ease } }}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-brand px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-24 text-on-brand md:hidden"
          >
            <ul className="space-y-1">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.a
                    href={l.href}
                    onClick={(e) => go(e, l.href)}
                    initial={{ y: "100%" }}
                    animate={{ y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.06 + i * 0.04 } }}
                    className="block py-1 font-display text-5xl font-bold tracking-tight"
                  >
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-x-4 text-base font-medium">
              <a className="flex min-h-[48px] items-center border-t border-current/20" href={profile.resume} target="_blank" rel="noreferrer">Resume</a>
              <a className="flex min-h-[48px] items-center border-t border-current/20" href={`mailto:${profile.email}`}>Email</a>
              <a className="flex min-h-[48px] items-center border-t border-current/20" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="flex min-h-[48px] items-center border-t border-current/20" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
