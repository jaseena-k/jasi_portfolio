"use client";

import { motion } from "motion/react";
import { Fragment } from "react";
import { EASE_OUT_EXPO, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface HeadingSegment {
  text: string;
  /** Render in the expressive serif italic. */
  accent?: boolean;
  /** Force a line break after this segment. */
  breakAfter?: boolean;
  className?: string;
}

interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3" | "p";
  segments: HeadingSegment[];
  className?: string;
  /** Controlled trigger (hero). Omit to reveal on scroll. */
  play?: boolean;
  stagger?: number;
  delay?: number;
  id?: string;
}

/**
 * Word-by-word masked reveal. Each word slides up from behind its own mask,
 * so the heading reads as one sentence to assistive tech while animating per word.
 */
export function SplitHeading({
  as = "h2",
  segments,
  className,
  play,
  stagger = 0.06,
  delay = 0,
  id,
}: SplitHeadingProps) {
  const Tag = motion[as];
  const trigger =
    play === undefined
      ? { whileInView: "visible" as const, viewport: VIEWPORT_ONCE }
      : { animate: play ? ("visible" as const) : ("hidden" as const) };

  return (
    <Tag
      id={id}
      className={className}
      initial="hidden"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      {...trigger}
    >
      {segments.map((segment, sIndex) => {
        const words = segment.text.split(" ").filter(Boolean);
        return (
          <Fragment key={sIndex}>
            {words.map((word, wIndex) => {
              return (
                <Fragment key={`${sIndex}-${wIndex}`}>
                  <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] pr-[0.04em] align-bottom">
                    <motion.span
                      data-reveal=""
                      className={cn("inline-block will-change-transform", segment.accent && "accent-word", segment.className)}
                      variants={{
                        hidden: { y: "105%", rotate: 4 },
                        visible: { y: "0%", rotate: 0, transition: { duration: 1.05, ease: EASE_OUT_EXPO } },
                      }}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {wIndex < words.length - 1 ? " " : null}
                </Fragment>
              );
            })}
            {segment.breakAfter ? <br /> : sIndex < segments.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
