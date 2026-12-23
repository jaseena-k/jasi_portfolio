"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Hairline reading-progress bar across the top edge. Transform-only, so it never triggers layout. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[linear-gradient(90deg,var(--color-accent),var(--color-cyan))]"
      style={{ scaleX }}
    />
  );
}
