"use client";

import { ArrowDown } from "lucide-react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import cutout from "@/assets/jaseena-k-cutout.png";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { usePreloader } from "@/components/providers/preloader-state";
import { buttonClasses } from "@/components/ui/button-styles";
import { Magnetic } from "@/components/ui/Magnetic";
import { projects } from "@/content/projects";
import { profile } from "@/content/site";
import { EASE_OUT_EXPO } from "@/lib/motion";

const GIANT_WORD = "AI ENGINEER";

/*
 * Giant-word geometry, shared by the word and the content below it so they never
 * collide: the word starts at max(13svh, 5rem) (clear of the nav) and its height is font-size × 0.82.
 * The font is capped by height too, so short screens keep the name in view.
 *   mobile/tablet: font min(21vw, 36svh)
 *   desktop:       font min(clamp(9.5rem, 21.5vw, 24rem), 38svh)
 */

const rise = {
  hidden: { opacity: 0, y: 26 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 1, ease: EASE_OUT_EXPO, delay: 0.55 + i * 0.09 } }),
};

/**
 * Landing stage: giant "AI ENGINEER", the name block directly beneath it and
 * a cut-out portrait. Layers move at different rates with the pointer and on
 * scroll to create depth.
 */
export function HeroStage() {
  const { done } = usePreloader();
  const { reduced } = useMotionPreference();
  const sectionRef = useRef<HTMLElement>(null);
  const play = done;

  // Pointer parallax (mouse only).
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 55, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 55, damping: 18, mass: 0.6 });
  const wordX = useTransform(sx, (v) => v * -26);
  const wordY = useTransform(sy, (v) => v * -10);
  const photoX = useTransform(sx, (v) => v * 16);
  const photoY = useTransform(sy, (v) => v * 9);
  const textX = useTransform(sx, (v) => v * 7);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, px, py]);

  // Scroll depth: the word recedes fastest, the portrait slowest.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const wordScrollY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 180]);
  const photoScrollY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 110]);
  const stageFade = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);

  return (
    <section ref={sectionRef} id="home" aria-labelledby="hero-heading" className="relative isolate min-h-[100svh] overflow-hidden">
      {/* Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_56%_78%,rgba(255,255,255,0.13),transparent_72%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_40%_at_10%_10%,rgba(161,161,170,0.05),transparent_70%)]" />
        <div className="column-guides absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
      </div>

      {/* Giant word */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[max(13svh,5rem)] z-0 flex justify-center"
        style={{ y: wordScrollY, opacity: stageFade }}
      >
        <motion.p
          className="flex select-none whitespace-nowrap font-display text-[min(21vw,36svh)] uppercase leading-[0.82] lg:text-[min(clamp(9.5rem,21.5vw,24rem),38svh)]"
          style={{ x: wordX, y: wordY }}
        >
          {GIANT_WORD.split("").map((ch, i) =>
            ch === " " ? (
              <span key={i} aria-hidden="true" className="inline-block w-[0.22em]" />
            ) : (
            <span key={i} className="inline-block overflow-hidden pb-[0.02em]">
              <motion.span
                data-reveal=""
                className="text-gradient-ember inline-block"
                initial={{ y: "102%" }}
                animate={{ y: play ? "0%" : "102%" }}
                transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.08 + i * 0.05 }}
              >
                {ch}
              </motion.span>
            </span>
            ),
          )}
        </motion.p>
      </motion.div>

      {/* Portrait */}
      <motion.div
        className="pointer-events-none absolute bottom-0 left-1/2 z-10 aspect-[1108/1420] h-[52svh] -translate-x-1/2 sm:h-[50svh] lg:h-[min(80svh,52rem)] lg:-translate-x-[38%]"
        style={{ y: photoScrollY }}
      >
        <motion.div className="relative size-full" style={{ x: photoX, y: photoY }}>
          {/*
            Wider than the photo (30% each side) so the soft glow fades out on its own instead of
            being cut off in a straight line at the photo's edge; the bottom still fades away.
          */}
          <div className="absolute inset-y-0 -inset-x-[30%] [mask-image:linear-gradient(to_bottom,black_78%,transparent)]">
            {/* Soft light behind the figure */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-[22.5%] bottom-[-4%] top-[16%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.25),rgba(255,255,255,0.05)_60%,transparent)] blur-2xl"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={play ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.3 }}
            />
            <div className="float-bob relative size-full">
              <motion.div
                data-reveal=""
                className="relative size-full"
                initial={{ clipPath: "inset(100% 0% 0% 0%)", y: 70 }}
                animate={play ? { clipPath: "inset(0% 0% 0% 0%)", y: 0 } : { clipPath: "inset(100% 0% 0% 0%)", y: 70 }}
                transition={{ duration: 1.5, ease: EASE_OUT_EXPO, delay: 0.3 }}
              >
                {/* A soft, wide glow only: no thin rim, so the silhouette never reads as an outline. */}
                <Image
                  src={cutout}
                  alt={profile.portrait.alt}
                  fill
                  preload
                  sizes="(min-width: 1024px) 46vw, 90vw"
                  className="object-contain object-bottom [filter:drop-shadow(0_0_22px_rgba(255,255,255,0.24))]"
                />
              </motion.div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="shell relative z-30 flex min-h-[100svh] flex-col pb-8 pt-[calc(max(13svh,5rem)_+_min(21vw,36svh)_*_0.82_+_1.25rem)] lg:pb-16 lg:pt-[calc(max(13svh,5rem)_+_min(clamp(9.5rem,21.5vw,24rem),38svh)_*_0.82_+_1.25rem)]">
        {/* Name block: sits directly beneath the giant word */}
        <motion.div className="lg:max-w-[40rem]" style={{ x: textX }}>
          <motion.div
            custom={0}
            variants={rise}
            initial="hidden"
            animate={play ? "visible" : "hidden"}
            data-reveal=""
            className="inline-flex flex-col gap-0.5 border-l-2 border-accent bg-bg/90 px-3 py-2 backdrop-blur-sm"
          >
            <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-ink">{profile.role}</span>
            <span className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent-soft">AI · Full-Stack · Cloud</span>
          </motion.div>

          <h1 id="hero-heading" className="mt-4">
            <motion.span
              custom={1}
              variants={rise}
              initial="hidden"
              animate={play ? "visible" : "hidden"}
              data-reveal=""
              className="block origin-left -rotate-3 font-script text-[clamp(1.6rem,2.6vw,2.5rem)] leading-none text-ink"
            >
              Hello, I’m
            </motion.span>
            <span className="mt-1 block overflow-hidden pb-[0.04em]">
              <motion.span
                data-reveal=""
                className="block font-display text-[clamp(3.25rem,6.6vw,7rem)] uppercase leading-[0.86] text-ink [text-shadow:0_8px_40px_rgba(0,0,0,0.6)]"
                initial={{ y: "100%" }}
                animate={{ y: play ? "0%" : "100%" }}
                transition={{ duration: 1.15, ease: EASE_OUT_EXPO, delay: 0.5 }}
              >
                {profile.name}
              </motion.span>
            </span>
          </h1>

          <motion.p
            custom={2}
            variants={rise}
            initial="hidden"
            animate={play ? "visible" : "hidden"}
            data-reveal=""
            className="mt-2 font-display text-[clamp(1.3rem,2.1vw,2.1rem)] uppercase leading-none text-accent-soft"
          >
            Generative AI · Cloud
          </motion.p>
        </motion.div>

        {/* Single call to action: bottom on mobile, under the name on desktop */}
        <motion.div
          custom={3}
          variants={rise}
          initial="hidden"
          animate={play ? "visible" : "hidden"}
          data-reveal=""
          className="mt-auto pt-8 lg:mt-7 lg:pt-0"
        >
          <Magnetic className="inline-flex w-full sm:w-auto">
            <a href="#projects" className={buttonClasses("primary", "w-full sm:w-auto")}>
              Explore Projects
              <ArrowDown aria-hidden="true" className="size-4 transition-transform duration-300 group-hover/btn:translate-y-0.5" />
            </a>
          </Magnetic>
        </motion.div>

        {/* Facts (desktop), level with the name block */}
        <motion.aside
          aria-label="At a glance"
          custom={2}
          variants={rise}
          initial="hidden"
          animate={play ? "visible" : "hidden"}
          data-reveal=""
          className="hidden lg:absolute lg:right-[var(--gutter)] lg:top-[calc(max(13svh,5rem)_+_min(clamp(9.5rem,21.5vw,24rem),38svh)_*_0.82_+_2.5rem)] lg:flex lg:w-56 lg:flex-col lg:gap-7"
        >
          <p className="font-display text-[1.65rem] uppercase leading-[1.02] text-ink">
            <span aria-hidden="true" className="mb-2 block text-base text-accent">✱</span>
            {profile.headline.lead} <span className="text-accent">{profile.headline.accent}</span> {profile.headline.tail}
          </p>
          <div className="flex items-end gap-3 border-t border-line-strong pt-5">
            <span className="font-display text-5xl leading-none text-accent tabular">{String(projects.length).padStart(2, "0")}</span>
            <span className="pb-1 text-label leading-snug text-muted">
              Featured
              <br />
              projects
            </span>
          </div>
          <p className="flex items-center gap-2 border-t border-line-strong pt-5 text-label text-muted">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="pulse-ring absolute inset-0 rounded-full bg-success" />
              <span className="relative size-2 rounded-full bg-success" />
            </span>
            Currently at <span className="text-ink">{profile.currentPosition.company}</span>
          </p>
        </motion.aside>
      </div>
    </section>
  );
}
