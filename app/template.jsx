"use client";

import { motion } from "framer-motion";

const steps = (t) => Math.ceil(t * 8) / 8;

// Re-mounts on every navigation: a sheet lifts off in eight hard steps to reveal the new page.
// Under reduced motion MotionConfig (SmoothScroll) skips the transform, so the sheet is simply gone.
export default function Template({ children }) {
  return (
    <>
      <motion.div
        aria-hidden
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.4, ease: steps }}
        style={{ originY: 0 }}
        className="pointer-events-none fixed inset-0 z-[105] bg-taxi"
      />
      {children}
    </>
  );
}
