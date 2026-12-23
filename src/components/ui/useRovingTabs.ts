"use client";

import { useRef } from "react";

/** WAI-ARIA tabs keyboard support: arrows, Home and End move focus and select. */
export function useRovingTabs(count: number, onSelect: (index: number) => void) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusAndSelect = (index: number) => {
    const next = (index + count) % count;
    onSelect(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const map: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: count - 1,
    };
    if (event.key in map) {
      event.preventDefault();
      focusAndSelect(map[event.key]);
    }
  };

  const register = (index: number) => (el: HTMLButtonElement | null) => {
    refs.current[index] = el;
  };

  return { onKeyDown, register };
}
