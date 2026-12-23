"use client";

import { motion, type Variants } from "motion/react";
import { fadeUp, VIEWPORT_ONCE } from "@/lib/motion";

type RevealTag = "div" | "p" | "li" | "ul" | "ol" | "span" | "article" | "header" | "figure" | "dl";

interface RevealProps {
  children: React.ReactNode;
  as?: RevealTag;
  variants?: Variants;
  delay?: number;
  className?: string;
  /** Reveal immediately (e.g. above the fold) instead of on scroll. */
  play?: boolean;
  id?: string;
}

/** Variant transitions override the `transition` prop, so a delay must be merged into the variant itself. */
export function withDelay(variants: Variants, delay: number): Variants {
  const visible = variants.visible;
  if (!delay || !visible || typeof visible === "function") return variants;
  return { ...variants, visible: { ...visible, transition: { ...visible.transition, delay } } };
}

/** Scroll-triggered entrance. Server HTML is hidden only while JS is enabled (see globals.css). */
export function Reveal({ children, as = "div", variants = fadeUp, delay = 0, className, play, id }: RevealProps) {
  const Component = motion[as] as typeof motion.div;
  const trigger =
    play === undefined
      ? { whileInView: "visible" as const, viewport: VIEWPORT_ONCE }
      : { animate: play ? ("visible" as const) : ("hidden" as const) };

  return (
    <Component
      id={id}
      data-reveal=""
      className={className}
      variants={withDelay(variants, delay)}
      initial="hidden"
      {...trigger}
    >
      {children}
    </Component>
  );
}

/** Container that staggers its <Reveal variants={fadeUp}> children. */
export function RevealGroup({
  children,
  className,
  stagger = 0.09,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  as?: RevealTag;
}) {
  const Component = motion[as] as typeof motion.div;
  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </Component>
  );
}

/** A child of RevealGroup: inherits the group's trigger. */
export function RevealItem({
  children,
  className,
  as = "div",
  variants = fadeUp,
}: {
  children: React.ReactNode;
  className?: string;
  as?: RevealTag;
  variants?: Variants;
}) {
  const Component = motion[as] as typeof motion.div;
  return (
    <Component data-reveal="" className={className} variants={variants}>
      {children}
    </Component>
  );
}
