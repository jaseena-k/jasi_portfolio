"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { useRovingTabs } from "@/components/ui/useRovingTabs";
import { contextifyPipeline } from "@/content/projects";
import { getGsap, MOTION_OK, MOTION_REDUCED } from "@/lib/gsap";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STAGES = contextifyPipeline;

/**
 * The RAG pipeline as an interactive diagram. When it comes into view the
 * track fills and each stage lights in order (once); any stage can also be
 * selected directly to read what happens there.
 */
export function ContextifyPipeline({ bare = false }: { bare?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(-1);
  const [selected, setSelected] = useState(0);
  const userPicked = useRef(false);
  const baseId = useId();
  const { onKeyDown, register } = useRovingTabs(STAGES.length, (i) => {
    userPicked.current = true;
    setSelected(i);
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    const fills = root.querySelectorAll<HTMLElement>("[data-track-fill]");
    const state = { p: 0 };
    let io: IntersectionObserver | undefined;

    // Plays once when the diagram comes into view: the track fills and stages light in order.
    mm.add(MOTION_OK, () => {
      gsap.set(fills, { "--fill": 0 });
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io?.disconnect();
          gsap.to(state, {
            p: 1,
            duration: 3.2,
            ease: "power1.inOut",
            onUpdate: () => {
              gsap.set(fills, { "--fill": state.p });
              const index = state.p <= 0 ? -1 : Math.min(STAGES.length - 1, Math.floor(state.p * STAGES.length));
              setReached(index);
              if (!userPicked.current) setSelected(Math.max(0, index));
            },
          });
        },
        { threshold: 0.35 },
      );
      io.observe(root);
    });
    mm.add(MOTION_REDUCED, () => {
      gsap.set(fills, { "--fill": 1 });
      setReached(STAGES.length - 1);
    });
    return () => {
      io?.disconnect();
      mm.revert();
    };
  }, []);

  const stage = STAGES[selected];

  return (
    <div ref={rootRef} className={bare ? "border-t border-line pt-10" : "rounded-[var(--radius-xl)] border border-line bg-surface/50 p-6 md:p-10"}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-label text-accent-soft">Retrieval pipeline</p>
          <h4 className="mt-3 font-display text-[clamp(1.3rem,1.8vw,1.65rem)] leading-tight tracking-[0.01em] text-ink">
            From PDF to a <span className="text-accent-soft">cited</span> answer
          </h4>
        </div>
        <p className="max-w-sm text-sm text-muted">A diagram of the pipeline, not a live demo. Pick a stage to read more.</p>
      </div>

      <div className="relative mt-10">
        {/* Desktop track (horizontal) */}
        <div aria-hidden="true" className="absolute left-[6.25%] right-[6.25%] top-[19px] hidden h-px bg-line-strong lg:block">
          <span data-track-fill="" className="absolute inset-0 origin-left bg-[linear-gradient(90deg,var(--color-accent),var(--color-cyan))] [transform:scaleX(var(--fill,1))]" />
        </div>
        {/* Mobile track (vertical) */}
        <div aria-hidden="true" className="absolute bottom-5 left-[19px] top-5 w-px bg-line-strong lg:hidden">
          <span data-track-fill="" className="absolute inset-0 origin-top bg-[linear-gradient(180deg,var(--color-accent),var(--color-cyan))] [transform:scaleY(var(--fill,1))]" />
        </div>

        <div role="tablist" aria-label="Pipeline stages" className="relative grid gap-3 lg:grid-cols-8 lg:gap-2">
          {STAGES.map((s, i) => {
            const isOn = i <= reached;
            const isSelected = i === selected;
            return (
              <button
                key={s.id}
                ref={register(i)}
                role="tab"
                type="button"
                id={`${baseId}-tab-${s.id}`}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => {
                  userPicked.current = true;
                  setSelected(i);
                }}
                onKeyDown={(e) => onKeyDown(e, i)}
                className="group/stage flex items-center gap-4 rounded-[var(--radius-md)] text-left lg:flex-col lg:items-center lg:gap-3 lg:text-center"
              >
                <span
                  className={cn(
                    "relative flex size-10 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-[border-color,background-color,color,box-shadow] duration-500",
                    isOn ? "border-accent bg-[#222226] text-ink" : "border-line-strong bg-bg text-muted",
                    isSelected && "shadow-[0_0_0_5px_rgba(161,161,170,0.08),0_0_26px_rgba(255,255,255,0.25)] border-cyan",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "text-sm font-medium leading-snug transition-colors lg:max-w-[8rem] lg:text-[0.8rem]",
                    isSelected ? "text-ink" : isOn ? "text-ink/80" : "text-muted",
                    "group-hover/stage:text-ink",
                  )}
                >
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${stage.id}`}
        aria-live="polite"
        className="mt-10 grid gap-4 border-t border-line pt-6 md:grid-cols-[10rem_1fr] md:items-baseline"
      >
        <p className="font-mono text-xs text-muted tabular">
          Stage {String(selected + 1).padStart(2, "0")} / {String(STAGES.length).padStart(2, "0")}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          >
            <p className="font-display text-lg tracking-[0.01em] text-ink">{stage.label}</p>
            <p className="mt-1 text-muted">{stage.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
