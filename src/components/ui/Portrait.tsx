"use client";

import { motion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import cutout from "@/assets/jaseena-k-cutout.png";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { profile } from "@/content/site";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

function Monogram({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label={profile.portrait.alt}
      className={cn("flex size-full items-center justify-center font-display text-ink", className)}
    >
      <span aria-hidden="true">{profile.initials}</span>
    </div>
  );
}

const imageScale = {
  hidden: { scale: 1.14 },
  visible: { scale: 1, transition: { duration: 1.6, ease: EASE_OUT_EXPO } },
};

const curtainWipe = {
  hidden: { scaleY: 1 },
  visible: { scaleY: 0, transition: { duration: 1.15, ease: EASE_IN_OUT_QUART, delay: 0.1 } },
};

/**
 * Editorial portrait for the About section. The subject is the background-free
 * cut-out (unaltered) set on a backdrop built from the site's own palette:
 * near-black, a red key light behind the head, an ember accent and the first
 * name set large behind the head, echoing the hero's giant word. The backdrop stays still while
 * the subject drifts on scroll, for depth.
 */
export function EditorialPortrait({ className }: { className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const { reduced } = useMotionPreference();
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <figure className={cn("relative", className)}>
      {/* Offset hairline frame for depth */}
      <div aria-hidden="true" className="absolute -inset-3 rounded-[var(--radius-xl)] border border-line md:-inset-4" />
      <motion.div
        ref={frameRef}
        className="@container relative aspect-[1108/1420] overflow-hidden rounded-[var(--radius-lg)] border border-white/10 bg-[#0b0b0d]"
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
      >
        {/* Themed backdrop (static) */}
        <div aria-hidden="true" className="absolute inset-0">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#18181b_0%,#0e0e10_55%,#070708_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(62%_46%_at_50%_40%,rgba(255,255,255,0.25),rgba(255,255,255,0.06)_55%,transparent_76%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(42%_30%_at_88%_92%,rgba(161,161,170,0.12),transparent_70%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:25%_100%] [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
          {/* First name set behind the head, framing it like the hero's giant word */}
          <p className="text-gradient-ember absolute inset-x-0 top-[7%] select-none whitespace-nowrap text-center font-display text-[29cqw] uppercase leading-[0.82] opacity-60">
            {profile.name.split(" ")[0]}
          </p>
        </div>

        {/* Subject: never clipped itself, so native lazy-loading sees it normally */}
        <motion.div className="absolute inset-0" variants={imageScale} data-reveal="">
          {failed ? (
            <Monogram className="text-7xl" />
          ) : (
            <motion.div className="absolute inset-x-0 -inset-y-[7%]" style={{ y }}>
              <Image
                src={cutout}
                alt={profile.portrait.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 34vw, (min-width: 768px) 50vw, 92vw"
                className="object-cover object-[50%_30%] [filter:drop-shadow(0_0_16px_rgba(255,255,255,0.22))]"
                onError={() => setFailed(true)}
              />
            </motion.div>
          )}
        </motion.div>

        {/* Ground the figure: fade the base into the frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_64%,rgba(7,7,8,0.85)_100%)]"
        />
        {/* Reveal curtain: wipes upward to uncover the portrait */}
        <motion.div aria-hidden="true" data-curtain="" className="absolute inset-0 origin-top bg-elevated" variants={curtainWipe}>
          <span className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,var(--color-accent),var(--color-cyan),transparent)]" />
        </motion.div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10" />
      </motion.div>
    </figure>
  );
}
