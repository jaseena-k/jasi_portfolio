"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { TagList } from "@/components/ui/Tag";
import { useRovingTabs } from "@/components/ui/useRovingTabs";
import { approachAreas } from "@/content/approach";
import type { ApproachArea } from "@/content/types";
import { EASE_OUT_EXPO, panelIn, riseIn, staggerChildren, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { DeliveryDiagram, LayersDiagram, RetrievalDiagram } from "./Diagrams";

const DIAGRAMS: Record<ApproachArea["id"], { component: () => React.ReactNode; caption: string }> = {
  "full-stack": { component: LayersDiagram, caption: "Each layer has one job" },
  "ai-engineering": { component: RetrievalDiagram, caption: "Answers come from indexed documents" },
  cloud: { component: DeliveryDiagram, caption: "From commit to a monitored release" },
};

export function ApproachExplorer() {
  const [index, setIndex] = useState(0);
  const baseId = useId();
  const { onKeyDown, register } = useRovingTabs(approachAreas.length, setIndex);
  const area = approachAreas[index];
  const Diagram = DIAGRAMS[area.id].component;

  return (
    <div>
      <motion.div
        role="tablist"
        aria-label="Engineering approach areas"
        className="grid gap-3 md:grid-cols-3"
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        variants={staggerChildren(0.1)}
      >
        {approachAreas.map((a, i) => {
          const selected = i === index;
          return (
            <motion.button
              key={a.id}
              variants={riseIn}
              data-reveal=""
              ref={register(i)}
              id={`${baseId}-tab-${a.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setIndex(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "group/area relative isolate flex flex-col items-start justify-start overflow-hidden rounded-[var(--radius-lg)] border p-5 text-left transition-[border-color,background-color] duration-500 md:p-6",
                selected ? "border-accent/50" : "border-line hover:border-line-strong",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={`${baseId}-area`}
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(255,255,255,0.08),transparent_60%),var(--color-surface)]"
                  transition={{ type: "spring", stiffness: 300, damping: 34 }}
                />
              ) : null}
              <span className={cn("font-display text-3xl leading-none", selected ? "text-ink" : "text-muted")}>{a.index}</span>
              <span className="mt-4 block font-display text-lg tracking-[0.01em] text-ink md:text-xl">{a.title}</span>
              <span className="mt-2 block text-sm text-muted">{a.summary}</span>
            </motion.button>
          );
        })}
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT_ONCE}
        variants={panelIn}
        data-reveal=""
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${area.id}`}
        className="mt-6 overflow-hidden rounded-[var(--radius-xl)] border border-line bg-surface/50"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={area.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="grid lg:grid-cols-12"
          >
            <div className="border-b border-line p-6 md:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
              <h3 className="text-label text-muted">Covers</h3>
              <ul className="mt-5 grid gap-3">
                {area.capabilities.map((c) => (
                  <li key={c} className="flex items-start gap-3 text-ink/90">
                    <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent-soft" />
                    {c}
                  </li>
                ))}
              </ul>
              <h3 className="mt-8 text-label text-muted">Tools</h3>
              <TagList items={area.tools} className="mt-4" />
            </div>
            <figure className="relative p-6 md:p-10 lg:col-span-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
              />
              <div className="relative">
                <Diagram />
              </div>
              <figcaption className="relative mt-8 text-center text-label text-muted">{DIAGRAMS[area.id].caption}</figcaption>
            </figure>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
