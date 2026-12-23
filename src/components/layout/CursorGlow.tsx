"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import { useMotionPreference } from "@/components/providers/motion-preference";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function subscribe(cb: () => void) {
  const mql = window.matchMedia(FINE_POINTER);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

/**
 * Soft light that trails a mouse pointer. It doesn't replace the cursor,
 * receives no events, and renders nothing for touch or reduced-motion users.
 * Updates are motion values (no React re-renders).
 */
export function CursorGlow() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(FINE_POINTER).matches, () => false);
  const { reduced } = useMotionPreference();
  const x = useSpring(useMotionValue(-600), { stiffness: 90, damping: 22, mass: 0.6 });
  const y = useSpring(useMotionValue(-600), { stiffness: 90, damping: 22, mass: 0.6 });
  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06)_0%,rgba(161,161,170,0.03)_38%,transparent_68%)]"
      style={{ x, y }}
    />
  );
}
