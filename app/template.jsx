"use client";

import { motion } from "framer-motion";

// Re-mounts on every navigation: one sheet lifts off to reveal the new page.
// Under reduced motion MotionConfig (SmoothScroll) skips the transform, so the sheet is simply gone.
export default function Template({ children }) {
  return (
    <>
      <motion.div
        aria-hidden
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
        style={{ originY: 0 }}
        className="pointer-events-none fixed inset-0 z-[105] bg-ink-2"
      />
      {children}
    </>
  );
}
