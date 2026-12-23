"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { getGsap } from "@/lib/gsap";
import { useMotionPreference } from "./motion-preference";
import { usePreloader } from "./preloader-state";

let instance: Lenis | null = null;

/** The active smooth-scroll instance, or null (reduced motion, not mounted yet). */
export function getLenis(): Lenis | null {
  return instance;
}

/**
 * Smooth-scroll engine (Lenis) for the whole page. Wheel/trackpad input is
 * native for instant response; link-triggered scrolls glide.
 * - Driven by GSAP's ticker and synced to ScrollTrigger, so scrubbed
 *   animations (timeline, pipeline) stay locked to the smoothed position.
 * - Touch devices keep their native momentum scrolling.
 * - Off entirely when the visitor prefers reduced motion.
 * - Paused while the preloader is on screen.
 * - Same-page links (#about, skip link) glide to their target (Lenis honours
 *   scroll-margin-top), and still update the URL and focus.
 */
export function SmoothScroll() {
  const { reduced } = useMotionPreference();
  const { done } = usePreloader();

  useEffect(() => {
    if (reduced) return;
    const { gsap, ScrollTrigger } = getGsap();
    // Wheel and trackpad scrolling stay native (zero added delay; the OS supplies momentum).
    // Lenis handles programmatic glides (nav links, Back to Top) and keeps ScrollTrigger in sync.
    const lenis = new Lenis({ autoRaf: false, smoothWheel: false, syncTouch: false });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    // While the page is moving, rest decorative loops (see html[data-scrolling] in globals.css).
    const root = document.documentElement;
    let idle = 0;
    lenis.on("scroll", () => {
      if (!root.dataset.scrolling) root.dataset.scrolling = "1";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => delete root.dataset.scrolling, 160);
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
      const hash = link?.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      // Lenis already honours the target's scroll-margin-top (clears the floating nav).
      lenis.scrollTo(target, { duration: 1, force: true });
      if (location.hash !== hash) history.pushState(null, "", hash);
      // Keep skip-link semantics: move focus to focusable targets such as <main tabindex="-1">.
      if (target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(idle);
      delete root.dataset.scrolling;
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (instance === lenis) instance = null;
    };
  }, [reduced]);

  // Hold the page still while the preloader is on screen.
  useEffect(() => {
    const lenis = instance;
    if (!lenis) return;
    if (done) lenis.start();
    else lenis.stop();
  }, [done, reduced]);

  return null;
}
