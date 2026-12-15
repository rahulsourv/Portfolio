// One place to ask "should this move?". GSAP code calls this before building a timeline;
// Framer Motion reads the same OS setting through <MotionConfig reducedMotion="user"> (SmoothScroll).
export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
