"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  // New route: start at the top (hash targets are handled by the page itself)
  useEffect(() => {
    // Wait a frame so the URL (and its hash) reflects the new route.
    const raf = requestAnimationFrame(() => {
      if (!window.location.hash) {
        window.__lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }
    });
    const id = setTimeout(() => ScrollTrigger.refresh(), 200);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(id);
    };
  }, [pathname]);

  // Framer Motion skips transform/layout animation when the OS asks for reduced motion
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function scrollToTarget(target, opts = {}) {
  const lenis = typeof window !== "undefined" ? window.__lenis : null;
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.6, offset: 0, force: true, ...opts });
  } else if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: opts.immediate ? "auto" : "smooth" });
  } else {
    document.querySelector(target)?.scrollIntoView({ behavior: opts.immediate ? "auto" : "smooth" });
  }
}
