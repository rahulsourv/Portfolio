"use client";

import { motion } from "framer-motion";

// Re-mounts on every navigation: a curtain lifts to reveal the new page.
export default function Template({ children }) {
  return (
    <>
      <motion.div
        aria-hidden
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
        style={{ originY: 0 }}
        className="pointer-events-none fixed inset-0 z-[105] bg-brand"
      />
      <motion.div
        aria-hidden
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.15 }}
        style={{ originY: 0 }}
        className="pointer-events-none fixed inset-0 z-[104] bg-ink-2"
      />
      {children}
    </>
  );
}
