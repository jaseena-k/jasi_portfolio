"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

interface PreloaderState {
  /** True once the preloader has handed off (or was skipped). */
  done: boolean;
  markDone: () => void;
}

const PreloaderContext = createContext<PreloaderState | null>(null);

export function PreloaderProvider({ children }: { children: React.ReactNode }) {
  const [done, setDone] = useState(false);
  const markDone = useCallback(() => setDone(true), []);
  const value = useMemo(() => ({ done, markDone }), [done, markDone]);
  return <PreloaderContext.Provider value={value}>{children}</PreloaderContext.Provider>;
}

export function usePreloader(): PreloaderState {
  // Outside the provider (tests, isolated renders) behave as already loaded.
  return useContext(PreloaderContext) ?? { done: true, markDone: () => {} };
}
