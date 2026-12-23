"use client";

import { MotionConfig } from "motion/react";
import { MotionPreferenceProvider } from "./motion-preference";
import { PreloaderProvider } from "./preloader-state";
import { SmoothScroll } from "./SmoothScroll";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <MotionPreferenceProvider>
        <PreloaderProvider>
          <SmoothScroll />
          {children}
        </PreloaderProvider>
      </MotionPreferenceProvider>
    </MotionConfig>
  );
}
