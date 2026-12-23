"use client";

import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { usePreloader } from "@/components/providers/preloader-state";
import { profile } from "@/content/site";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "@/lib/motion";

const SESSION_KEY = "jk-preloaded";
/** Never hold the page hostage: hand off after this even if a signal never fires. */
const SAFETY_TIMEOUT_MS = 4000;
const WORD = "jaseena";

const noopSubscribe = () => () => {};
/** Set by the boot script in <head> when the preloader already ran this session. */
const readSkipped = () => document.documentElement.dataset.preloaded === "1";

/**
 * Wordmark preloader: an oversized "jaseena" set dark on near-black, lit by a
 * travelling light whose position IS the loading progress. Progress tracks
 * real readiness signals (hydration, web fonts, window load), not a timer,
 * and the overlay exits as soon as they resolve. Shown once per session.
 */
export function Preloader() {
  const { markDone } = usePreloader();
  const { reduced } = useMotionPreference();
  const [visible, setVisible] = useState(true);
  const skipped = useSyncExternalStore(noopSubscribe, readSkipped, () => false);
  const progress = useMotionValue(0);
  const finished = useRef(false);

  const label = useTransform(progress, (v) => `${Math.round(v).toString().padStart(3, "0")}`);
  // The light travels across the word as loading progresses.
  const lightX = useTransform(progress, [0, 100], ["4%", "78%"]);
  const lightSpread = useTransform(progress, [0, 100], ["26%", "44%"]);
  const litText = useMotionTemplate`radial-gradient(${lightSpread} 130% at ${lightX} 60%, #ffffff 0%, rgba(255,255,255,0.95) 16%, rgba(228,228,231,0.75) 36%, rgba(161,161,170,0.35) 58%, transparent 80%)`;
  const scanWidth = useTransform(progress, [0, 100], ["0%", "100%"]);

  useEffect(() => {
    if (skipped) {
      markDone();
      return;
    }

    let fonts = false;
    let loaded = document.readyState === "complete";
    let controls: ReturnType<typeof animate> | undefined;

    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* storage unavailable: preloader may show again next visit */
      }
      markDone();
      setVisible(false);
    };

    const update = () => {
      const target = 24 + (fonts ? 38 : 0) + (loaded ? 38 : 0);
      controls?.stop();
      controls = animate(progress, target, {
        duration: reduced ? 0 : 0.6,
        ease: EASE_OUT_EXPO,
        onComplete: () => {
          if (target >= 100) finish();
        },
      });
    };

    update();
    document.fonts?.ready.then(() => {
      fonts = true;
      update();
    });
    const onLoad = () => {
      loaded = true;
      update();
    };
    if (!loaded) window.addEventListener("load", onLoad, { once: true });

    const safety = window.setTimeout(() => {
      fonts = true;
      loaded = true;
      update();
    }, SAFETY_TIMEOUT_MS);

    return () => {
      controls?.stop();
      window.removeEventListener("load", onLoad);
      window.clearTimeout(safety);
    };
  }, [markDone, progress, reduced, skipped]);

  return (
    <AnimatePresence>
      {visible && !skipped ? (
        <motion.div
          key="preloader"
          data-preloader=""
          role="status"
          aria-live="polite"
          aria-label="Loading Jaseena K’s portfolio"
          className="fixed inset-0 z-[100] overflow-hidden bg-[#0b0b0e]"
          exit={
            reduced
              ? { opacity: 0, transition: { duration: 0.25 } }
              : { clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.95, ease: EASE_IN_OUT_QUART, delay: 0.15 } }
          }
          style={{ clipPath: "inset(0% 0% 0% 0%)" }}
        >
          {/* Film grain, local to the overlay (the page grain sits beneath it) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-screen"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
            }}
          />

          {/* Light spill on the backdrop, following the light on the word */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 h-[70vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.09),rgba(161,161,170,0.04)_55%,transparent)] blur-2xl"
            style={{ left: lightX }}
          />

          <div aria-hidden="true" className="relative flex h-full flex-col justify-center pl-[var(--gutter)]">
            {/* Two-weight label, as in an editorial title card */}
            <motion.p
              className="mb-[0.4em] font-brand text-[clamp(0.95rem,1.9vw,1.6rem)] tracking-[-0.01em]"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.1 }}
            >
              <span className="font-semibold text-ink">Junior Software Engineer</span>{" "}
              <span className="font-light text-[#8f8f95]">Portfolio</span>
            </motion.p>

            <motion.div
              className="relative w-max"
              initial={reduced ? false : { opacity: 0, y: "6%" }}
              animate={{ opacity: 1, y: "0%" }}
              exit={reduced ? undefined : { opacity: 0, y: "-4%", scale: 1.015 }}
              transition={{ duration: 1, ease: EASE_OUT_EXPO }}
            >
              {/* Unlit base: dark graphite letters */}
              <p className="whitespace-nowrap font-brand text-[30vw] md:text-[clamp(5.5rem,26.5vw,30rem)] font-semibold lowercase leading-[0.86] tracking-[-0.045em] text-[#1e1e21]">
                {WORD}
              </p>
              {/* Lit layer: same word, painted by the travelling light */}
              <motion.p
                className="absolute inset-0 whitespace-nowrap bg-clip-text font-brand text-[30vw] md:text-[clamp(5.5rem,26.5vw,30rem)] font-semibold lowercase leading-[0.86] tracking-[-0.045em] text-transparent"
                style={{ backgroundImage: litText, WebkitBackgroundClip: "text" }}
              >
                {WORD}
              </motion.p>
              {/* Hairline "stylus" across the word, drawn to the current progress */}
              <div className="absolute left-0 right-[-20vw] top-[56%] h-px bg-white/[0.06]">
                <motion.div
                  className="relative h-full bg-[linear-gradient(90deg,transparent,rgba(228,228,231,0.33)_40%,#ffffff)]"
                  style={{ width: scanWidth }}
                >
                  <span className="absolute -right-1 -top-[3px] size-[7px] rounded-full bg-white shadow-[0_0_18px_4px_rgba(228,228,231,0.51)]" />
                </motion.div>
              </div>
            </motion.div>
          </div>

          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-end justify-between px-[var(--gutter)] pb-8 text-label text-[#8f8f95]">
            <span>{profile.location}</span>
            <span className="tabular text-ink">
              <motion.span>{label}</motion.span>%
            </span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
