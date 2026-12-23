"use client";

import { ArrowUp } from "lucide-react";
import { getLenis } from "@/components/providers/SmoothScroll";
import { Magnetic } from "@/components/ui/Magnetic";

export function BackToTop() {
  const onClick = () => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.2 });
    } else {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    }
    // Move focus to the top of the page for keyboard and screen-reader users.
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <Magnetic strength={0.35}>
      <button
        type="button"
        onClick={onClick}
        className="group/top inline-flex h-12 items-center gap-3 rounded-full border border-line-strong bg-surface/60 pl-5 pr-2 text-sm font-semibold text-ink transition-[border-color,background-color] duration-300 hover:border-accent/70 hover:bg-elevated"
      >
        Back to Top
        <span className="flex size-8 items-center justify-center rounded-full bg-accent text-bg transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/top:-translate-y-0.5">
          <ArrowUp aria-hidden="true" className="size-4" />
        </span>
      </button>
    </Magnetic>
  );
}
