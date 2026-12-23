"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO, VIEWPORT_ONCE } from "@/lib/motion";

/**
 * "§ 02 ---- Technology" mono rail that opens each section. The hairline draws
 * in on scroll. The trigger sits on the row, never on the zero-width line, so
 * the IntersectionObserver always sees a visible target.
 */
export function IndexRail({ index, label }: { index: string; label: string }) {
  return (
    <motion.div
      className="flex items-center gap-4 text-label text-muted"
      aria-hidden="true"
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      <span className="text-accent-soft">§ {index}</span>
      <motion.span
        className="h-px flex-1 origin-left bg-line-strong"
        variants={{
          hidden: { scaleX: 0 },
          visible: { scaleX: 1, transition: { duration: 1.4, ease: EASE_OUT_EXPO } },
        }}
        data-reveal=""
      />
      <span>{label}</span>
    </motion.div>
  );
}
