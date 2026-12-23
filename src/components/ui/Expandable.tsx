"use client";

import { Plus } from "lucide-react";
import { motion } from "motion/react";
import { useId, useState } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ExpandableProps {
  label: string;
  /** Optional label used while open, e.g. "Hide case study". */
  openLabel?: string;
  /** Accessible name for the revealed region (defaults to `label`). */
  regionLabel?: string;
  children: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  defaultOpen?: boolean;
}

/**
 * Disclosure with animated height. Content stays in the DOM (indexable) but is
 * `inert` while collapsed, so it is neither focusable nor announced.
 */
export function Expandable({ label, openLabel, regionLabel, children, className, triggerClassName, defaultOpen = false }: ExpandableProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "group/exp inline-flex min-h-11 items-center gap-3 rounded-full text-left text-[0.9375rem] font-semibold text-ink transition-colors hover:text-accent-soft",
          triggerClassName,
        )}
      >
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-full border border-line-strong transition-[transform,border-color,background-color] duration-500 ease-[var(--ease-out-expo)] group-hover/exp:border-accent/70",
            open && "rotate-45 border-accent/70 bg-accent/15",
          )}
          aria-hidden="true"
        >
          <Plus className="size-4" />
        </span>
        {open && openLabel ? openLabel : label}
      </button>
      <motion.div
        id={contentId}
        role="region"
        aria-label={regionLabel ?? label}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
        // Page height changed: let scroll-driven animations (GSAP ScrollTrigger) re-measure.
        onAnimationComplete={() => window.dispatchEvent(new Event("resize"))}
        className="overflow-hidden"
        inert={!open}
      >
        <div className="pt-6">{children}</div>
      </motion.div>
    </div>
  );
}
