import type { Transition, Variants } from "motion/react";

/** Motion tokens. Mirrors --ease-out-expo in globals.css and DESIGN.md. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_QUART = [0.76, 0, 0.24, 1] as const;

export const DURATION = {
  micro: 0.2,
  ui: 0.35,
  reveal: 0.9,
  hero: 1.15,
} as const;

export const SPRING_MAGNETIC: Transition = { type: "spring", stiffness: 180, damping: 16, mass: 0.2 };
export const SPRING_SOFT: Transition = { type: "spring", stiffness: 120, damping: 22, mass: 0.6 };

/** Default in-view trigger: fire once, slightly before the element is fully in view. */
export const VIEWPORT_ONCE = { once: true, amount: 0.25, margin: "0px 0px -8% 0px" } as const;

/** Default scroll reveal: rises and fades in (transform + opacity only, compositor-friendly). */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.reveal, ease: EASE_OUT_EXPO } },
};

/** Small items in a staggered group (tabs, cards, rows). */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT_EXPO } },
};

/** Large visuals (maps, panels): rise with a slight scale-up. */
export const panelIn: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 1.1, ease: EASE_OUT_EXPO } },
};

/** Masked line reveal: child slides up from behind an overflow-hidden parent. */
export const maskUp: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition: { duration: DURATION.hero, ease: EASE_OUT_EXPO } },
};

export const staggerChildren = (stagger = 0.08, delayChildren = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});
