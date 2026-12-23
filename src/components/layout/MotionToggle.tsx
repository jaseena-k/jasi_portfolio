"use client";

import { Pause, Play } from "lucide-react";
import { useMotionPreference } from "@/components/providers/motion-preference";
import { iconButtonClasses } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils";

/**
 * Site-wide pause for continuous motion (the hero swarm, floats, flows).
 * Satisfies WCAG 2.2.2 (Pause, Stop, Hide). Hidden when the OS already asks
 * for reduced motion, because nothing loops then.
 */
export function MotionToggle({ className }: { className?: string }) {
  const { reduced, paused, setPaused } = useMotionPreference();
  if (reduced) return null;
  const label = paused ? "Play motion" : "Pause motion";
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-pressed={paused}
      aria-label={label}
      title={label}
      className={cn(iconButtonClasses, className)}
    >
      {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
    </button>
  );
}
