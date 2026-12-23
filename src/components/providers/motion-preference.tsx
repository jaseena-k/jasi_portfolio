"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "jk-motion-paused";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

interface MotionPreference {
  /** The OS asks for reduced motion. */
  reduced: boolean;
  /** The visitor paused decorative motion with the on-page control. */
  paused: boolean;
  /** True when continuous, decorative animation may run. */
  ambient: boolean;
  setPaused: (paused: boolean) => void;
}

const MotionPreferenceContext = createContext<MotionPreference | null>(null);

function subscribeReduced(callback: () => void) {
  const mql = window.matchMedia(REDUCED_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

const pausedListeners = new Set<() => void>();

function readPaused(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribePaused(callback: () => void) {
  pausedListeners.add(callback);
  return () => pausedListeners.delete(callback);
}

export function MotionPreferenceProvider({ children }: { children: React.ReactNode }) {
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
  const paused = useSyncExternalStore(subscribePaused, readPaused, () => false);

  const setPaused = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      /* storage unavailable (private mode); preference lasts this page view only */
    }
    document.documentElement.dataset.motion = next ? "paused" : "running";
    pausedListeners.forEach((l) => l());
  }, []);

  const value = useMemo<MotionPreference>(
    () => ({ reduced, paused, ambient: !reduced && !paused, setPaused }),
    [reduced, paused, setPaused],
  );

  return <MotionPreferenceContext.Provider value={value}>{children}</MotionPreferenceContext.Provider>;
}

export function useMotionPreference(): MotionPreference {
  const ctx = useContext(MotionPreferenceContext);
  if (!ctx) {
    // Safe default outside the provider (isolated tests): treat as reduced.
    return { reduced: true, paused: false, ambient: false, setPaused: () => {} };
  }
  return ctx;
}
