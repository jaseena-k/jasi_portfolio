"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { SPRING_MAGNETIC } from "@/lib/motion";

interface MagneticProps {
  children: React.ReactNode;
  /** Fraction of the pointer offset the element follows. */
  strength?: number;
  className?: string;
}

/**
 * Pulls its child gently toward a fine pointer. Inert for touch, keyboard
 * and reduced-motion users; the child stays fully operable either way.
 */
export function Magnetic({ children, strength = 0.28, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduced } = useMotionPreference();
  const x = useSpring(useMotionValue(0), SPRING_MAGNETIC);
  const y = useSpring(useMotionValue(0), SPRING_MAGNETIC);

  const onPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      className={className ?? "inline-flex"}
      style={{ x, y }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.span>
  );
}
